import React, { useEffect, useState } from "react";
import { shortcutLabel } from "./shortcutOverlayRules.mjs";

export default function ShortcutOverlay({ active }) {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState("");
  useEffect(() => {
    let live = true;
    const update = (changes, area) => {
      if (area === "local" && changes.customShortcutOverlay) {
        setEnabled(changes.customShortcutOverlay.newValue === true);
      }
    };
    chrome.storage.onChanged.addListener(update);
    chrome.storage.local.get("customShortcutOverlay").then((r) => {
      if (live) setEnabled(r.customShortcutOverlay === true);
    }).catch(() => {});
    return () => { live = false; chrome.storage.onChanged.removeListener(update); };
  }, []);
  useEffect(() => {
    setLabel("");
    if (!active || !enabled) return;
    let timer;
    const clear = () => { clearTimeout(timer); setLabel(""); };
    const onKey = (event) => {
      if (document.hidden || !document.hasFocus()) return;
      const next = shortcutLabel(event);
      if (!next) { clear(); return; }
      clearTimeout(timer);
      setLabel(next);
      timer = setTimeout(clear, 1300);
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    document.addEventListener("focusin", clear);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
      document.removeEventListener("focusin", clear);
    };
  }, [active, enabled]);
  if (!active || !enabled || !label) return null;
  return <div aria-hidden="true" style={{
    position:"fixed", left:"50%", bottom: 84, transform:"translateX(-50%)",
    zIndex: 2147483647, pointerEvents:"none", background:"#fff",
    color:"#202124", padding:"9px 17px", border:"1px solid #e3e5ea",
    borderRadius:12, boxShadow:"0 4px 22px #0003",
    font:"600 16px system-ui, sans-serif", whiteSpace:"nowrap"
  }}>{label}</div>;
}
