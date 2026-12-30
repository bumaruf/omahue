// Finds and reads the current Omarchy theme. These two files are the only ones
// the extension reads.

import { parsePalette } from "./palette.js";

const CURRENT = ".local/state/omarchy/current";

export const themeLabel = (slug) =>
  slug
    .trim()
    .split(/[-_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

// Accepts "ana" as well as "/home/ana". Returns null for anything else.
export const normalizeHome = (input) => {
  const path = input.trim().replace(/^file:\/\//, "").replace(/\/+$/, "");
  if (/^[^/~\s]+$/.test(path)) return `/home/${path}`;
  return /^\/home\/[^/]/.test(path) ? path : null;
};

const readText = async (home, file) => {
  const path = `${home}/${CURRENT}/${file}`;
  const url = `file://${path.split("/").map(encodeURIComponent).join("/")}`;
  return (await fetch(url, { cache: "no-store" })).text();
};

export const readOmarchyTheme = async (home) => {
  const [colors, slug] = await Promise.all([
    readText(home, "theme/colors.toml"),
    readText(home, "theme.name").catch(() => "Current theme"),
  ]);
  const palette = parsePalette(colors);
  if (!palette) throw new Error("colors.toml has no usable palette");
  return { name: themeLabel(slug), palette };
};
