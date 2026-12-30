// Colors are always "#rrggbb" once they are inside a palette.

export const parseHex = (value) => {
  const match = /^(?:#|0x)([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(value ?? "");
  if (!match) return null;
  let hex = match[1].toLowerCase();
  if (hex.length === 3) hex = hex.replace(/./g, "$&$&");
  return `#${hex.slice(0, 6)}`;
};

const channels = (hex) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

export const mix = (color, percent, base) => {
  const from = channels(base);
  const mixed = channels(color).map((channel, i) =>
    Math.round(from[i] + ((channel - from[i]) * percent) / 100)
  );
  return `#${mixed.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
};

export const alpha = (color, percent) =>
  `${color}${Math.round(percent * 2.55).toString(16).padStart(2, "0")}`;

export const luminance = (hex) => {
  const [r, g, b] = channels(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a, b) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

// Moves a color toward the foreground only as far as it takes to be readable.
export const readable = (color, background, foreground, ratio) => {
  for (let percent = 0; percent < 100; percent += 5) {
    const candidate = mix(foreground, percent, color);
    if (contrast(candidate, background) >= ratio) return candidate;
  }
  return foreground;
};
