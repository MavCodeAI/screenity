import {test} from "node:test";
import assert from "node:assert/strict";
import {shouldAutoZoom} from "../src/pages/Content/utils/autoZoomRules.mjs";
const state={recording:true,zoomEnabled:true,recordingType:"screen"};
const click={isTrusted:true,button:0,composedPath:()=>[{}]};
test("only during eligible recording",()=>{
 assert.equal(shouldAutoZoom(click,state),true);
 for(const s of [{recording:false},{paused:true},{hideUI:true},{drawingMode:true},{blurMode:true},{zoomEnabled:false},{recordingType:"camera"},{finalizingRecording:true}])assert.equal(shouldAutoZoom(click,{...state,...s}),false);
});
test("ignore synthetic, modified, editable and extension clicks",()=>{
 for(const e of [{isTrusted:false},{button:1},{ctrlKey:true},{composedPath:()=>[{tagName:"INPUT"}]},{composedPath:()=>[{isContentEditable:true}]},{composedPath:()=>[{id:"screenity-ui"}]}])assert.equal(shouldAutoZoom({...click,...e},state),false);
});
