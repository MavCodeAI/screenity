const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");

(async () => {
 const build = path.resolve(__dirname, "../build");
 const profile = fs.mkdtempSync(path.join(os.tmpdir(), "screenity-test-"));
 const server = http.createServer((req,res) => {res.setHeader("Content-Type","text/html");res.end('<!doctype html><title>Screenity Test Target</title><h1>Recording Test</h1><input type="password" aria-label="Password">');});
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 let ctx;
 try {
  ctx = await chromium.launchPersistentContext(profile,{channel:"chromium",headless:true,args:["--no-sandbox","--disable-extensions-except="+build,"--load-extension="+build,"--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream","--auto-select-desktop-capture-source=Screenity Test Target"]});
  const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent("serviceworker",{timeout:15000});
  const id=new URL(worker.url()).host;
  assert.equal(await worker.evaluate(()=>chrome.runtime.getManifest().manifest_version),3);
  console.log("PASS extension service worker / MV3");
  const page=await ctx.newPage();
  let errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto("chrome-extension://"+id+"/editor.html");await page.waitForTimeout(800);
  assert.match(await page.title(),/Screenity/);assert.deepEqual(errors,[]);
  console.log("PASS editor load");
  await page.goto("http://127.0.0.1:"+server.address().port);
  await page.waitForTimeout(1500);
  const tabId=await worker.evaluate(async(url)=>(await chrome.tabs.query({})).find(t=>t.url===url)?.id,page.url());
  await worker.evaluate(async(tabId)=>{await chrome.storage.local.set({activeTab:tabId,countdown:false,customShortcutOverlay:true,customCleanMic:true}); try { return await chrome.tabs.sendMessage(tabId,{type:"toggle-popup"}); } catch { await chrome.scripting.executeScript({target:{tabId},files:["contentScript.bundle.js"]}); await new Promise(r=>setTimeout(r,1000)); return chrome.tabs.sendMessage(tabId,{type:"toggle-popup"}); }},tabId);
  await page.locator(".popup-container").first().waitFor({timeout:15000});
  console.log("PASS injected popup");
  console.log("Popup text:",(await page.locator(".popup-container").first().innerText()).slice(0,400));
  let fullStarted=false;
  if(process.env.SCREENITY_TEST_FULL === "1") {
    const permissionPage=await ctx.newPage();
    await permissionPage.goto("chrome-extension://"+id+"/permissions.html");
    await permissionPage.evaluate(()=>{const b=document.createElement("button");b.id="test-grant";b.textContent="Grant test capture permissions";b.onclick=()=>chrome.permissions.request({permissions:["desktopCapture","alarms","offscreen"]}).then(r=>document.body.dataset.testGranted=String(r)).catch(e=>document.body.dataset.testGranted=e.message);document.body.appendChild(b);});
    await permissionPage.locator("#test-grant").click();
    await permissionPage.waitForTimeout(1000);
    console.log("TEST CAPTURE PERMISSIONS",await permissionPage.evaluate(()=>document.body.dataset.testGranted));
    await permissionPage.close();
    await page.bringToFront();
    await page.locator("button.recording-button").click();
    let started=false;
    for(let i=0;i<24;i++){
      await page.waitForTimeout(1500);
      const st=await worker.evaluate(()=>chrome.storage.local.get(["recording","pendingRecording","recordingType","offscreen","lastScreenCaptureApi","recordingAttemptId","recordingTab","activeTab"]));
      console.log("RECORDING STATUS",JSON.stringify(st),ctx.pages().map(p=>p.url()));
      if(!st.recording && st.pendingRecording===false){console.log("START CLEANED UP WITHOUT CAPTURE");break;}
      if(st.recording){
        started=true;fullStarted=true;
        await worker.evaluate(()=>chrome.runtime.sendMessage({type:"stop-recording-tab",reason:"test"})).catch(e=>console.log("stop",e.message));
        break;
      }
    }
    console.log("FULL RECORDING START OBSERVED",started);
    console.log("POST-START POPUP", (await page.locator(".popup-container").first().innerText().catch(()=>"hidden")).slice(0,400));
  }
  // Native browser media capture with a deterministic fake microphone/camera.
  // This verifies media capture, encoding and playback in the extension origin,
  // not the Screenity recording workflow.
  const media=await ctx.newPage();
  await media.goto("chrome-extension://"+id+"/permissions.html");
  const result=await media.evaluate(async()=>{
    const stream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});
    try {
      const chunks=[];const recorder=new MediaRecorder(stream,{mimeType:"video/webm"});
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      const stopped=new Promise(r=>recorder.onstop=r);
      recorder.start(200);await new Promise(r=>setTimeout(r,1500));recorder.stop();await stopped;
      const blob=new Blob(chunks,{type:recorder.mimeType});const v=document.createElement("video");v.src=URL.createObjectURL(blob);
      await new Promise((resolve,reject)=>{v.onloadedmetadata=resolve;v.onerror=reject;});
      const out={bytes:blob.size,width:v.videoWidth,height:v.videoHeight,audio:stream.getAudioTracks().length};URL.revokeObjectURL(v.src);return out;
    }finally{stream.getTracks().forEach(t=>t.stop());}
  });
  assert.ok(result.bytes>1000 && result.width>0 && result.height>0 && result.audio===1);
  console.log("PASS browser media recording/decoding (fake device, not full extension flow)",result);
  // Test the local library from its real user-facing tab. No private paths
  // or unrelated download history should be exposed.
  await page.bringToFront();
  if(process.env.SCREENITY_TEST_FULL!=="1"){
    await page.getByRole("tab",{name:"Your videos"}).click();
    await page.getByText("Local exports",{exact:true}).waitFor({timeout:10000});
    await page.getByText("No completed exports yet.",{exact:true}).waitFor({timeout:10000});
    console.log("PASS local library empty state / real background query");
    await page.locator("select").filter({has:page.locator('option[value="fa-AF"]')}).selectOption("ps");
    await page.getByText("ځايي ویډیوګانې",{exact:true}).waitFor({timeout:5000});
    await page.locator("select").filter({has:page.locator('option[value="fa-AF"]')}).selectOption("ur");
    await page.getByText("مقامی ویڈیوز",{exact:true}).waitFor({timeout:5000});
    await page.locator("select").filter({has:page.locator('option[value="fa-AF"]')}).selectOption("fa-AF");
    await page.getByText("ویدیوهای محلی",{exact:true}).waitFor({timeout:5000});
    console.log("PASS local library language switch (Pashto / Urdu / Dari)");
  }
  if(process.env.SCREENITY_TEST_FULL==="1") { assert.ok(fullStarted,"Screenity recording did not start; browser capture permission unresolved"); throw Error("Full start/stop/export acceptance not yet implemented in this harness"); }
 } finally {if(ctx)await ctx.close();await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
