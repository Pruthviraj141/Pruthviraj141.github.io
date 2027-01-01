"""Production-build browser smoke checks. Run with python -m unittest discover -s browser-tests."""

import os
import pathlib
import threading
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright


ROOT = pathlib.Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
ARTIFACTS = pathlib.Path(os.environ.get("PORTFOLIO_BROWSER_ARTIFACTS", "/tmp/portfolio-browser-artifacts"))
VIEWPORTS = [(360, 800), (390, 844), (768, 1024), (1366, 768), (1920, 1080)]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


class PortfolioBrowserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not (DIST / "index.html").is_file():
            raise RuntimeError("Build the site first: npm run build")
        ARTIFACTS.mkdir(parents=True, exist_ok=True)
        handler = partial(QuietHandler, directory=str(DIST))
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        cls.server_thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.server_thread.start()
        cls.url = f"http://127.0.0.1:{cls.server.server_address[1]}/"
        cls.playwright = sync_playwright().start()
        executable = os.environ.get("CHROMIUM_PATH")
        options = {
            "headless": True,
            "args": ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        }
        if executable:
            options["executable_path"] = executable
        cls.browser = cls.playwright.chromium.launch(**options)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()
        cls.server.shutdown()
        cls.server.server_close()

    def open_page(self, width, height, reduced_motion=False, poster_only=False):
        mobile = width <= 390
        context = self.browser.new_context(
            viewport={"width": width, "height": height},
            device_scale_factor=1,
            is_mobile=mobile,
            has_touch=mobile,
            reduced_motion="reduce" if reduced_motion else "no-preference",
        )
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
        page.on("response", lambda response: errors.append(f"{response.status} {response.url}") if response.status >= 400 else None)
        if poster_only:
            page.add_init_script("Object.defineProperty(navigator, 'hardwareConcurrency', { value: 2 })")
        page.goto(self.url, wait_until="load", timeout=30_000)
        page.wait_for_timeout(900)
        return context, page, errors

    def assert_no_overflow(self, page):
        width = page.evaluate("document.documentElement.scrollWidth")
        viewport = page.evaluate("innerWidth")
        self.assertLessEqual(width, viewport + 1, f"Horizontal document overflow: {width} > {viewport}")

    def test_boxing_hero_holds_until_recovery_and_reverses(self):
        for width, height in [(390, 844), (1366, 768)]:
            with self.subTest(viewport=f"{width}x{height}"):
                context, page, errors = self.open_page(width, height)
                try:
                    stage = page.locator(".boxing-stage")
                    page.wait_for_selector(".boxing-stage[data-ready='true'] canvas")
                    page.wait_for_function("document.fonts.status === 'loaded'")
                    start, end = stage.evaluate("el => [+el.dataset.scrollStart, +el.dataset.scrollEnd]")
                    original_distance = height * (2.2 if width < 681 else 7.6)
                    self.assertAlmostEqual(end - start, original_distance, delta=height * .05)
                    spacer = page.locator(".pin-spacer-boxing-performance")
                    self.assertGreater(float(spacer.evaluate("el => parseFloat(getComputedStyle(el).paddingBottom)")), original_distance * .95)

                    def seek(progress):
                        y = round(start + (end - start) * progress)
                        page.evaluate("y => window.scrollControl.scrollTo(y)", y)
                        page.wait_for_function(
                            """p => Math.abs(+document.querySelector('.boxing-stage').dataset.progress - p) < .004""",
                            arg=progress,
                        )
                        return stage.evaluate("el => +el.dataset.motionTime")

                    def assert_held():
                        geometry = page.evaluate("""() => {
                          const box = s => document.querySelector(s).getBoundingClientRect();
                          return {
                            stageTop: box('.boxing-stage').top, headerBottom: box('.site-header').bottom,
                            actionsBottom: box('.boxing-actions').bottom, workTop: box('#work').top,
                            height: innerHeight,
                            pinned: getComputedStyle(document.querySelector('.pin-spacer-boxing-performance > :first-child')).position,
                          };
                        }""")
                        self.assertEqual(geometry["pinned"], "fixed", geometry)
                        self.assertGreaterEqual(geometry["stageTop"] + 1, geometry["headerBottom"], geometry)
                        self.assertLessEqual(geometry["actionsBottom"], geometry["height"] + 1, geometry)
                        self.assertGreaterEqual(geometry["workTop"] + 1, geometry["height"], geometry)
                        self.assert_no_overflow(page)

                    captions = page.locator(".boxing-caption span").last
                    previous_time = 0
                    for progress, caption in [
                        (.02, "Guard"), (.13, "Cross"), (.31, "Combinations"), (.48, "Slip"),
                        (.6, "Roundhouse"), (.85, "Focus"), (.985, "Recover"),
                    ]:
                        motion_time = seek(progress)
                        self.assertGreater(motion_time, previous_time)
                        previous_time = motion_time
                        self.assertEqual(captions.text_content(), caption)
                        assert_held()
                        if caption == "Roundhouse":
                            self.assertTrue(page.locator(".boxing-glass-layer svg").evaluate(
                                "(svg) => Array.from(svg.children).some(g => g.style.display !== 'none' && g.firstElementChild.childElementCount)"
                            ))
                    finish_time = seek(1)
                    self.assertGreater(finish_time, previous_time)
                    self.assertEqual(captions.text_content(), "Recover")

                    page.evaluate("y => window.scrollControl.scrollTo(y)", end + height * .72)
                    page.wait_for_function("document.querySelector('#work').getBoundingClientRect().top < innerHeight - 100")
                    reverse_time = seek(.55)
                    self.assertLess(reverse_time, finish_time)
                    self.assertEqual(captions.text_content(), "Front kick")
                    assert_held()

                    if width < 681:
                        touch = context.new_cdp_session(page)
                        canvas = stage.bounding_box()
                        x, y = round(canvas["x"] + canvas["width"] / 2), round(canvas["y"] + canvas["height"] * .65)
                        touch.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
                        for offset in (40, 100, 180):
                            touch.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y - offset}]})
                        touch.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
                        touch.detach()
                    else:
                        page.mouse.move(width * .8, height * .55)
                        page.mouse.wheel(0, 720)
                    page.wait_for_function("Number(document.querySelector('.boxing-stage').dataset.progress) > .58")
                    assert_held()
                    page.screenshot(path=str(ARTIFACTS / f"{width}x{height}-boxing-held.png"))

                    seek(.6)
                    theme = page.locator("[data-theme-toggle]")
                    pressed = theme.get_attribute("aria-pressed")
                    theme.evaluate("button => button.focus({preventScroll: true})")
                    page.keyboard.press("Enter")
                    seek(.65)
                    page.wait_for_function(
                        """pressed => document.documentElement.dataset.themeTransitioning === 'false'
                          && document.querySelector('[data-theme-toggle]').getAttribute('aria-pressed') !== pressed""",
                        arg=pressed,
                    )
                    self.assertAlmostEqual(stage.evaluate("el => +el.dataset.progress"), .65, delta=.004)
                    assert_held()
                    page.get_by_role("link", name="Skip to projects").click()
                    page.wait_for_function("location.hash === '#work' && document.querySelector('#work').getBoundingClientRect().top < 100")
                    self.assertEqual(errors, [])
                finally:
                    context.close()

    def test_interactions_and_horizontal_story(self):
        for width, height in VIEWPORTS:
            with self.subTest(viewport=f"{width}x{height}"):
                context, page, errors = self.open_page(width, height)
                try:
                    self.assertIn("Pruthviraj Gavhane", page.title())
                    self.assertEqual(page.locator(".achievement-row").count(), 6)
                    self.assert_no_overflow(page)

                    theme = page.locator("[data-theme-toggle]")
                    pressed_before = theme.get_attribute("aria-pressed")
                    theme.click()
                    page.wait_for_function(
                        """pressed => document.documentElement.dataset.themeTransitioning === 'false'
                          && document.querySelector('[data-theme-toggle]').getAttribute('aria-pressed') !== pressed""",
                        arg=pressed_before,
                    )

                    if width <= 390:
                        menu = page.locator(".menu-toggle")
                        menu.click()
                        self.assertEqual(menu.get_attribute("aria-expanded"), "true")
                        page.keyboard.press("Escape")
                        self.assertEqual(menu.get_attribute("aria-expanded"), "false")
                        self.assertTrue(menu.evaluate("el => el === document.activeElement"))

                    project = page.locator(".project-toggle").first
                    project.click()
                    page.wait_for_function("() => document.querySelector('.project-toggle').getAttribute('aria-expanded') === 'true'")
                    page.wait_for_timeout(450)
                    project.click()
                    page.wait_for_function("() => document.querySelector('.project-toggle').getAttribute('aria-expanded') === 'false'")

                    recognition = page.locator("#recognition")
                    recognition.scroll_into_view_if_needed()
                    page.wait_for_timeout(800)
                    for _ in range(3):
                        old = recognition.evaluate("el => [el.dataset.scrollStart, el.dataset.scrollEnd]")
                        if not old[0] or not old[1]:
                            break
                        page.evaluate("y => window.scrollTo(0, y)", float(old[0]))
                        page.wait_for_timeout(650)
                        new = recognition.evaluate("el => [el.dataset.scrollStart, el.dataset.scrollEnd]")
                        if old == new:
                            break
                    start, end = recognition.evaluate("el => [Number(el.dataset.scrollStart), Number(el.dataset.scrollEnd)]")
                    self.assertGreater(end, start, "Achievements did not initialize horizontal pinning")
                    seen = set()
                    for step in range(37):
                        # Sample the last card while still pinned and use the current bounds after lazy layout refreshes.
                        progress = min(step / 36, .985)
                        recognition.evaluate(
                            "(el, p) => window.scrollControl.scrollTo(+el.dataset.scrollStart + (+el.dataset.scrollEnd - +el.dataset.scrollStart) * p)",
                            progress,
                        )
                        page.wait_for_timeout(220)
                        visible = page.evaluate("""() => {
                            const frame = document.querySelector('.achievement-viewport').getBoundingClientRect();
                            return [...document.querySelectorAll('.achievement-row')].flatMap((el, index) => {
                                const r = el.getBoundingClientRect();
                                return r.left >= frame.left - 2 && r.right <= frame.right + 2 &&
                                    r.top >= -2 && r.bottom <= innerHeight + 2 ? [index] : [];
                            });
                        }""")
                        seen.update(visible)
                    if width in (390, 1366):
                        page.screenshot(path=str(ARTIFACTS / f"{width}x{height}-achievements-final.png"))
                    self.assertEqual(seen, set(range(6)), f"Achievements never fully seen: {set(range(6)) - seen}")
                    recognition.evaluate("el => window.scrollControl.scrollTo(+el.dataset.scrollStart)")
                    page.wait_for_timeout(700)
                    self.assertTrue(page.evaluate("""() => {
                        const frame = document.querySelector('.achievement-viewport').getBoundingClientRect();
                        const r = document.querySelector('.achievement-row').getBoundingClientRect();
                        return r.left >= frame.left - 2 && r.right <= frame.right + 2;
                    }"""), "First card did not return when scrolling backward")
                    recognition.evaluate("el => window.scrollControl.scrollTo(+el.dataset.scrollEnd + innerHeight)")
                    page.wait_for_timeout(700)
                    self.assertLess(page.locator("#education").bounding_box()["y"], height)
                    self.assert_no_overflow(page)
                    self.assertEqual(errors, [], f"Browser errors: {errors}")
                finally:
                    context.close()

    def test_reduced_motion_static_achievements(self):
        for width, height, reduced in [(390, 844, True), (1366, 768, True), (844, 390, False)]:
            with self.subTest(viewport=f"{width}x{height}", reduced_motion=reduced):
                context, page, errors = self.open_page(width, height, reduced_motion=reduced)
                try:
                    self.assertEqual(page.locator(".pin-spacer-boxing-performance").count(), 0)
                    if reduced:
                        self.assertTrue(page.locator(".boxing-poster").is_visible())
                        self.assertEqual(page.locator(".boxing-stage canvas").count(), 0)
                    recognition = page.locator("#recognition")
                    recognition.scroll_into_view_if_needed()
                    self.assertNotEqual(recognition.get_attribute("data-layout"), "horizontal")
                    self.assertEqual(page.locator(".achievement-row").count(), 6)
                    last = page.locator(".achievement-row").last
                    last.scroll_into_view_if_needed()
                    self.assertTrue(last.is_visible())
                    self.assert_no_overflow(page)
                    self.assertEqual(errors, [])
                finally:
                    context.close()

    def test_touch_arenas_preserve_vertical_scrolling(self):
        context, page, errors = self.open_page(390, 844, poster_only=True)
        try:
            self.assertTrue(page.get_by_role("button", name="Enable full boxing animation").is_visible())
            self.assertEqual(page.locator(".pin-spacer-boxing-performance").count(), 0)
            touch = context.new_cdp_session(page)

            def drag(card, dx, dy):
                box = card.bounding_box()
                x = box["x"] + box["width"] / 2
                y = box["y"] + box["height"] / 2
                touch.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
                for step in range(1, 8):
                    points = [{"x": x + dx * step / 7, "y": y + dy * step / 7}]
                    touch.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": points})
                touch.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

            for chapter, selector in [("#toolkit", ".skill-orbit"), ("#lab", ".arena-stage")]:
                with self.subTest(arena=selector):
                    page.locator(chapter).scroll_into_view_if_needed()
                    arena = page.locator(selector)
                    arena.scroll_into_view_if_needed()
                    active = arena.locator('[data-arena-card][aria-pressed="true"]')
                    active.focus()
                    page.keyboard.press("ArrowRight")
                    self.assertTrue(active.evaluate("el => el === document.activeElement"))
                    name = active.get_attribute("aria-label")
                    y = page.evaluate("scrollY")
                    drag(active, -136, 0)
                    page.wait_for_function(
                        """([selector, label]) => document
                          .querySelector(selector + ' [data-arena-card][aria-pressed="true"]')
                          .getAttribute('aria-label') !== label""",
                        arg=[selector, name],
                    )
                    self.assertAlmostEqual(page.evaluate("scrollY"), y, delta=2)
                    page.wait_for_timeout(550)
                    name = active.get_attribute("aria-label")
                    drag(active, 0, -130)
                    page.wait_for_function("y => scrollY > y + 35", arg=y)
                    self.assertEqual(active.get_attribute("aria-label"), name)
            self.assertEqual(errors, [])
        finally:
            context.close()


if __name__ == "__main__":
    unittest.main()
