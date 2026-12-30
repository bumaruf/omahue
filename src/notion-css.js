// Notion paints its UI with CSS variables set on .notion-light-theme and
// .notion-dark-theme. Their names are abbreviated: "c-bacPri" is the primary
// background, "redTexSec" the secondary red text. The prefix says whether the
// color is translucent: never (c), always (ca), only in light (cl) or dark (cd).
// If Notion renames them, this is the file to change.

import { alpha, contrast, mix, readable } from "./color.js";

const HUES = {
  gra: "gray",
  bro: "brown",
  ora: "orange",
  yel: "yellow",
  gre: "green",
  blu: "blue",
  pur: "purple",
  pin: "pink",
  red: "red",
};

const textOn = (color, p) =>
  [p.background, p.foreground, "#000000", "#ffffff"].find(
    (candidate) => contrast(candidate, color) >= 4.5
  );

const surfaceTokens = (p) => {
  const onBackground = (percent) => mix(p.foreground, percent, p.background);
  const elevated = p.mode === "dark" ? onBackground(5) : p.background;
  const raised = onBackground(10);
  const hover = alpha(p.accent, 16);
  const secondaryText = onBackground(70);
  const faintText = onBackground(52);
  const disabledText = onBackground(38);
  const border = onBackground(14);
  const strongBorder = onBackground(30);

  return {
    "c-bacPri": p.background,
    "c-bacSec": p.surface,
    "c-bacTer": raised,
    "c-bacEle": elevated,
    "c-bacInt": onBackground(6),
    "ca-bacPriTra": alpha(p.background, 0),
    "ca-conBacTra": alpha(p.background, 0),
    "ca-bacIntTra": hover,

    "c-popBac": elevated,
    "ca-popWaxPapBac": alpha(elevated, 92),
    "ca-glaPag": alpha(p.background, 80),
    "ca-glaWas": alpha(p.surface, 80),
    "ca-palPagGla0": alpha(p.background, 80),
    "ca-palWasGla0": alpha(p.surface, 80),
    "c-timBac": p.background,
    "c-peeTimBac": p.background,
    "c-sitBuiBac": p.background,
    "c-calIteBac": elevated,
    "cl-calIteHovBac": raised,
    "c-whiButBac": elevated,
    "c-whiButHovBac": raised,
    "c-whiButPreBac": raised,
    "c-butGroBac": elevated,
    "cd-codBloBac": p.surface,
    "c-codStiBloBac": p.surface,
    "cd-tabHeaRowColBac": p.surface,
    "cd-embPlaBac": p.surface,

    "ca-sidIteSelBac": hover,
    "ca-butHovBac": hover,
    "ca-tabRowHovBac": hover,
    "ca-outButHovBac": hover,
    "ca-ligGraButHovBac": hover,
    "ca-staHov": hover,
    "cl-carHovBac": raised,

    "c-texPri": p.foreground,
    "c-texSec": secondaryText,
    "c-texTer": faintText,
    "c-texDis": disabledText,
    "c-sidSecCol": secondaryText,
    "c-icoPri": p.foreground,
    "c-icoSec": secondaryText,
    "c-icoTer": faintText,
    "c-icoDis": disabledText,

    "c-borPri": border,
    "c-borSec": border,
    "c-borStr": strongBorder,
    "ca-borPriTra": border,
    "ca-borSecTra": border,
    "ca-borStrTra": strongBorder,
  };
};

const hueTokens = (p, hue, color) => {
  const text = readable(color, p.background, p.foreground, 3);
  const background = mix(color, 28, p.background);

  return {
    [`c-${hue}TexPri`]: p.foreground,
    [`c-${hue}TexSec`]: text,
    [`c-${hue}TexAccPri`]: text,
    [`c-${hue}IcoPri`]: p.foreground,
    [`c-${hue}IcoSec`]: text,
    [`c-${hue}IcoAccPri`]: text,
    [`c-${hue}BacPri`]: mix(color, 12, p.background),
    [`c-${hue}BacSec`]: background,
    [`c-${hue}BacTer`]: background,
    [`c-${hue}BacEle`]: mix(color, 18, p.background),
    [`ca-${hue}BacPriTra`]: alpha(color, 12),
    [`ca-${hue}BacSecTra`]: alpha(color, 28),
    [`ca-${hue}BacTerTra`]: alpha(color, 28),
  };
};

// Notion's blue accent (links, main buttons, focus) becomes the theme's accent.
const accentTokens = (p) => {
  const text = readable(p.accent, p.background, p.foreground, 3);
  const onAccent = textOn(p.accent, p);

  return {
    "c-bluTexAccPri": text,
    "c-bluIcoAccPri": text,
    "c-bluBorAccPri": p.accent,
    "c-bluBacAccPri": p.accent,
    "c-bluBacAccSec": p.accent,
    "c-bluTexInvPri": onAccent,
    "c-bluIcoInvPri": onAccent,
    "c-bluButHovBac": mix(p.accent, 88, p.background),
    "c-bluButPreBac": mix(p.accent, 78, p.background),

    ...Object.fromEntries(
      [[50, 4], [75, 5], [100, 7], [200, 14], [300, 20], [400, 35], [500, 57]].map(
        ([step, percent]) => [`ca-palUiBlu${step}`, alpha(p.accent, percent)]
      )
    ),
    "cd-palUiBlu150": alpha(p.accent, 10),
    "c-palUiBlu600": p.accent,

    "ca-pilBorBlu": alpha(p.accent, 7),
    "ca-pilOutBlu": alpha(p.accent, 35),
    "ca-pilHovBacBlu": alpha(p.accent, 14),
    "ca-pilHovBorBlu": alpha(p.accent, 7),
    "ca-pilPreBacBlu": alpha(p.accent, 20),
    "ca-pilPreBorBlu": alpha(p.accent, 7),
    "ca-pilSelHovBacBlu": alpha(p.accent, 14),
    "ca-pilSelPreBacBlu": alpha(p.accent, 35),
    "c-pilIcoBlu": text,
    "c-pilHovTexBlu": text,

    "c-inpBluFocRin": `0 0 0 1px ${p.accent} inset, 0 0 0 1px ${p.accent}`,
    "c-butBluFocRin": `0 0 0 2px ${p.background}, 0 0 0 4px ${p.accent}, 0 0 0 6px ${p.background}`,
    "c-focSha": `0 0 0 1px ${alpha(p.accent, 57)} inset, 0 0 0 2px ${alpha(p.accent, 35)}`,
  };
};

export const buildNotionCss = (p) => {
  const root = `.notion-${p.mode}-theme`;
  const colors = { ...p, gray: mix(p.foreground, 60, p.background) };
  const tokens = Object.assign(
    surfaceTokens(p),
    ...Object.entries(HUES).map(([hue, name]) => hueTokens(p, hue, colors[name])),
    accentTokens(p)
  );
  const declarations = Object.entries(tokens)
    .map(([token, value]) => `  --${token}: ${value} !important;`)
    .join("\n");

  return `${root} {
${declarations}
}
${root} ::selection,
${root} .notion-selectable-halo {
  background: ${alpha(p.accent, 28)} !important;
}
${root} .notion-scroller::-webkit-scrollbar-thumb {
  background: ${mix(p.foreground, 22, p.background)} !important;
}
${root} .notion-scroller::-webkit-scrollbar-track {
  background: transparent !important;
}`;
};
