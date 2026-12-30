// Reads the colors.toml that Omarchy writes for the current theme.

import { luminance, mix, parseHex } from "./color.js";

// Themes made for older Omarchy versions use other names for the same colors.
const OLD_NAMES = {
  background: "bg",
  dark_background: "dark_bg",
  foreground: "fg",
  red: "color1",
  green: "color2",
  yellow: "color3",
  blue: "color4",
  magenta: "color5",
  cyan: "color6",
  bright_magenta: "color13",
};

const parseStrings = (toml) =>
  Object.fromEntries(
    [...toml.matchAll(/^\s*(\w+)\s*=\s*(["'])(.*?)\2/gm)].map(
      ([, key, , value]) => [key, value]
    )
  );

// Returns null when the text is not a usable theme, such as a half-written
// file. Only hex colors get through, so a theme cannot inject CSS.
export const parsePalette = (toml) => {
  const values = parseStrings(toml);
  const color = (name) =>
    parseHex(values[name]) ?? parseHex(values[OLD_NAMES[name]]);

  const background = color("background");
  const foreground = color("foreground");
  if (!background || !foreground) return null;

  const isLight = luminance(background) > luminance(foreground);
  const mode = values.mode ?? values.theme_type;
  const blue = color("blue") ?? color("accent") ?? foreground;
  const magenta = color("magenta") ?? blue;
  const yellow = color("yellow") ?? foreground;
  const orange = color("orange") ?? yellow;

  return {
    mode: ["light", "dark"].includes(mode) ? mode : isLight ? "light" : "dark",
    background,
    surface: color("dark_background") ?? mix(foreground, 4, background),
    foreground,
    accent: color("accent") ?? blue,
    red: color("red") ?? foreground,
    orange,
    yellow,
    green: color("green") ?? foreground,
    blue,
    purple: magenta,
    pink: color("bright_magenta") ?? magenta,
    brown: color("brown") ?? mix(orange, 50, "#000000"),
  };
};
