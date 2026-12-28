// Display options live only for the lifetime of this page.
window.SANGUO_READING = (() => {
  const options = { large: false, pinyin: false };
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  function preference(name, value) {
    if (value !== undefined) options[name] = Boolean(value);
    return options[name];
  }
  return { esc, preference };
})();
