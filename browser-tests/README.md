# Browser smoke checks

Build the production site, install Python Playwright and its Chromium browser, then run the focused smoke suite:

```sh
npm run build
python -m pip install playwright==1.62.0
python -m playwright install chromium
python -m unittest discover -s browser-tests -p 'test_*.py'
```

The suite serves `dist/` on an ephemeral localhost port. Set `CHROMIUM_PATH=/usr/bin/chromium` to use an existing browser, and `PORTFOLIO_BROWSER_ARTIFACTS=/path/to/artifacts` to choose where Achievements screenshots are saved. The checks cover the five target viewports, theme and case study controls, mobile menu focus, horizontal Achievements progression in both directions, the Education handoff, reduced motion, short landscape, loading errors and document overflow.

The boxing check renders the WebGL scene at mobile and desktop sizes, samples the original guard, punch, slip, kick, and recovery stages, and verifies the pinned canvas and the Projects handoff. It also exercises reverse scroll, a fast wheel or touch gesture, and the skip link.

The arena check uses Chromium touch input for horizontal drag and vertical pan. It also checks keyboard focus and uses the existing low-capacity boxer fallback to isolate the gesture test from WebGL.
