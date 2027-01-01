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
        options = {"headless": True, "args": ["--no-sandbox"]}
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
                    page.wait_for_timeout(600)
                    self.assertNotEqual(theme.get_attribute("aria-pressed"), pressed_before)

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
                        page.evaluate("y => window.scrollTo(0, y)", start + (end - start) * step / 36)
                        page.wait_for_timeout(220 if step < 36 else 900)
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
                    page.evaluate("y => window.scrollTo(0, y)", start)
                    page.wait_for_timeout(700)
                    self.assertTrue(page.evaluate("""() => {
                        const frame = document.querySelector('.achievement-viewport').getBoundingClientRect();
                        const r = document.querySelector('.achievement-row').getBoundingClientRect();
                        return r.left >= frame.left - 2 && r.right <= frame.right + 2;
                    }"""), "First card did not return when scrolling backward")
                    page.evaluate("y => window.scrollTo(0, y)", end + height)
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
