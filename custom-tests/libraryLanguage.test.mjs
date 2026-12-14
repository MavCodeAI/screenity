import {test} from "node:test";
import assert from "node:assert/strict";
import {LANGUAGES,libraryText} from "../src/pages/Content/popup/layout/localLibraryLanguage.mjs";
test("four complete local-library translations and safe fallback",()=>{
 const en=libraryText("en");
 for(const [id] of LANGUAGES){
  const messages=libraryText(id);assert.deepEqual(Object.keys(messages),Object.keys(en));
  for(const value of Object.values(messages))assert.ok(value.length>0);
 }
 assert.deepEqual(libraryText("invalid"),en);
});
