import {test} from "node:test";
import assert from "node:assert/strict";
import {socialCrop,SOCIAL_CROPS} from "../src/pages/EditorApp/utils/socialCrop.mjs";
test("presets preserve exact ratio, encoder alignment and bounds",()=>{
 for(const [w,h] of [[1920,1080],[1080,1920],[1365,767],[501,501]])for(const p of SOCIAL_CROPS){
  const c=socialCrop(w,h,p.id);
  assert.equal(c.width*p.h,c.height*p.w);
  for(const n of Object.values(c))assert.equal(n%2,0);
  assert.ok(c.left+c.width<=w&&c.top+c.height<=h);
 }
});
test("vertical and square presets use the full available source",()=>{
 assert.deepEqual(socialCrop(1920,1080,"vertical"),{width:594,height:1056,left:662,top:12});
 assert.deepEqual(socialCrop(1920,1080,"square"),{width:1080,height:1080,left:420,top:0});
});
test("invalid source or preset rejects",()=>{assert.equal(socialCrop(0,1080,"vertical"),null);assert.equal(socialCrop(1920,1080,"bad"),null);assert.equal(socialCrop(NaN,1080,"square"),null);});
