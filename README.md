<div align="center">

<img src="icons/icon.svg" width="72" alt="" />

# Omahue

**Themes for Notion, synced with Omarchy.**

[![Test](https://github.com/bumaruf/omahue/actions/workflows/test.yml/badge.svg)](https://github.com/bumaruf/omahue/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-7aa2f7)](LICENSE)

<img src="docs/preview.png" alt="The Omahue popup following four Omarchy themes: Tokyo Night, Gruvbox, Everforest and Catppuccin Latte" />

</div>

Change your [Omarchy](https://omarchy.org) theme and the open [Notion](https://www.notion.com) tabs follow within a couple of seconds.

- **Nothing to configure.** Omahue finds your current theme by itself.
- **Your own themes work too.** The colors are read from the theme, not from a fixed list.
- **Or keep one theme.** Pick any of the 24 Omarchy themes, on any system.

## Install

For Chrome, Chromium, Brave and other Chromium browsers:

1. Clone this repo: `git clone https://github.com/bumaruf/omahue`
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

While a Notion tab is visible the files are read every two seconds, and never otherwise.

## Development

No dependencies and no build step.

- `src/palette.js` turns a `colors.toml` into a palette.
- `src/notion-css.js` maps a palette to Notion's CSS variables. If Notion renames them, change this file.
- `src/background.js` holds the state, and `src/content.js` applies the CSS.
- `npm test` runs the tests.
- `node tools/import-themes.mjs` refreshes the bundled themes from an Omarchy install.
- `npm run build` creates `build/omahue.zip`.

## Contributing

Issues and pull requests are welcome. If a color looks wrong in Notion, open an issue with a screenshot and the name of your theme.

## Credits

Omahue grew out of [NotionThemes](https://github.com/notionblog/NotionThemes) by Yudax. The palettes come from [Omarchy](https://github.com/omacom/omarchy). MIT licensed.

Not affiliated with Notion or Omarchy. Notion is a trademark of Notion Labs, Inc.
