// Maximal centered crop using whole aspect-ratio units; even dimensions for encoders.
export const SOCIAL_CROPS = [
  {id:"youtube",label:"YouTube · 16:9",w:16,h:9},
  {id:"vertical",label:"Reels / Shorts / TikTok · 9:16",w:9,h:16},
  {id:"square",label:"Square · 1:1",w:1,h:1},
  {id:"portrait",label:"Instagram feed · 4:5",w:4,h:5},
];
export function socialCrop(width,height,id){
 const p=SOCIAL_CROPS.find(x=>x.id===id);
 if(!p||!Number.isFinite(width)||!Number.isFinite(height)||width<2||height<2)return null;
 const units=2*Math.floor(Math.min(width/p.w,height/p.h)/2);
 if(units<2)return null;
 const w=units*p.w,h=units*p.h;
 return {width:w,height:h,left:2*Math.floor((width-w)/4),top:2*Math.floor((height-h)/4)};
}
