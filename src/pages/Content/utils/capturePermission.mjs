// Never interpret a missing response or timeout as consent.
export function boundedPermission(request,timeoutMs=30000){
 return new Promise(resolve=>{
  let done=false;
  const finish=value=>{if(done)return;done=true;clearTimeout(timer);resolve(value===true);};
  const timer=setTimeout(()=>finish(false),timeoutMs);
  try{request(finish);}catch{finish(false);}
 });
}
