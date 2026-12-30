import assert from "node:assert";
import { test } from "node:test";
import { contrast, mix } from "../src/color.js";
import { buildNotionCss } from "../src/notion-css.js";
import { parseFolders, readOmarchyTheme, themeLabel } from "../src/omarchy.js";
import { parsePalette } from "../src/palette.js";
import { THEMES } from "../src/themes.js";

test("fills in colors a theme leaves out", () => {
  const palette = parsePalette(
    'background = "#000000"\nforeground = "#ffffff"\nyellow = "#ffff00"'
  );
  assert.equal(palette.mode, "dark");
  assert.equal(palette.orange, "#ffff00");
  assert.equal(palette.brown, "#808000");
});

test("detects light themes and honors an explicit mode", () => {
  const colors = 'background = "#fff"\nforeground = "#000"\n';
  assert.equal(parsePalette(colors).mode, "light");
  assert.equal(parsePalette(`mode = "dark"\n${colors}`).mode, "dark");
});

test("reads the color names of older themes", () => {
  const palette = parsePalette('bg = "#101010"\nfg = "#eeeeee"\ncolor1 = "#ff0000"');
  assert.equal(palette.background, "#101010");
  assert.equal(palette.red, "#ff0000");
});

test("rejects unusable files and anything that is not a hex color", () => {
  assert.equal(parsePalette(""), null);
  assert.equal(parsePalette('background = "#000000"'), null);
  const palette = parsePalette(
    'background = "#000000"\nforeground = "#ffffff"\nred = "red; } body { display: none"'
  );
  assert.equal(palette.red, "#ffffff");
});

test("mixes colors", () => {
  assert.equal(mix("#ffffff", 50, "#000000"), "#808080");
});

test("lists the folders in a Chrome directory page", () => {
  const html = `<script>addRow("ana","ana",1,4096,"4 kB",0,"");</script>
    <script>addRow("notes.txt","notes.txt",0,12,"12 B",0,"");</script>
    <script>addRow("jo\\u00E3o \\"x\\"","jo%C3%A3o%20%22x%22",1,0,"",0,"");</script>`;
  assert.deepEqual(parseFolders(html), ["ana", 'joão "x"']);
  assert.deepEqual(parseFolders(""), []);
});

test("finds the theme in /home and stays with that user", async (t) => {
  const colors = 'background = "#000000"\nforeground = "#ffffff"';
  const current = ".local/state/omarchy/current";
  const files = {
    "/home/": 'addRow("ana","ana",1,0);addRow("bia","bia",1,0);',
    [`/home/bia/${current}/theme/colors.toml`]: colors,
    [`/home/bia/${current}/theme.name`]: "nord\n",
  };
  t.mock.method(globalThis, "fetch", async (url) => {
    const text = files[url.replace("file://", "")];
    if (text === undefined) throw new TypeError("Failed to fetch");
    return { text: async () => text };
  });

  const found = await readOmarchyTheme("");
  assert.equal(found.home, "/home/bia");
  assert.equal(found.omarchy.name, "Nord");
  assert.equal((await readOmarchyTheme("/home/renamed")).home, "/home/bia");
  await assert.rejects(readOmarchyTheme("/home/ana"));

  files[`/home/bia/${current}/theme/colors.toml`] = "backgr";
  await assert.rejects(readOmarchyTheme("/home/bia"));
});

test("names themes from their folder", () => {
  assert.equal(themeLabel("tokyo-night\n"), "Tokyo Night");
});

for (const { name, palette } of THEMES) {
  test(`${name} makes valid, readable CSS`, () => {
    const css = buildNotionCss(palette);
    assert.ok(css.startsWith(`.notion-${palette.mode}-theme {`));
    assert.doesNotMatch(css, /undefined|NaN|null/);

    const token = (id) => css.match(new RegExp(`--${id}: (#\\w{6}) `))[1];
    const readable = (text, background, ratio) =>
      assert.ok(contrast(token(text), token(background)) >= ratio, `${text} on ${background}`);
    readable("c-texPri", "c-bacPri", 4.5);
    readable("c-texSec", "c-bacPri", 3);
    readable("c-bluTexInvPri", "c-bluBacAccPri", 4.5);
    for (const hue of ["red", "ora", "yel", "gre", "blu", "pur", "pin", "bro", "gra"]) {
      readable(`c-${hue}TexSec`, "c-bacPri", 3);
    }
  });
}
