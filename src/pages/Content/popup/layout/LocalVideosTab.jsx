import React, { useEffect, useState } from "react";
import {LANGUAGES,libraryText} from "./localLibraryLanguage.mjs";

export default function LocalVideosTab() {
  const [language,setLanguage]=useState("en");
  const t=libraryText(language);
  useEffect(()=>{
    let mounted=true;
    chrome.storage.local.get("customLibraryLanguage").then(r=>{if(mounted && LANGUAGES.some(x=>x[0]===r.customLibraryLanguage))setLanguage(r.customLibraryLanguage);}).catch(()=>{});
    return()=>{mounted=false;};
  },[]);
  const [items,setItems]=useState([]);
  const [state,setState]=useState("loading");
  const [query,setQuery]=useState("");
  const [error,setError]=useState("");
  const load=async()=>{
    setState("loading");setError("");
    try{
      const r=await chrome.runtime.sendMessage({type:"custom-local-video-library"});
      if(!Array.isArray(r?.items))throw Error("loadError");
      setItems(r.items);setState("ready");
    }catch(e){setState("error");setError(e.message);}
  };
  useEffect(()=>{load();},[]);
  const reveal=async(id)=>{
    try{
      const r=await chrome.runtime.sendMessage({type:"custom-show-local-video",id});
      if(!r?.ok)throw Error("missingError");
    }catch(e){setError(e.message);}
  };
  const shown=items.filter(item=>item.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  return <section style={{padding:"16px",background:"#fff",color:"#202124",borderRadius:16, minHeight:200}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
      <strong style={{fontSize:16}}>{t.title}</strong>
      <button type="button" onClick={load} style={{border:"1px solid #e0e3e7",borderRadius:8,padding:"6px 10px",background:"#fff",cursor:"pointer"}}>{t.refresh}</button>
    </div>
    <label style={{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12,marginTop:10}}>{t.language}
      <select value={language} onChange={e=>{const next=e.target.value;setLanguage(next);chrome.storage.local.set({customLibraryLanguage:next}).catch(()=>{});}} style={{border:"1px solid #dfe3e8",borderRadius:8,background:"#fff",padding:6}}>{LANGUAGES.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
    </label>
    <p style={{fontSize:12,color:"#626b78",margin:"8px 0 12px"}}>{t.description}</p>
    <input aria-label={t.search} value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search} style={{boxSizing:"border-box",width:"100%",border:"1px solid #dfe3e8",borderRadius:9,padding:10,marginBottom:10}}/>
    {error && <p role="alert" style={{fontSize:12,color:"#a32e28"}}>{t[error]||error}</p>}
    {state==="loading" && <p role="status">{t.loading}</p>}
    {state==="ready" && !shown.length && <p style={{fontSize:13,color:"#626b78"}}>{items.length?t.noMatch:t.empty}</p>}
    <div style={{maxHeight:300,overflowY:"auto"}}>
      {state==="ready" && shown.map(item=><div key={item.id} style={{borderTop:"1px solid #e8ebef",padding:"10px 0"}}>
        <div style={{fontSize:13,overflowWrap:"anywhere"}}>{item.name}</div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,marginTop:5}}>
          <span style={{fontSize:11,color:"#626b78"}}>{(item.bytes/1048576).toFixed(1)} MB</span>
          <button type="button" onClick={()=>reveal(item.id)} style={{border:"1px solid #e0e3e7",borderRadius:7,background:"#fff",padding:"5px 8px",cursor:"pointer"}}>{t.show}</button>
        </div>
      </div>)}
    </div>
  </section>;
}
