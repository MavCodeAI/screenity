import {test} from "node:test";
import assert from "node:assert/strict";
import {localVideoLibrary} from "../src/pages/Background/utils/localVideoLibrary.mjs";
const item=(patch={})=>({id:1,byExtensionId:"mine",state:"complete",exists:true,filename:"/home/user/private/video.mp4",fileSize:100,endTime:"2026-12-14T10:00:00Z",...patch});
test("only this extension's completed existing videos; never expose full path",()=>{
 const items=localVideoLibrary([item(),item({id:2,byExtensionId:"other"}),item({id:3,exists:false}),item({id:4,filename:"notes.txt"}),item({id:5,state:"in_progress"})],"mine");
 assert.deepEqual(items,[{id:1,name:"video.mp4",bytes:100,time:"2026-12-14T10:00:00Z"}]);
});
test("newest first and Windows basenames",()=>{
 const items=localVideoLibrary([item(),item({id:2,filename:"C:\\Users\\me\\clip.webm",endTime:"2026-12-14T11:00:00Z"})],"mine");
 assert.equal(items[0].name,"clip.webm");assert.equal(items[0].id,2);
});
test("rejects absent extension identity",()=>assert.deepEqual(localVideoLibrary([item()],""),[]));
