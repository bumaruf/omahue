import { normalizeHome } from "./omarchy.js";
import { THEMES } from "./themes.js";

const $ = (selector) => document.querySelector(selector);
const send = (message) => chrome.runtime.sendMessage(message);

const SWATCHES = ["background", "foreground", "accent", "red", "yellow", "green", "blue"];

const createRow = ({ id, name, detail, palette }) => {
  const row = document.createElement("label");
  row.className = "theme";

  const input = document.createElement("input");
  input.type = "radio";
  input.name = "theme";
  input.value = id;

  const text = document.createElement("span");
  text.className = "name";
  text.textContent = name;
  if (detail) {
    const small = document.createElement("small");
    small.textContent = detail;
    text.append(small);
  }
  row.append(input, text);

  if (palette) {
    const swatches = document.createElement("span");
    swatches.className = "swatches";
    for (const color of SWATCHES) {
      const swatch = document.createElement("i");
      swatch.style.background = palette[color];
      swatches.append(swatch);
    }
    row.append(swatches);
  }
  return row;
};

const paint = (palette) => {
  for (const name of ["background", "surface", "foreground", "accent"]) {
    if (palette) document.documentElement.style.setProperty(`--${name}`, palette[name]);
    else document.documentElement.style.removeProperty(`--${name}`);
  }
};

const render = async (state) => {
  if (!state) return;
  const fileAccess = await chrome.extension.isAllowedFileSchemeAccess();
  const { theme, home, omarchy, connected } = state;
  const following = theme === "omarchy";

  $("#follow").replaceChildren(
    createRow({
      id: "omarchy",
      name: "Follow Omarchy",
      detail: omarchy?.name ?? "Not connected",
      palette: omarchy?.palette,
    })
  );
  $(`input[value="${theme}"]`).checked = true;

  $("#setup").hidden = !following || connected;
  $("#accessStep").hidden = fileAccess;
  $("#homeStep").hidden = !fileAccess;
  if (document.activeElement !== $("#home")) $("#home").value = home;
  $("#homeError").textContent =
    following && home && fileAccess && !connected
      ? `No Omarchy theme found in ${home}. Check the folder and try again.`
      : "";

  paint(
    following ? omarchy?.palette : THEMES.find(({ id }) => id === theme)?.palette
  );
};

const connect = async () => {
  const home = $("#home").value;
  if (!normalizeHome(home)) {
    $("#homeError").textContent = "Enter a folder such as /home/you.";
    return;
  }
  render(await send({ type: "setHome", home }));
};

for (const theme of THEMES) {
  $(`#${theme.palette.mode}`).append(createRow(theme));
}
$("#off").append(createRow({ id: "none", name: "Notion default" }));

$("#themes").addEventListener("change", async ({ target }) => {
  if (target.name !== "theme") return;
  const state = await send({ type: "chooseTheme", theme: target.value });
  await render(state);
  $("input[name=theme]:checked").focus();
});
$("#themes").addEventListener("submit", (event) => {
  event.preventDefault();
  connect();
});
$("#connect").addEventListener("click", connect);
$("#openDetails").addEventListener("click", () =>
  chrome.tabs.create({ url: `chrome://extensions/?id=${chrome.runtime.id}` })
);

render(await send({ type: "sync" }));
