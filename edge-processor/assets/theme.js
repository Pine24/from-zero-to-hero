/* Light/dark choice shared with the landing page. */
(() => {
  const KEY = "szh.progress.v1", root = document.documentElement;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  root.dataset.theme = (read().settings || {}).theme || "light";
  new MutationObserver(() => {
    const s = read(); if ((s.settings || {}).theme === root.dataset.theme) return;
    s.settings = Object.assign({ look: 2 }, s.settings, { theme: root.dataset.theme });
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();
