import {test} from "node:test";
import assert from "node:assert/strict";
import {boundedPermission} from "../src/pages/Content/utils/capturePermission.mjs";
test("explicit grant only",async()=>{assert.equal(await boundedPermission(r=>r(true)),true);assert.equal(await boundedPermission(r=>r(false)),false);assert.equal(await boundedPermission(r=>r("yes")),false);});
test("timeout, late grant and thrown runtime error fail closed",async()=>{assert.equal(await boundedPermission(()=>{},5),false);assert.equal(await boundedPermission(r=>setTimeout(()=>r(true),20),5),false);assert.equal(await boundedPermission(()=>{throw Error("denied")}),false);});
