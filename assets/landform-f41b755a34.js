import {site,region} from './survey-aee3f9efed.js';
import {steps as dx,rise as dh} from './elevations-d5ef0e0357.js';
import {cells as ca,codes as fc} from './topology-88ccc6cb41.js';
export {site,region};

function numbers(text,kind){
 const s=atob(text),a=new Uint8Array(s.length);
 for(let i=0;i<s.length;++i)a[i]=s.charCodeAt(i);
 return new kind(a.buffer)
}
function decode(){
 const steps=numbers(dx,Uint16Array),rise=numbers(dh,Int16Array),cells=numbers(ca,Int8Array),codes=numbers(fc,Uint8Array);
 const points=new Int16Array(steps.length*3);
 const table=new Int32Array(1536*1344);
 let t=0,y=0;
 for(let j=0,i=0;j<steps.length;j++){
  t+=steps[j];y+=rise[j];table[t]=j+1;
  points[i++]=(t%1536)-768;points[i++]=y;points[i++]=Math.floor(t/1536)-672;
 }
 const faces=new Uint32Array(879309);
 let base=0;
 for(let k=0,j=0;k<codes.length;){
  let s=codes[k++];if(s>=249)s=249+(s-249)*256+codes[k++];
  let i=s*5;
  base+=cells[i++];const at=base*3;
  const ix=points[at]+768+(points[at+2]+672)*1536;
  faces[j++]=base;faces[j++]=table[ix+cells[i++]+cells[i++]*1536]-1;faces[j++]=table[ix+cells[i++]+cells[i++]*1536]-1;
 }
 site.points=points;site.faces=faces;
}decode();
