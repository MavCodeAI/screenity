// Opt-in live zoom: ignore untrusted, modified and sensitive-input clicks.
export function shouldAutoZoom(event,state){
 if(!state?.recording||state.paused||state.hideUI||state.drawingMode||state.blurMode||state.finalizingRecording||
 state.recordingType==="camera"||!state.zoomEnabled||!event?.isTrusted||
 event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return false;
 const path=event.composedPath?.()||[event.target];
 return !path.some(el=>el&&(
   ["INPUT","TEXTAREA","SELECT"].includes(el.tagName?.toUpperCase())||
   el.isContentEditable||el.getAttribute?.("role")==="textbox"||
   ["screenity-ui","screenity-root-container","canvas-wrapper-screenity"].includes(el.id)
 ));
}
