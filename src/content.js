const SYNC_INTERVAL = 2000;

const style = document.createElement("style");
style.id = "omahue";
document.documentElement.append(style);

chrome.storage.onChanged.addListener(({ css }) => {
  if (css) style.textContent = css.newValue ?? "";
});

chrome.storage.local.get("css").then(({ css }) => {
  style.textContent = css ?? "";
});

// Extensions cannot watch a file, so a Notion tab asks for a new read while it
// is on screen. Nothing runs when no Notion tab is visible.
const sync = () => {
  if (!chrome.runtime?.id) return clearInterval(timer); // extension reloaded
  if (document.hidden) return;
  chrome.runtime.sendMessage({ type: "sync" }).catch(() => {});
};

const timer = setInterval(sync, SYNC_INTERVAL);
document.addEventListener("visibilitychange", sync);
sync();
