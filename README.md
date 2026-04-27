# IMDb Watch Button

Browser extension that adds a `Watch` button to IMDb title pages. The button opens the matching PlayIMDb page in a new tab.

Example:

```text
https://www.imdb.com/title/tt1650527/
https://www.playimdb.com/title/tt1650527/
```

## Chrome, Edge, Brave

1. Open `chrome://extensions`.
2. Enable developer mode.
3. Choose `Load unpacked`.
4. Select this project directory.

## Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Choose `Load Temporary Add-on`.
3. Select `manifest.json` from this project directory.

## Privacy

See [PRIVACY.md](PRIVACY.md).

## Test URLs

- `https://www.imdb.com/title/tt1650527/`
- Any other IMDb movie or TV title URL matching `/title/tt.../`

The extension should not show a button on IMDb search, name, chart, or homepage pages.
