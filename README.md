<img src="icons/icon.svg" width="64" alt="" />

# Omahue

Themes for [Notion](https://www.notion.com), synced with [Omarchy](https://omarchy.org). Change your Omarchy theme and the open Notion tabs follow within a couple of seconds. You can also pick one of the 24 Omarchy themes and keep it, which works on any system.

## Install

For Chrome, Chromium, Brave and other Chromium browsers:

1. Clone or download this repo.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the repo folder. Keep the folder afterwards.
4. In the extension's **Details**, check that **Allow access to file URLs** is on.
5. Reload the Notion tabs that were already open. They now follow your Omarchy theme. Click the Omahue icon to pick another one.

In Notion, set Settings → Preferences → Appearance to **Use system setting**. A dark theme only shows while Notion is in dark mode, and a light theme only in light mode. Omarchy switches the system mode along with the theme.

It works in the browser, not in the Notion desktop app.

## File access

An extension can only read a file if you allow access to file URLs, and Chrome grants that for **all** local files, even though the manifest only asks for `/home`. Omahue lists the folders in `/home` to find yours, then reads two files, all in `src/omarchy.js`:

- `~/.local/state/omarchy/current/theme/colors.toml`
- `~/.local/state/omarchy/current/theme.name`

It makes no network requests, and your settings stay in the browser. If you only use fixed themes, you can leave file access off.

Themes you made or installed work too, because the colors are read from the file. While a Notion tab is visible the files are read every two seconds, and never otherwise.

## Development

No dependencies and no build step.

- `src/palette.js` turns a `colors.toml` into a palette.
- `src/notion-css.js` maps a palette to Notion's CSS variables. If Notion renames them, change this file.
- `src/background.js` holds the state, and `src/content.js` applies the CSS.
- `npm test` runs the tests.
- `node tools/import-themes.mjs` refreshes the bundled themes from an Omarchy install.
- `npm run build` creates `build/omahue.zip`.

## Credits

Omahue grew out of [NotionThemes](https://github.com/notionblog/NotionThemes) by Yudax. The palettes come from [Omarchy](https://github.com/basecamp/omarchy). MIT licensed.

Not affiliated with Notion or Omarchy. Notion is a trademark of Notion Labs, Inc.
