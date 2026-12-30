// Finds and reads the current Omarchy theme. Besides the list of folders in
// /home, these two files are all the extension reads.

import { parsePalette } from "./palette.js";

const CURRENT = ".local/state/omarchy/current";

export const themeLabel = (slug) =>
  slug
    .trim()
    .split(/[-_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const readText = async (path) => {
  const url = `file://${path.split("/").map(encodeURIComponent).join("/")}`;
  return (await fetch(url, { cache: "no-store" })).text();
};

// Chrome answers a folder URL with a page that calls addRow(name, url, isDir, ...)
// for each entry.
export const parseFolders = (html) =>
  [...html.matchAll(/addRow\("(?:[^"\\]|\\.)*",("(?:[^"\\]|\\.)*"),1,/g)].map(
    ([, url]) => decodeURIComponent(JSON.parse(url))
  );

const readFrom = async (home) => {
  const [colors, slug] = await Promise.all([
    readText(`${home}/${CURRENT}/theme/colors.toml`),
    readText(`${home}/${CURRENT}/theme.name`).catch(() => "Current theme"),
  ]);
  const palette = parsePalette(colors);
  if (!palette) throw new Error("colors.toml has no usable palette");
  return { home, omarchy: { name: themeLabel(slug), palette } };
};

// Extensions cannot ask for the user name, so this looks for the theme in every
// folder of /home. Once found, that home is kept for as long as it exists: a
// failed read must not switch to the theme of another user.
export const readOmarchyTheme = async (knownHome) => {
  let error;
  if (knownHome) {
    try {
      return await readFrom(knownHome);
    } catch (reason) {
      error = reason;
    }
  }
  const homes = parseFolders(await readText("/home/")).map((name) => `/home/${name}`);
  if (homes.includes(knownHome)) throw error;
  return Promise.any(homes.map(readFrom));
};
