# Browser smoke checks

Build the production site, install Python Playwright and its Chromium browser, then run the focused smoke suite:

```sh
npm run build
python -m pip install playwright
python -m playwright install chromium
python -m unittest discover -s browser-tests -p 'test_*.py'
```

The test serves `dist/` on an ephemeral localhost port. Set `CHROMIUM_PATH=/usr/bin/chromium` to use an existing browser, and `PORTFOLIO_BROWSER_ARTIFACTS=/path/to/artifacts` to choose where final Achievements screenshots are saved. It checks the five requested viewport sizes, theme and case study controls, mobile menu focus, horizontal Achievements progression and reverse travel, Education release, reduced motion, browser errors, and document overflow.
