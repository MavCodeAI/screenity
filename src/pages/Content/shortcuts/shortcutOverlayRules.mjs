// Only display deliberate shortcuts; never store typed text or key history.
const namedKeys = new Set(["Enter", "Escape", "Tab", "Backspace", "Delete",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"]);
const isSensitiveTarget = (el) => Boolean(el && (
  el.isContentEditable || el.getAttribute?.("role") === "textbox" ||
  el.getAttribute?.("role") === "combobox" ||
  ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName?.toUpperCase())
));
export function shortcutLabel(event) {
  if (!event || event.isTrusted === false || event.repeat || event.isComposing ||
      event.getModifierState?.("AltGraph") || (event.ctrlKey && event.altKey) ||
      (!event.ctrlKey && !event.metaKey && !event.altKey)) return null;
  const path = event.composedPath?.() || [event.target];
  if (path.some(isSensitiveTarget)) return null;
  const key = event.key || "";
  // No arbitrary characters or IME input, only conventional modifier combinations.
  if (!/^[a-zA-Z0-9]$|^F(?:[1-9]|1[0-2])$/.test(key) && !namedKeys.has(key)) return null;
  return [event.ctrlKey && "Ctrl", event.metaKey && "Cmd", event.altKey && "Alt",
    event.shiftKey && "Shift", key.length === 1 ? key.toUpperCase() : key]
    .filter(Boolean).join(" + ");
}
