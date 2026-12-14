import { test } from "node:test";
import assert from "node:assert/strict";
import { shortcutLabel } from "../src/pages/Content/shortcuts/shortcutOverlayRules.mjs";
const key = (extra={}) => ({ key:"s", ctrlKey:true, isTrusted:true, ...extra });
test("deliberate shortcuts", () => {
  assert.equal(shortcutLabel(key()), "Ctrl + S");
  assert.equal(shortcutLabel(key({key:"Enter",ctrlKey:false,metaKey:true,shiftKey:true})), "Cmd + Shift + Enter");
});
test("typing and untrusted events are rejected", () => {
  for (const extra of [{ctrlKey:false}, {key:"@"}, {repeat:true}, {isComposing:true}, {isTrusted:false}, {altKey:true}, {getModifierState:()=>true}]) {
    assert.equal(shortcutLabel(key(extra)), null);
  }
});
test("editable and shadow input paths are rejected", () => {
  for (const target of [{tagName:"INPUT"},{tagName:"TEXTAREA"},{tagName:"SELECT"},{isContentEditable:true},{getAttribute:()=>"textbox"}]) {
    assert.equal(shortcutLabel(key({composedPath:()=>[{},target]})), null);
  }
});
