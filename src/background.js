// Owns the state. The page only ever receives finished CSS, in storage.css.

import { buildNotionCss } from "./notion-css.js";
import { normalizeHome, readOmarchyTheme } from "./omarchy.js";
import { THEMES } from "./themes.js";

// theme is "omarchy", "none" or the id of a bundled theme.
const DEFAULTS = { theme: "omarchy", home: "", omarchy: null, css: "" };

const currentPalette = ({ theme, omarchy }) =>
  theme === "omarchy"
    ? omarchy?.palette
    : THEMES.find(({ id }) => id === theme)?.palette;

const update = async (changes = {}) => {
  const saved = await chrome.storage.local.get(DEFAULTS);
  const state = { ...saved, ...changes };
  let connected = false;

  // When the read fails, the last known theme stays on.
  if (state.theme === "omarchy" && state.home) {
    try {
      state.omarchy = await readOmarchyTheme(state.home);
      connected = true;
    } catch {}
  }

  const palette = currentPalette(state);
  state.css = palette ? buildNotionCss(palette) : "";
  if (JSON.stringify(state) !== JSON.stringify(saved)) {
    await chrome.storage.local.set(state);
  }
  return { ...state, connected };
};

// One update at a time, so a slow read never overwrites a newer choice.
let queue = Promise.resolve();
const enqueue = (changes) => {
  const result = queue.then(() => update(changes));
  queue = result.catch(() => {});
  return result;
};

const handlers = {
  sync: () => enqueue(),
  chooseTheme: ({ theme }) => enqueue({ theme }),
  setHome: ({ home }) => {
    const normalized = normalizeHome(home);
    return enqueue(normalized ? { home: normalized } : {});
  },
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const handler = handlers[message.type];
  if (!handler) return;
  handler(message).then(sendResponse, (error) => {
    console.error(error);
    sendResponse(null);
  });
  return true;
});

chrome.runtime.onInstalled.addListener(() => enqueue());
