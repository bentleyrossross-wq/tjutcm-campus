import THREE from './three-20f2e5eb27.js';
import {site,region} from './landform-3becd46ded.js';
const lightMode=window.compactTerrain;
import initial from './first-view-74a8a0206e.js';
const detailURLs={"classes.png":"assets/classes-9ca472f5b8.png","day.jpg":"assets/day-e98300c5ef.jpg","dusk.jpg":"assets/dusk-521f511b08.jpg","fine.jpg":"assets/fine-84ffcd559b.jpg","gold.jpg":"assets/gold-d65a727a22.jpg","region.jpg":"assets/region-0070dc4e66.jpg","site.jpg":"assets/site-7536a84f04.jpg","structure.jpg":"assets/structure-19eedde5ef.jpg","warm.jpg":"assets/warm-14a323e694.jpg","wave.jpg":"assets/wave-984ee5e4d7.jpg","tjutcmBasket.webp":"assets/tjutcmBasket-18a3d4dd4f.webp","tjutcmVolley.webp":"assets/tjutcmVolley-d306538c98.webp","trackEast.webp":"assets/trackEast-bf3a82c1f2.webp","trackWest.webp":"assets/trackWest-763bc5b2d9.webp","artBotanical.webp":"assets/artBotanical-c7147b911e.webp","artCoast.webp":"assets/artCoast-b195815831.webp","artDisk.webp":"assets/artDisk-bcf9d18f40.webp","artEarth.webp":"assets/artEarth-61a8483b3f.webp","artGate.webp":"assets/artGate-38aa7d2395.webp","artLawn.webp":"assets/artLawn-7e2fd999bc.webp","artRelief.webp":"assets/artRelief-0cdd100db9.webp","artStone.webp":"assets/artStone-913d32c234.webp","foliage-ash.webp":"assets/foliage-ash-07c8206df5.webp","foliage-aspen.webp":"assets/foliage-aspen-444aa99bc7.webp","foliage-detail.webp":"assets/foliage-detail-11db2c3795.webp","foliage-elm.webp":"assets/foliage-elm-e370bfad94.webp","foliage-pine.webp":"assets/foliage-pine-c0c4c31150.webp","foliage-plane.webp":"assets/foliage-plane-80ce7a3aa8.webp","foliage-poplar.webp":"assets/foliage-poplar-18f948937c.webp","foliage-shrub.webp":"assets/foliage-shrub-8776ebc5d9.webp","foliage-willow.webp":"assets/foliage-willow-f44e0ad6c3.webp"};
const portableURLs={"region.jpg":"assets/compact-region-69e6b98320.jpg","site.jpg":"assets/compact-site-a2793c80de.jpg"};
const assets=Object.create(null);
// Show lightweight versions of all surfaces first. Each full-resolution map replaces its matching image when ready.
const textureSlots=new Map();
const loadThreeTexture=THREE.TextureLoader.prototype.load;
for(const [key,value] of Object.entries(initial))assets[key]=value;
const namesByURL=new Map(Object.keys(assets).map(k=>[assets[k],k]));
THREE.TextureLoader.prototype.load=function(url,...args){
 const tex=loadThreeTexture.call(this,url,...args);
 const key=namesByURL.get(url);
 if(key){
  if(!textureSlots.has(key))textureSlots.set(key,[]);
  textureSlots.get(key).push(tex)
 }
 return tex
};
let refreshTimer,rerenderCanopy=false;
function updateHighlights(){
 clearTimeout(refreshTimer);
 refreshTimer=setTimeout(()=>{
  if(rerenderCanopy){
   nearS.needsUpdate=true;farS.needsUpdate=true;renderer.shadowMap.needsUpdate=true;rerenderCanopy=false
  }
  requestPaint(true)
 },225)
}
async function loadNextSize(key,path){
 const img=new Image();img.decoding='async';img.fetchPriority='low';
 img.src=path;
 await img.decode();
 if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth>renderer.capabilities.maxTextureSize||img.naturalHeight>renderer.capabilities.maxTextureSize)return;
 for(const tex of textureSlots.get(key)||[]){
  tex.dispose();tex.image=img;tex.needsUpdate=true;
 }
 if(key.startsWith('foliage'))rerenderCanopy=true;
 updateHighlights();
}
async function restoreDetails(){
 const compact=!!lightMode||navigator.connection?.saveData;
 const files={...detailURLs,...(compact?portableURLs:{})};
 const priority=['structure.jpg','classes.png','gold.jpg','fine.jpg','foliage-ash.webp','wave.jpg','foliage-elm.webp','trackEast.webp','trackWest.webp','foliage-plane.webp','foliage-willow.webp'];
 let jobs=Object.keys(files).filter(k=>textureSlots.has(k));
 if(navigator.connection?.saveData)jobs=jobs.filter(k=>['classes.png','site.jpg','gold.jpg','structure.jpg'].includes(k));
 const rank=k=>priority.includes(k)?priority.indexOf(k):k==='region.jpg'?90:k==='site.jpg'?20:k==='foliage-detail.webp'?70:30;
 jobs.sort((a,b)=>rank(a)-rank(b));
 if(!compact)jobs.splice(0,0,'mediumSite');
 async function next(){
  while(jobs.length){
   let id=jobs.shift();const key=id==='mediumSite'?'site.jpg':id;
   const url=id==='mediumSite'?portableURLs[key]:files[key];
   if(id==='mediumSite'&&landTex.image.naturalWidth>=3072)continue;
   try{
    if(id==='mediumSite'){
     const temp=new Image();temp.decoding='async';temp.fetchPriority='low';temp.src=url;await temp.decode();
     if(landTex.image.naturalWidth<temp.naturalWidth){landTex.dispose();landTex.image=temp;landTex.needsUpdate=true;updateHighlights()}
    }else await loadNextSize(key,url)
   }catch{}
  }
 }
 await Promise.all(Array.from({length:compact?3:4},next));
 if(rerenderCanopy)updateHighlights();
}

function buildLibrary(G) {
  // North and south pavilions share a glazed central hall. All measurements in metres.
  const {box,beam,post,face,sign,windowBay}=G;
  const X=4.1,Z=-239.6, PI=Math.PI, Q=PI/2, sides=[-1,1];
  const ivory='cream', pale='white', ash='stone', red='brick', shade='brickDark';
  const slate='tile', metal='metal', gold='brass', dark='glassDark', sky='glassLight';
  const put=(x,z,a=0)=>{
    const C=Math.cos(a),S=Math.sin(a);
    const p=(u,y,v)=>[x+C*u+S*v,y,z-S*u+C*v];
    const b=(u,v,w,d,lo,hi,m)=>box(...p(u,(lo+hi)*.5,v),w,hi-lo,d,m,a);
    const win=(u,v,w,lo,hi,style=0)=>windowBay(...p(u,(lo+hi)*.5,v),w,hi-lo,a,style);
    const txt=(label,u,y,v,w,h,ink='#ae2821',font='KaiTi')=>sign(label,...p(u,y,v),w,h,a,ink,'transparent',font);
    const local=(u,v,rot=0)=>{const pos=p(u,0,v);return put(pos[0],pos[2],a+rot)};
    const ln=(f,t,r,d,m)=>beam(p(...f),p(...t),r,d,m);
    return {p,b,win,txt,local,ln,a};
  };
  const south=put(X,Z), north=put(X,-357.9,PI);
  const mid=(a,b)=>.5*(a+b);
  function stripe(f,u,v,w,lo,hi,m,ex=.2){f.b(u,v+ex*.41,w,ex,lo,hi,m)}
  function cornice(f,u,v,w,y,scale=1) {
    for(const [a,b,d,c] of [[-.36,-.22,.17,ash],[-.22,-.13,.37,ivory],[-.13,.13,.45,ivory],[.13,.18,.41,ash],[.18,.34,.58,pale]]) {
      stripe(f,u,v,w,a*scale+y,b*scale+y,c,d*scale);
    }
  }
  function casing(f,u,v,w,bottom,top,thick,depth,material=ivory) {
    const {b}=f;
    for(const s of sides)b(u+s*(w-thick)*.5,v,thick,depth,bottom,top,material);
    b(u,v,w-thick*2,depth,bottom,bottom+thick,material);
    b(u,v,w-thick*2,depth,top-thick,top,material);
  }
  function plaque(f,u,v,y,w,h,relief=false){
    f.b(u,v,w,.15,y-h/2,y+h/2,ivory);
    f.b(u,v+.086,w*.81,.095,y-h*.39,y+h*.39,'#b19e80');
    f.b(u,v+.128,w*.72,.12,y-h*.34,y+h*.34,ivory);
    if(relief)f.b(u,v+.206,w*.24,.06,y-h*.1,y+h*.1,pale);
  }
  // Truncated hip roofs with folded corner seams, a lantern and narrow ribs.
  function roof(f,w,d,eave,rise,cw,cd,lantern=false,detail=1) {
    f.b(0,0,w-.38,d-.38,eave-.52,eave-.32,'#ae9674');
    f.b(0,0,w,d,eave-.32,eave-.12,ivory);
    f.b(0,0,w+.08,d+.08,eave-.12,eave,pale);
    const peak=eave+rise;
    const well=eave>24,deep=well?Math.min(2.28,rise*.46):0;
    for(let i=0;i<4;i++){
      const side=f.local(0,0,i*Q), {p,b,ln}=side;
      const W=(i%2?d:w)*.5,D=(i%2?w:d)*.5,CW=(i%2?cd:cw)*.5,CD=(i%2?cw:cd)*.5;
      face(p(-W,eave,D),p(W,eave,D),p(CW,peak,CD),p(-CW,peak,CD),slate);
      b(0,D,2*W+.1,.16,eave-.035,eave+.125,'#3b434e');
      ln([-W,eave+.056,D],[-CW,peak+.056,CD],.245,.19,metal);
      ln([-W+.04,eave+.157,D],[-CW+.04,peak+.157,CD],.08,.054,'#6a7175');
      b(0,CD,CW*2+.18,.19,peak-.035,peak+.142,metal);
      if(detail) {
        const c=Math.floor((W-.5)/detail);
        for(let k=-c;k<=c;k++){
          const tx=k*detail,t=Math.min(1,(W-Math.abs(tx))/(W-CW));
          if(t<.04)continue;
          ln([tx,eave+.04,D-.04],[tx,eave+rise*t+.04,D+(CD-D)*t],.052,.085,'#434951');
        }
      }
      if(lantern) {
        b(0,CD-.11,2*CW,.22,peak+.06,peak+.67,ivory);
        b(0,CD+.009,2*CW-.23,.036,peak+.2,peak+.5,ash);
        b(0,CD-.11,2*CW+.11,.39,peak+.65,peak+.82,pale);
        for(const s of sides){
          b(s*(CW-.24),CD-.21,.51,.51,peak+.02,peak+1.04,ivory);
          b(s*(CW-.24),CD-.21,.58,.58,peak+.98,peak+1.13,pale);
        }
      }
      if(well) {
        b(0,CD-.025,CW*2+.09,.12,peak-deep-.05,peak+.1,'#716f68');
        b(0,CD-.057,CW*2+.21,.284,peak+.075,peak+.203,ivory);
      }
    }
    const floor=peak-deep;
    f.b(0,0,cw,cd,floor-.24,floor+.025,well?'#54575a':'roof');
    if(lantern){
      f.b(0,0,cw*.68,cd*.65,floor+.02,floor+.27,metal);
      f.b(0,0,cw*.65,cd*.61,floor+.27,floor+.35,'glass');
      for(let j=-2;j<=2;j++)f.b(j*cw*.13,0,.065,cd*.61,floor+.349,floor+.43,'silver');
    }else if(well&&cw>20){
      const count=cw>40?6:5;
      for(let k=0;k<count;k++){
        const x=(k-(count-1)*.5)*cw/count;
        f.b(x,0,cw/count-.26,.28,floor+.046,floor+.152,metal);
        f.b(x+cw/count*.5-.16,0,.085,cd-.22,floor+.028,floor+.143,'#777874');
        if(cw<40||k===1||k===count-2){
          f.b(x,0,2.77,3.54,floor+.03,floor+.47,ash);
          f.b(x,0,2.58,3.32,floor+.41,floor+.69,'glass');
          f.b(x,0,2.57,.087,floor+.67,floor+.76,'silver');
        }
      }
    }else if(well&&cw<9&&cw>3.5&&cd>3.5){
      f.b(0,0,2.71,2.88,floor+.02,floor+.79,'silver');
      post(f.p(0,floor+.72,0),f.p(0,floor+.9,0),.97,metal,12);
    }
  }
  function seal(f,u,v,y,r,rich=false) {
    const {p,ln}=f;
    const ring=(radius,thickness,d,mat,N=16)=>{
      for(let k=0;k<N;k++){
        const a=k*2*PI/N,b=(k+1)*2*PI/N;
        ln([u+Math.sin(a)*radius,y+Math.cos(a)*radius,v+d],[u+Math.sin(b)*radius,y+Math.cos(b)*radius,v+d],thickness,thickness,mat);
      }
    };
    ring(r,.073,.06,'bronze');
    ring(r*.8,.056,.073,'bronze');
    post(p(u,y,v+.055),p(u,y,v+.145),r*.21,'bronze',12);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      const q=(t,off)=>[u+Math.cos(a)*r*t-Math.sin(a)*r*off,y+Math.sin(a)*r*t+Math.cos(a)*r*off,v+.087];
      for(const s of sides){
        ln(q(.15,0),q(.5,.142*s),.051,.045,'bronze');
        ln(q(.5,.142*s),q(.8,0),.051,.045,'bronze');
      }
      if(rich)ln(q(.87,-.09),q(.87,.09),.109,.064,'#ac8154');
    }
  }
  function entryDoors(f,u,v,w,bottom,top,n) {
    const {b}=f;
    b(u,v,w,.2,bottom,top,dark);
    const cell=w/n, lint=Math.min(top-.36,bottom+2.86);
    for(let i=0;i<n;i++){
      const k=u+(i-(n-1)*.5)*cell;
      b(k,v+.125,cell-.09,.074,bottom+.16,lint-.075,i%2?'glass':'glassDark');
      b(k,v+.137,cell-.08,.058,lint+.08,top-.085,'glass');
      for(const h of [-.5,.5])b(k+h*(cell-.077),v+.164,.075,.11,bottom,top,metal);
      const hand=k+(i%2?-1:1)*(cell*.5-.157);
      b(hand,v+.266,.045,.056,bottom+.81,bottom+1.68,'silver');
      for(const t of [.86,1.63])b(hand,v+.21,.047,.115,bottom+t-.023,bottom+t+.023,'silver');
      b(k,v+.179,cell-.104,.044,bottom+.144,bottom+.28,'#62615e');
      if(w>5.28&&n===4)b(k,v+.169,cell-.117,.019,bottom+1.32,bottom+1.369,'#8e999b');
    }
    for(const y of [bottom+.08,lint,top-.075])b(u,v+.175,w,.11,y-.075,y+.075,metal);
  }
  function column(f,u,v,bottom,top,w,d,bracket) {
    const {b}=f;
    b(u,v,w*1.35,d*1.28,bottom,bottom+.17,ash);
    b(u,v,w*1.21,d*1.15,bottom+.17,bottom+.69,ivory);
    b(u,v,w*1.29,d*1.22,bottom+.69,bottom+.79,pale);
    b(u,v,w,d,bottom+.78,top-.48,ivory);
    b(u,v,w*1.13,d*1.09,top-.62,top-.49,ash);
    b(u,v,w*1.21,d*1.16,top-.49,top-.285,ivory);
    b(u,v,w*1.37,d*1.31,top-.285,top,pale);
    if(bracket){
      for(const s of sides){
        b(u+s*w*.79,v,w*.52,d*.52,top-.385,top-.245,ivory);
        b(u+s*w*1.08,v,.17,d*.49,top-.43,top-.2,ash);
        f.ln([u+s*w*.49,top-1.13,v],[u+s*w*1.02,top-.37,v],.245,.238,ivory);
      }
    }
  }
  function clerestory(f,u,v,w,bottom,top,n,small=false) {
    const {b,win}=f;
    const dx=w/n, tw=small?1.06:1.55;
    b(u,v-.07,w,.19,bottom,top,ivory);
    cornice(f,u,v,w,bottom,1.14);
    b(u,v+.08,w,.23,bottom+.37,bottom+.57,pale);
    b(u,v+.16,w+.08,.43,top-.24,top,ivory);
    b(u,v+.29,w+.16,.17,top-.31,top-.19,ash);
    for(let i=0;i<n;i++){
      const tx=u-w*.5+dx*(i+.5);
      win(tx,v+.03,dx-tw,bottom+.58,top-.43,1);
      const a=tx-dx*.5;
      if(i){
        b(a,v+.16,tw*.56,.53,bottom+.39,top-.43,ivory);
        b(a,v+.22,tw*.73,.62,top-.71,top-.47,ash);
        b(a,v+.24,tw,.75,top-.48,top-.24,ivory);
        if(!small)f.ln([a,top-1.11,v+.36],[a,top-.19,v+1.23],.24,.21,ash);
      }
    }
  }
  function curtain(f,u,v,w,bottom,top,nx,ny,light='glass',special=false) {
    const {b}=f;
    b(u,v,w,.15,bottom,top,metal);
    b(u,v+.066,w-.16,.11,bottom+.09,top-.09,light);
    const h=(top-bottom)/ny,t=w/nx;
    for(let j=0;j<ny;j++){
      const y=bottom+j*h;
      if(special && (j%3===0 || j===ny-1)){
        b(u,v+.132,w-.18,.051,y+.075,y+Math.min(.46,h*.36),'glass');
        b(u,v+.164,w-.08,.058,y+.45,y+.514,metal);
      }
      if(j)b(u,v+.17,w,.073,y-.038,y+.044,metal);
    }
    for(let k=1;k<nx;k++)b(u+(k-nx*.5)*t,v+.177,.075,.097,bottom+.06,top-.06,metal);
    casing(f,u,v+.195,w+.03,bottom,top,.091,.092,metal);
  }
  function returns(f,w,d,h) {
    for(let i=0;i<4;i++){
      const g=f.local(0,0,i*Q), a=(i%2?d:w), z=(i%2?w:d)*.5;
      g.b(0,z,a+.29,.3,h-.78,h-.35,ash);
      g.b(0,z+.17,a+.64,.32,h-.38,h-.18,ivory);
      g.b(0,z+.37,a+.88,.37,h-.24,h,pale);
    }
  }
  function pavilion(f,southSide) {
    const {b}=f,w=southSide?50.5:47.7,d=southSide?34.1:40.7,y=southSide?34:32.55;
    const altar=southSide?4.47:1.95, cz=.6-d/2, cf=f.local(0,cz);
    const waist=southSide?28.2:26.8, gallery=33.1, dx=gallery/5;
    b(0,cz,w,d,-.16,y-.43,red);
    b(0,cz,w+.46,d+.48,-.045,5.49,ivory);
    b(0,cz,w+.64,d+.65,.01,.58,ash);
    b(0,cz,w+.54,d+.54,waist-.3,waist+.05,ash);
    b(0,cz,w+.78,d+.78,waist+.04,waist+.38,ivory);
    b(0,cz,w+.08,d+.08,waist+.31,y-.48,ivory);
    b(0,1.21,gallery+1.1,1.27,altar-.27,waist-.61,red);
    b(0,1.92,gallery+.72,.45,altar+.045,waist-.64,ivory);
    for(let i=-2;i<=2;i++){
      const pos=i*dx;
      b(pos,2.139,4.41,.2,altar+.29,waist-.89,'#6a5441');
      curtain(f,pos,2.25,4.03,altar+.37,waist-.97,3,southSide?11:12,sky,true);
      if(i<2){
        b(pos+dx*.5,2.322,2.08,.61,altar+.17,waist-.73,red);
        for(const s of sides)b(pos+dx*.5+s*1.043,2.479,.075,.244,altar+.31,waist-.87,ivory);
      }
    }
    b(0,1.75,gallery+1.5,2.27,waist-.83,waist-.34,ivory);
    cornice(f,0,2.8,gallery+1.65,waist-.1,1.18);
    clerestory(f,0,.784,gallery+1.68,waist+.18,y-.4,5);
    for(const s of sides){
      const ow=(w-gallery)*.5+.22, ox=s*mid(gallery*.5,w*.5);
      b(ox,1.92,ow,4.07,.05,waist-.91,red);
      b(ox,1.995,ow+.12,4.31,-.02,4.61,ivory);
      b(ox,2.04,ow+.51,4.66,.08,.54,ash);
      cornice(f,ox,4.11,ow+.82,4.8,1.44);
      curtain(f,ox,4.025,1.94,5.14,waist-7.11,2,8,sky);
      cornice(f,ox,4.034,ow+.12,waist-6.24,.72);
      const med=waist-3.63;
      b(ox,4.07,3.38,.22,med-1.57,med+1.57,ivory);
      b(ox,4.213,2.92,.1,med-1.365,med+1.365,'#705a4c');
      b(ox,4.266,2.61,.044,med-1.26,med+1.26,'#594e41');
      seal(f,ox,4.293,med,1.095,true);
      for(const k of sides)for(const l of sides){
        const p=ox+k*1.107, py=med+l*1.057;
        b(p,4.33,.217,.132,py-.105,py+.105,gold);
      }
      b(ox,1.96,ow+.39,4.34,waist-1.2,waist-.52,ivory);
      b(ox,1.96,ow+.77,4.75,waist-.66,waist-.26,pale);
      b(ox,1.96,ow+1.34,5.28,waist-.27,waist+.14,ivory);
      // Horizontal timber louvers in the returns below the main roof.
      const lx=s*(w/2-3.51);
      b(lx,.88,7.31,.45,waist+.31,y-.48,'#493f37');
      for(let j=0;j<10;j++){
        const py=waist+.57+j*(y-waist-1.2)/10;
        b(lx,1.17,7.34,.59,py,py+.17,'#947759');
        b(s*(w/2+.11),cz,.42,d+.75,py+.003,py+.174,'#947759');
      }
      b(s*(w/2),cz,.19,d+.45,waist+.33,y-.88,'#50483f');
      const sf=f.local(s*w/2,cz,s*Q);
      for(let j=-2;j<=2;j++){
        const ux=j*5.5;
        sf.win(ux,.033,2.45,22.94,waist-1.95,2);
      }
      cornice(sf,0,.09,d+.1,waist-6.24,.72);
    }
    const back=f.local(0,.6-d,PI);
    clerestory(back,0,.045,w-.1,waist+.19,y-.49,7);
    for(let i=-3;i<=3;i++)curtain(back,i*6.37,.11,4.65,19.5,waist-1,4,4,'glass');
    returns(cf,w,d,y-.43);
    roof(cf,w+7.61,d+8.41,y,6.73,9.24,8.52,true,.75);
    // Broad ceremonial porch, bracketed lintels and recessed bronze-framed doors.
    const porchY=altar+6.53, porchW=southSide?27.5:25.5;
    b(0,2.88,porchW-1.15,1.45,altar,altar+4.92,shade);
    for(const s of [-1,0,1]){
      const u=s*7.37;
      b(u,3.622,6.33,.28,altar,altar+4.68,ivory);
      entryDoors(f,u,3.78,5.44,altar+.11,altar+4.24,4);
      b(u,3.981,5.88,.41,altar+4.214,altar+4.48,ivory);
      b(u,4.07,5.59,.48,altar+.004,altar+.156,ash);
      b(u,5.07,5.47,1.61,altar+.021,altar+.055,'#555354');
      for(let j=0;j<7;j++)b(u,4.46+j*.201,5.34,.026,altar+.055,altar+.062,'#77746e');
    }
    for(let i=0;i<4;i++){
      const u=(i-1.5)*7.37;
      column(f,u,10.05,altar,porchY-.85,1.14,1.12,true);
      column(f,u,4.76,altar,porchY-.83,1.05,.96,false);
      b(u,7.21,1.27,6.55,porchY-1.06,porchY-.62,ivory);
      if(i<3){
        const x=u+3.685;
        for(const s of sides){
          b(x+s*2.7,7.24,.19,4.56,porchY-1.11,porchY-.93,ivory);
          b(x,7.24+s*2.29,5.57,.19,porchY-1.11,porchY-.93,ivory);
        }
        b(x,7.24,1.01,1.01,porchY-1.22,porchY-.96,'#584838');
        b(x,7.24,.78,.78,porchY-1.253,porchY-1.18,'#e7d8b3');
      }
    }
    b(0,7.26,porchW-1.09,8.38,porchY-.99,porchY-.67,ash);
    b(0,7.26,porchW-.28,9.04,porchY-.79,porchY-.39,ivory);
    roof(f.local(0,7.56),porchW+1.08,9.89,porchY,1.55,porchW-5.06,4.21,false,.63);
    if(southSide){
      for(const [i,t] of ['图','书','馆'].entries()){
        const ux=(i-1)*6.26;
        for(const s of sides){
          b(ux+s*.79,9.33,.078,.107,porchY+1.58,porchY+3.47,metal);
          f.ln([ux+s*.79,porchY+2.94,9.33],[ux+s*.79,porchY+1.59,8.24],.068,.068,metal);
        }
        f.txt(t,ux,porchY+3.06,9.65,3.26,3.13,'#c71d24','Microsoft YaHei');
      }
    }
  }
  pavilion(south,true);
  pavilion(north,false);

  function forecourt() {
    const {b,ln}=south;
    const rise=1.49, tread=.45;
    b(0,7.36,35.65,10.96,-.12,4.445,ivory);
    b(0,7.36,35.71,10.99,4.444,4.493,'paving');
    b(0,11.38,36.03,.22,4.45,4.529,ash);
    const centers=[13.8,20.8,27.8];
    const beds=[21.8,24.4,28.5], widths=[6.1,5.4,5], spans=[18.13,21.08,25.1];
    for(let i=0;i<3;i++){
      const cz=centers[i], base=rise*(2-i), top=base+rise, half=spans[i];
      const z=cz-1.10;
      for(let j=0;j<10;j++){
        const py=top-j*.149;
        b(0,z+(j+.5)*tread,2*half+.07,tread+.005,-.05,py,ivory);
        b(0,z+(j+1)*tread,2*half+.1,.071,py-.059,py+.008,pale);
      }
      b(0,z+5.75,2*half+.06,2.50,-.07,base>0?base+.006:.071,'paving');
      for(const s of sides){
        const edge=beds[i]+widths[i]*.5+.47, other=spans[i]-.07;
        b(s*mid(edge,other),cz,edge-other,7.1,-.11,top+.33,ivory);
        b(s*mid(edge,other),cz,edge-other+.08,7.16,top+.30,top+.60,pale);
        b(s*mid(edge,other),cz,edge-other+.16,7.21,top+.58,top+.70,ivory);
        b(s*beds[i],cz,widths[i]+.23,5.17,top+.67,top+.74,'#746448');
        b(s*beds[i],cz,widths[i],4.93,top+.695,top+.77,'#5d713d');
        b(s*(edge-.23),cz,.52,7.07,.01,top+.97,ivory);
        b(s*(edge-.23),cz,.64,7.18,top+.95,top+1.07,pale);
      }
    }
    for(const s of sides){
      // Secondary approaches at right angles to the three broad main flights.
      const level=4.47;
      b(s*21.35,6.53,7.42,7.27,-.11,level,ivory);
      b(s*25.39,6.48,.93,6.73,-.08,level,'paving');
      for(let i=0;i<30;i++){
        const dx=25.7+(i+.5)*.371;
        b(s*dx,6.58,.372,5.03,-.12,level-i*.149,ivory);
      }
      for(const off of [-2.46,2.46]){
        const v=6.58+off;
        for(let i=0;i<7;i++){
          const dx=25.61+i*1.8625;
          const py=level-i*.735;
          b(s*dx,v,.32,.32,py-.18,py+1.02,ivory);
          b(s*dx,v,.43,.42,py+.96,py+1.14,pale);
        }
        for(const y of [.05,.92])ln([s*25.61,level+y,v],[s*36.785,level-4.41+y,v],.215,.153,ivory);
        for(let j=0;j<22;j++){
          const u=25.825+j*.504, y=level-(u-25.61)*4.41/11.175;
          b(s*u,v,.092,.13,y,y+.92,ivory);
        }
      }
      b(s*17.64,6.36,.41,7.24,level,level+.95,ivory);
      b(s*17.64,6.36,.53,7.39,level+.92,level+1.1,pale);
    }
    const a=north;
    a.b(0,7.82,37.9,11.17,-.13,1.957,ivory);
    for(let j=0;j<13;j++){
      const v=13.39+(j+.5)*.41;
      a.b(0,v,38.08,.416,-.12,1.95-.15*j,ivory);
    }
    for(const s of sides){
      a.b(s*19.78,10.24,1.32,15.92,-.03,1.98,ivory);
      a.b(s*19.78,10.24,1.51,16.02,1.93,2.27,pale);
      a.b(s*19.78,17.74,1.49,1.49,1.94,2.82,ash);
      a.b(s*19.78,17.74,1.63,1.63,2.81,3.03,ivory);
    }
  }
  forecourt();
  function endWall(f,span,isNorth=false) {
    const {b,win}=f, y=isNorth?27.49:27.08;
    b(0,.044,span+.18,.165,.04,6.59,ivory);
    b(0,.153,span+.33,.29,.02,.67,ash);
    cornice(f,0,.112,span+.45,6.38,1.41);
    cornice(f,0,.112,span+.39,7.46,.63);
    b(0,.2,9.24,.74,.05,5.25,ash);
    entryDoors(f,0,.59,7.96,.21,4.29,6);
    b(0,1.24,10.34,2.5,4.94,5.32,ivory);
    b(0,1.24,10.63,2.72,5.22,5.48,pale);
    for(const s of sides){
      b(s*4.52,.62,.68,1.43,.04,4.99,ivory);
      b(s*4.46,.16,.68,.44,7.04,21.29,shade);
      b(s*4.13,.34,.21,.23,7.31,21.29,'#673c32');
      b(s*3.59,.12,.15,.23,7.32,21.4,'#65392e');
      if(isNorth){
        for(let n=0;n<3;n++)win(s*6.79,.035,1.37,7.49+n*4.83,10.63+n*4.83,3);
      }
    }
    curtain(f,0,.137,6.25,6.79,21.26,5,8,sky);
    seal(f,0,.335,19.5,1.2);
    clerestory(f,0,.08,span,21.72,y-.48,isNorth?4:3);
  }
  function regularBays(f,u,v,w,count,top=21.5,quiet=true) {
    const dx=w/count;
    for(let i=0;i<count;i++){
      const x=u+(i-(count-1)*.5)*dx;
      const ww=Math.min(2.07,dx*.52);
      const H=(top-7.02)/3;
      f.b(x,v,ww+.35,.107,7.08,top,ivory);
      for(let j=0;j<3;j++){
        const lo=7.17+H*j, hi=lo+H*.66;
        f.win(x,v+.059,ww,lo,hi,quiet?3:2);
        if(!quiet){
          f.b(x,v+.096,ww+.29,.3,lo-.126,lo+.018,ivory);
          if(j<2)plaque(f,x,v+.103,hi+H*.17,ww+.09,H*.281);
        } else if(j<2){
          f.b(x,v+.085,ww*.65,.132,hi+H*.061,hi+H*.249,'#c7b38e');
        }
      }
    }
  }
  function southWing(s) {
    const f=south,{b}=f;
    const a=24.63, e=86.38, span=e-a, midx=s*mid(a,e), towerx=s*90.65, midZ=-16.59;
    // Ground floor set behind the colonnade, with a continuous projecting upper floor.
    b(midx,-18.31,span-.04,29.78,-.143,6.75,ivory);
    b(midx,-18.37,span+.17,30.0,-.04,.63,ash);
    b(midx,midZ,span,33.18,6.02,21.83,red);
    b(midx,-16.68,span-.044,32.36,21.68,26.8,ivory);
    b(s*81.04,-1.43,10.78,3.12,-.1,6.58,ivory);
    b(s*81.04,-1.43,10.88,3.3,.04,.62,ash);
    const inner=25.17, outer=75.935, apron=outer-inner, cx=s*mid(inner,outer);
    // Recessed gallery, including a full-width stepped sill and six column bays.
    for(let j=0;j<4;j++)b(cx,-1.17+j*.187,apron+.28,4.69+j*.374,.003,.195*(4-j),'paving');
    for(let i=0;i<6;i++){
      const x=s*(inner+(i+.5)*apron/6);
      b(x,-1.13,.77,.77,5.864,6.029,'#6a5a47');
      b(x,-1.13,.58,.58,5.82,5.901,'#e1cfaa');
      if(i===2 || i===5)entryDoors(f,x,-3.35,5.95,.78,4.72,4);
      else {
        b(x,-3.25,6.1,.33,1.36,4.61,'#937f66');
        curtain(f,x,-3.033,5.62,1.49,4.46,4,2,'glass');
        b(x,-2.841,5.96,.73,1.19,1.51,ivory);
      }
    }
    for(let i=0;i<=6;i++){
      const x=s*(inner+apron*i/6);
      column(f,x,1.03,.02,6.01,1.425,1.341,true);
      b(x,-.71,1.51,5.41,5.71,6.31,ivory);
    }
    b(cx,-.2,apron+1.78,4.84,5.98,6.39,ivory);
    b(cx,1.17,apron+2.01,2.26,6.38,6.57,pale);
    b(cx,1.87,apron+1.84,.77,6.59,7.42,ivory);
    b(cx,2.219,apron+1.71,.19,7.21,7.39,ash);
    b(cx,2.12,apron+1.89,.71,7.42,7.61,pale);
    for(let i=0;i<=24;i++){
      const u=s*(inner+i*apron/24);
      b(u,2.24,.297,.5,6.56,7.79,ivory);
      b(u,2.21,.41,.58,7.78,7.89,pale);
      if(i<24)b(u+s*apron/48,2.266,apron/24-.45,.079,6.76,7.17,'#b3a081');
    }
    regularBays(f,cx,.056,apron,12,21.7,false);
    const wallX=s*81.08;
    cornice(f,wallX,.1,10.75,6.47,1.08);
    cornice(f,wallX,.08,10.67,7.46,.56);
    curtain(f,wallX,.14,5.2,1.26,4.78,4,2,sky);
    b(wallX,.298,5.65,.55,1.01,1.27,ivory);
    curtain(f,wallX,.087,5.35,15.9,21.02,5,5,sky);
    seal(f,wallX,.345,18.48,1.595);
    clerestory(f,midx,-.424,span+.16,21.72,26.62,7);
    b(midx,.09,span+.14,.42,21.36,21.92,ivory);
    b(midx,.175,span+.27,.49,21.79,22.03,pale);
    b(midx,-16.54,span+.54,33.68,26.19,26.655,ash);
    b(midx,-16.54,span+.89,34.19,26.54,26.78,pale);
    // Narrow end tower with paired recessed balconies and an engraved glazing panel.
    b(towerx,midZ,10.48,26.9,-.15,26.71,red);
    b(towerx,midZ,10.63,27.05,-.09,6.72,ivory);
    b(towerx,midZ,10.72,27.25,-.02,.66,ash);
    b(towerx,midZ,10.85,27.27,21.55,26.61,ivory);
    for(const side of [0,1]){
      const g=side?f.local(towerx,-30.04,PI):f.local(towerx,-3.14);
      const sh=side?-s:s;
      const cx=-sh*2.89;
      g.b(cx,.057,2.48,.14,6.65,21.43,shade);
      curtain(g,cx,.141,1.91,7,21.36,2,7,'glass');
      for(const base of [10.14,15.65]){
        g.b(cx,1.07,4.19,2.28,base,base+.24,ash);
        g.b(cx,1.07,4.38,2.4,base+.19,base+.34,pale);
        g.b(cx,2.039,3.9,.307,base+.32,base+1.87,ivory);
        for(const k of sides)g.b(cx+k*1.79,1.13,.37,2.16,base+.26,base+1.81,ivory);
        g.b(cx,1.12,4.21,2.34,base+1.77,base+1.97,pale);
        plaque(g,cx,2.22,base+1.04,3.23,1.1);
      }
      g.win(cx,.128,2.15,2.08,4.49,2);
      seal(g,cx,.317,3.29,.83);
      cornice(g,0,.13,10.72,6.42,1.22);
      cornice(g,0,.09,10.61,7.45,.64);
      clerestory(g,0,.196,10.52,21.76,26.64,2,true);
    }
    endWall(f.local(s*95.89,midZ,s*Q),26.9);
    const rear=f.local(0,-33.2,PI);
    regularBays(rear,-midx,.03,span-.39,13,21.36);
    cornice(rear,-midx,.06,span,6.6);
    for(let i=0;i<7;i++){
      const x=-midx+(i-3)*span/7;
      if(i===2)entryDoors(rear,x,.052,5.44,.2,4.58,4);
      else rear.win(x,.028,5.35,1.62,4.87,1);
    }
    clerestory(rear,-midx,-.306,span,21.7,26.56,7);
    rear.b(-midx,.05,span,.4,21.49,21.97,ivory);
    roof(f.local(midx,-16.55),span+4.62,37.41,27.11,4.93,50.71,10.22,false,.85);
    roof(f.local(s*87.2,midZ),19.85,31.72,27.14,4.33,6.21,6.04,false,1.16);
  }
  for(const s of sides)southWing(s);
  function arch(f,u,v,w,lo,spring,rise,thick,lower=false) {
    const {b,p,ln}=f;
    const r=w*.5, N=16, mat=lower?'glassDark':sky;
    if(lower)entryDoors(f,u,v,w,lo,spring,4);
    else curtain(f,u,v,w,lo,spring,4,7,mat,true);
    for(const s of sides){
      b(u+s*(r+thick*.5),v+.12,thick,.66,lo-.12,spring,ivory);
      b(u+s*(r+thick*.5),v+.12,thick+.26,.74,spring-.23,spring+.075,pale);
      b(u+s*(r+.09),v+.439,.134,.135,lo,spring,'#a89272');
    }
    const a=(i,ofs,vv)=>[u+(r+ofs)*Math.cos(PI*i/N),spring+(rise+ofs)*Math.sin(PI*i/N),v+vv];
    for(let i=0;i<N;i++){
      const A=a(i,0,.112),B=a(i+1,0,.112),C=a(i,thick,.451),D=a(i+1,thick,.451);
      G.tri(p(u,spring-.052,v+.109),p(...A),p(...B),mat);
      face(p(...a(i,0,.451)),p(...C),p(...D),p(...a(i+1,0,.451)),ivory);
      face(p(...A),p(...a(i,0,.451)),p(...a(i+1,0,.451)),p(...B),ash);
      face(p(...C),p(...a(i,thick,-.26)),p(...a(i+1,thick,-.26)),p(...D),ash);
      ln(a(i,0,.158),a(i+1,0,.158),.11,.12,metal);
      ln(a(i,thick,.49),a(i+1,thick,.49),.177,.158,pale);
    }
    for(const k of [-.5,0,.5]){
      const x=u+r*k;
      b(x,v+.179,.07,.111,spring-.025,spring+rise*Math.sqrt(1-k*k),metal);
    }
    b(u,v+.172,w,.132,spring-.036,spring+.063,metal);
    b(u,v+.52,.42,.24,spring+rise+.12,spring+rise+thick+.21,pale);
    if(!lower){
      const half=r*Math.sqrt(1-.42*.42);
      b(u,v+.157,2*half,.09,spring+rise*.42-.04,spring+rise*.42+.041,metal);
      b(u,v+.235,w+2*thick+.27,.83,lo-.37,lo+.09,ivory);
    }
  }
  function northWing(s) {
    const f=north,{b}=f;
    const h=27.35,ta=23.55,tb=58.96,c=s*mid(ta,tb),L=tb-ta,z=-21.67;
    const bodyWidth=29.25,bodyDepth=35.48,bodyX=s*(87.48-bodyWidth*.5),bodyZ=-21.36;
    b(c,z,L,26.06,-.14,h-.51,red);
    b(c,z,L+.12,26.36,.015,6.42,ivory);
    b(c,z,L+.34,26.55,.018,.55,ash);
    b(c,z,L+.12,26.27,25.9,h-.4,ivory);
    b(bodyX,bodyZ,bodyWidth,bodyDepth,-.11,h-.23,red);
    b(bodyX,bodyZ,bodyWidth+.15,bodyDepth+.15,-.02,6.57,ivory);
    b(bodyX,bodyZ,bodyWidth+.31,bodyDepth+.34,.03,.69,ash);
    b(bodyX,bodyZ,bodyWidth+.07,bodyDepth+.08,21.64,h-.32,ivory);
    const bend=3.16, projecting=24.62, cz=bodyZ+bodyDepth*.5+bend/2-.05;
    b(bodyX,cz,projecting,bend+.1,-.114,h-.25,red);
    b(bodyX,cz,projecting+.15,bend+.25,-.04,6.53,ivory);
    b(bodyX,cz,projecting+.24,bend+.34,.046,.68,ash);
    b(bodyX,cz,projecting+.08,bend+.18,21.64,h-.29,ivory);
    for(const t of sides){
      const ret=f.local(bodyX+t*projecting/2,cz,t*Q);
      cornice(ret,0,.12,bend+.35,6.33,1.05);
      cornice(ret,0,.1,bend+.3,7.36,.68);
      cornice(ret,0,.11,bend+.39,21.63,1.14);
    }
    for(let j=0;j<2;j++){
      const elev=f.local(c,z+(j?-13.03:13.03),j*PI);
      const n=3;
      for(let i=-1;i<=1;i++){
        const u=L*i/n;
        arch(elev,u,.169,5.67,10.22,21.44,3.01,1.08);
        elev.b(u,.219,8.16,.65,9.43,9.96,ivory);
        if(i===0)arch(elev,u,.27,5.12,.24,3.44,1.24,.42,true);
        else elev.win(u,.194,4.37,1.35,4.59,1);
        elev.b(u,.181,2.38,.235,6.84,9.18,ivory);
        elev.b(u,.321,2.15,.095,6.98,9.06,'#645040');
        if(!j)seal(elev,u,.386,8.036,.79);
        else plaque(elev,u,.402,8.037,1.38,1.42,true);
        for(const t of sides)elev.b(u+t*2.35,.248,.466,.317,6.84,9.18,ivory);
      }
      cornice(elev,0,.155,L,6.29,1.19);
      cornice(elev,0,.084,L,25.93,.89);
      const ew=j?bodyWidth:projecting;
      const end=f.local(bodyX,bodyZ+(j?-1:1)*bodyDepth/2+(j?0:bend),j*PI);
      end.b(0,.1,ew,.28,.05,.69,ash);
      cornice(end,0,.14,ew+.35,6.33,1.05);
      cornice(end,0,.08,ew+.26,7.36,.68);
      const dir=j?-s:s;
      clerestory(end,dir*4.77,.126,ew-9.51,21.63,h-.57,3);
      const k=-dir*(ew/2-4.77);
      end.b(k,.115,9.43,.30,6.77,25.93,red);
      arch(end,k,.215,5.26,10.21,21.37,3.08,.97);
      end.b(k,.229,9.01,.57,9.64,10.14,ivory);
      arch(end,k,.288,5.09,.05,3.4,1.37,.39,true);
      end.b(k,.31,2.19,.25,6.94,9.31,ivory);
      end.b(k,.452,1.99,.1,7.06,9.14,'#613c31');
      seal(end,k,.53,8.11,.803);
      for(const q of sides)end.b(k+q*2.41,.331,.73,.32,6.93,9.31,ivory);
      if(!j){
        regularBays(end,dir*4.62,.025,14.18,4,21.48);
        for(const a of [-1,1])end.win(dir*(4.78+a*3.43),.088,5.23,1.38,4.49,1);
      }else{
        end.b(dir*5.13,.124,16.75,.28,7.21,21.41,red);
        end.win(dir*4.94,.235,5.14,1.63,4.52,1);
      }
    }
    endWall(f.local(s*87.48,bodyZ,s*Q),bodyDepth,true);
    returns(f.local(c,z),L,26.06,h-.46);
    returns(f.local(bodyX,bodyZ),bodyWidth,bodyDepth,h-.37);
    roof(f.local(c,z),L+4.5,30.77,h,4.68,27.7,7.05,false,1.1);
    roof(f.local(bodyX,bodyZ),bodyWidth+4.88,bodyDepth+5.23,h+.22,5.03,5.5,6.4,false,1.12);
    roof(f.local(bodyX,bodyZ+11.04),projecting+4.71,24.46,h+.35,4.37,3.1,2.4,false,1.22);
  }
  for(const s of sides)northWing(s);
  function atrium() {
    const f=south.local(1.31,-55.72);
    const {b,p,ln}=f;
    const w=52.64,d=47.83,a=w*.5,z=d*.5;
    b(0,0,w,d,-.15,17.1,ash);
    b(0,0,w+.12,d,.015,1.29,ivory);
    b(0,0,w+.52,d,.02,.56,ash);
    b(0,0,w+1.3,d,16.97,17.72,ivory);
    b(0,0,w+1.56,d,17.64,17.91,'roof');
    for(const s of sides){
      const e=f.local(s*a,0,s*Q), {b}=e;
      for(let i=0;i<6;i++){
        const u=(i-2.5)*7.84;
        curtain(e,u,.147,7.02,1.02,16.7,5,7,'glass',true);
        b(u-3.85,.238,.76,1.17,.15,16.94,ivory);
        b(u-3.85,.51,.21,.97,2.1,16.65,pale);
        if(i===2||i===3)entryDoors(e,u,.413,6.8,.29,4.35,4);
      }
      b(0,.5,d,1,5.3,5.64,ivory);
      b(0,.5,d,1,10.71,11.07,ivory);
      b(0,1.59,17.39,3.72,4.84,5.2,ivory);
      b(0,1.59,17.58,3.83,5.2,5.29,ash);
      for(const q of [-1,0,1])b(q*7.61,2.953,.36,.39,.02,4.91,metal);
      for(let j=0;j<4;j++)b(0,1.37+j*.185,17.75,2.31+j*.374,.025,.31-j*.07,'paving');
      // screened rooftop plant areas at each edge of the glazed link
      for(const k of [-1,1]){
        const v=k*12.98;
        f.b(s*21.55,v,4.92,12.11,17.87,18.79,ash);
        f.b(s*21.55,v,4.6,11.78,18.74,18.92,'roof');
        for(let i=-1;i<=1;i++){
          f.b(s*21.55,v+3.46*i,2.51,2.62,18.91,19.74,'silver');
          const pt=p(s*21.55,19.73,v+3.46*i);
          post(pt,[pt[0],pt[1]+.125,pt[2]],.869,metal,12);
        }
      }
    }
    // A pitched glazed lantern closes the central circulation hall.
    b(0,0,23.38,d,17.87,19.04,ash);
    b(0,0,23.74,d,18.99,19.24,'roof');
    for(const s of sides){
      b(s*11.57,0,.29,d,19.12,19.81,ivory);
      b(s*6.89,0,.22,d,19.04,19.88,metal);
      for(const k of [-1,0,1]){
        b(s*15.49,k*13.4,6.52,10.64,17.94,18.43,ash);
        b(s*15.49,k*13.4,6.3,10.42,18.41,18.48,'roof');
        b(s*15.49,k*13.4,.15,10.38,18.48,18.62,ivory);
      }
    }
    const rib=(i)=>[6.86*Math.sin(i/6*PI/2),19.81+1.64*Math.cos(i/6*PI/2)];
    for(let i=-6;i<6;i++){
      const [x0,y0]=rib(i),[x1,y1]=rib(i+1);
      face(p(x0,y0,z),p(x1,y1,z),p(x1,y1,-z),p(x0,y0,-z),i%3?'glass':'glassDark');
      b(x0,0,.152,d,y0-.03,y0+.125,metal);
      for(let k=-8;k<=8;k++)ln([x0,y0+.072,k*z/8],[x1,y1+.072,k*z/8],.121,.132,'silver');
    }
    for(const s of sides)b(s*6.94,0,.31,d,19.23,19.83,metal);
  }
  atrium();
}

function buildSports(G) {
  const {box,beam,post,face,tri,sign,windowBay,THREE,scene,assets}=G;
  const {sin,cos,hypot,PI}=Math, TAU=2*PI;
  const P=(x,y,z)=>[x,y,z], plus=(v,dx,dy,dz)=>[v[0]+dx,v[1]+dy,v[2]+dz];
  const lerp=(a,b,t)=>a.map((v,k)=>v*(1-t)+b[k]*t);
  const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  const loader=new THREE.TextureLoader(), surfaces=new Map();
  function surface(key,a,b,c,d,repeatX=1,repeatY=1,u=0,v=0) {
    if(!surfaces.has(key))surfaces.set(key,{xyz:[],uv:[],indices:[]});
    const {xyz,uv,indices}=surfaces.get(key),i=xyz.length/3;
    xyz.push(...a,...b,...c,...d);uv.push(u,v,u+repeatX,v,u+repeatX,v+repeatY,u,v+repeatY);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function finish() {
    for(const [key,{xyz,uv,indices}] of surfaces) {
      const o=new THREE.BufferGeometry();
      o.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      o.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      if(key===screen){
        const shade=new Float32Array(xyz.length);
        for(let i=0;i<xyz.length;i+=3){
          const h=xyz[i+1],a=Math.atan2(xyz[i]-539.15,xyz[i+2]+394.35);
          const base=.858+Math.min(1,(h-10)*.112)*.1+.024*Math.cos(9*a)+.019*Math.cos(25*a);
          const c=base*(h<10.35?.70:1);
          shade[i]=c;shade[i+1]=c;shade[i+2]=c*.999;
        }
        o.setAttribute('color',new THREE.BufferAttribute(shade,3));
      }
      o.setIndex(indices);o.computeVertexNormals();o.computeBoundingSphere();
      const mesh=new THREE.Mesh(o,key);
      mesh.name='Sports · '+key.name;
      mesh.castShadow=key.name==='Anodized screen';mesh.receiveShadow=true;
      scene.add(mesh);
    }
    surfaces.clear();
  }
  function tinyMap(n,fn) {
    const data=new Uint8Array(4*n*n);
    for(let i=0;i<n;++i)for(let j=0;j<n;++j)data.set(fn((i+.5)/n,(j+.5)/n),4*(j*n+i));
    const map=new THREE.DataTexture(data,n,n);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.generateMipmaps=true;map.anisotropy=4;map.magFilter=THREE.LinearFilter;
    map.minFilter=THREE.LinearMipmapLinearFilter;map.colorSpace=THREE.SRGBColorSpace;map.needsUpdate=true;
    return map;
  }
  const screenMap=tinyMap(128,(u,v)=>{
    const a=8*u, b=8*v, dx=a%1-.5, dy=b%1-.5;
    const c=u<.012||u>.988||v<.008||v>.992?173:233;
    return [c+2,c+1,c-3,dx*dx+dy*dy<.056?0:255];
  });
  const screen=new THREE.MeshPhongMaterial({specular:0x62615e,shininess:27,vertexColors:true,name:'Anodized screen',map:screenMap,side:THREE.DoubleSide,alphaTest:.47});
  const wireMap=tinyMap(32,(u,v)=>{
    const du=Math.abs(u-.5),dv=Math.abs(v-.5);
    return [255,255,255,du<.035||dv<.035?255:0];
  });
  function netMaterial(name,color,opacity) {
    return new THREE.MeshLambertMaterial({name,color,map:wireMap,side:THREE.DoubleSide,transparent:true,opacity,depthWrite:false,forceSinglePass:true});
  }
  const wire=netMaterial('Perimeter net',0x355a53,.76),cord=netMaterial('Goal net',0xe8e8d9,.74),black=netMaterial('Court net',0x2d4344,.88);
  function web(material,a,b,c,d,size=.09){surface(material,a,b,c,d,dist(a,b)/size,dist(b,c)/size);}
  const paint=new Map();
  function gameSurface(name,x,z,w,d,y=.11) {
    if(!paint.has(name)){
      const map=loader.load(assets[name+'.webp']);
      map.anisotropy=8;map.colorSpace=THREE.SRGBColorSpace;
      paint.set(name,new THREE.MeshLambertMaterial({name,map,polygonOffset:true,polygonOffsetFactor:-.15,polygonOffsetUnits:-2}));
    }
    surface(paint.get(name),P(x-w/2,y,z+d/2),P(x+w/2,y,z+d/2),P(x+w/2,y,z-d/2),P(x-w/2,y,z-d/2));
  }
  function apron(x,z,w,d,y=.11,m='granite') {
    for(const k of [-1,1]){
      box(x+k*(w/2+.065),y/2,z,.135,y,d+.24,m);
      box(x,y/2,z+k*(d/2+.065),w,y,.135,m);
    }
  }
  // Arena. The built steel compression ring spans 91.5 x 105 m.
  const X=539.15,Z=-394.35;
  const orb=(a,rx,rz,y)=>P(X+rx*sin(a),y,Z+rz*cos(a));
  const ring=(rx,rz,y)=>a=>orb(a,rx,rz,y);
  const rib=(f,g,mat,n=128,start=0,end=TAU)=>{
    for(let i=0;i<n;++i){
      const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
      face(f(a),f(b),g(b),g(a),mat);
    }
  };
  const wall=(rx,rz,y1,y2,mat,n=128)=>rib(ring(rx,rz,y1),ring(rx,rz,y2),mat,n);
  const rim=(rx,rz,innerX,innerZ,y,mat,n=128)=>rib(ring(rx,rz,y),ring(innerX,innerZ,y),mat,n);
  function fascia(rx,rz,y,h,w,mat,n=128) {
    wall(rx,rz,y-h,y,mat,n);
    rim(rx,rz,rx-w,rz-w,y,mat,n);
    rim(rx-w,rz-w,rx,rz,y-h,mat,n);
  }
  // Outdoor promenade, base storey and glazed side halls.
  const stepsY=5.28, glassTop=10.26, gray='#c7c7c2', fine='#949a9b';
  rim(53.74,65.82,50.21,62.12,.096,'paving');
  rim(54.02,66.1,53.74,65.82,.096,'granite');
  for(let i=0;i<16;++i) {
    const a=TAU*(i+.125)/16;
    face(orb(a,50.7,62.7,.123),orb(a+.0015,50.7,62.7,.123),orb(a+.0015,53.72,65.82,.123),orb(a,53.72,65.82,.123),'#8f9189');
  }
  wall(50.4,62.4,-.17,4.91,'white');
  fascia(50.51,62.51,.39,.39,.24,'granite');
  for(let i=0;i<128;++i) {
    const a=i*TAU/128,b=(i+1)*TAU/128;
    const jj=(i+32)%64-32,glazed=Math.abs(jj)>14&&Math.abs(jj+0.5)<28;
    if(glazed||Math.abs(jj+.5)<7.5) {
      const side=(t,y,r=0)=>orb(t,50.45+r,62.45+r,y);
      face(side(a,.26),side(b,.26),side(b,3.98),side(a,3.98),i%9===1?'glass':'glassDark');
      for(const f of [a,(a+b)/2])beam(side(f,.23,.055),side(f,4.07,.055),.079,.088,'silver');
      beam(side(a,3.15,.048),side(b,3.15,.048),.115,.08,'silver');
      beam(side(a,4.02,.08),side(b,4.02,.08),.19,.13,'stone');
    } else if(i%2===0) {
      beam(orb(a,50.41,62.41,.4),orb(a,50.41,62.41,4.82),.034,.035,'#b3b0a7');
    }
  }
  fascia(50.7,62.7,stepsY,.50,1.05,'white');
  rim(50.5,62.5,43.4,55.6,stepsY+.014,'paving');
  // Stone balustrade interrupted by the two stair flights.
  for(const a of [0,PI]){
    const b=a+.384,c=a+PI-.384;
    rib(ring(50.58,62.58,5.2),ring(50.58,62.58,6.03),'white',50,b,c);
    rib(ring(50.58,62.58,6.03),ring(50.18,62.18,6.03),'stone',50,b,c);
    rib(ring(50.18,62.18,6.03),ring(50.18,62.18,5.28),'stone',50,b,c);
    rib(ring(50.27,62.27,6.14),ring(50.27,62.27,6.21),'silver',50,b,c);
  }
  wall(43.6,55.9,5.0,10.38,'glass');
  for(let i=0;i<160;++i) {
    const a=i*TAU/160,b=(i+1)*TAU/160;
    const v=(t,h,r=.04)=>orb(t,43.62+r,55.92+r,h);
    const j=(i+40)%80-40,door=Math.abs(j+.5)<4.5;
    if(door||i%11===5||i%13===1)
      face(v(a,5.31),v(b,5.31),v(b,door?8.25:10.1),v(a,door?8.25:10.1),door?'glassDark':'glassLight');
    beam(v(a,5.28,.071),v(a,10.26,.071),.079,.09,'silver');
    beam(v(a,8.29,.062),v(b,8.29,.062),.09,.092,'silver');
    if(door) {
      beam(v((a+b)/2,5.28,.071),v((a+b)/2,8.30,.071),.08,.09,'silver');
      for(const delta of [.435,.565]) beam(v(a+(b-a)*delta,6.34,.12),v(a+(b-a)*delta,7.06,.12),.05,.052,'silver');
    }
  }
  fascia(43.84,56.14,5.47,.19,.4,'silver');
  fascia(44.14,56.5,10.38,.29,.86,'metal');
  // Internal red cladding, column and ring-beam system behind the outer sunshade.
  const red='#812d36',deep='#5f2330',steel='#9a9791';
  wall(43.24,54.95,10.17,25.15,red);
  rim(43.31,55.01,40,47,10.20,deep);
  for(const h of [11.1,15.1,19.1,23.1,25.18])fascia(43.35,55.05,h,.089,.29,deep);
  for(let i=0;i<128;++i) {
    const a=i*TAU/128;
    beam(orb(a,43.26,54.97,10.22),orb(a,43.26,54.97,25.16),.132,.132,i%4===0?'#802634':'#9e454a');
  }
  // Parabolic warm-white metal roof with nine tapered strip skylights and standing seams.
  const ar=45.75,br=52.5,H=32.76,sag=7.64;
  const roofY=(x,z)=>H-sag*((x/ar)**2+(z/br)**2);
  const point=(x,z,h=0)=>P(X+x,roofY(x,z)+h,Z+z);
  const roof=(a,r)=>point(ar*r*sin(a),br*r*cos(a));
  const sheetMat='#e2e0d9';
  for(let j=1;j<=16;++j){
    const r=j/16,t=(j-1)/16;
    for(let i=0;i<96;++i) {
      const a=i*TAU/96,b=(i+1)*TAU/96;
      if(j===1)tri(roof(a,r),roof(b,r),P(X,H,Z),sheetMat);
      else face(roof(a,r),roof(b,r),roof(b,t),roof(a,t),sheetMat);
    }
  }
  wall(ar,br,24.5,H-sag,sheetMat,96);
  rib(ring(ar,br,24.5),ring(43.05,54.75,24.5),steel,96);
  for(let i=-21;i<=21;++i){
    const x=i*2.00,L=br*Math.sqrt(1-(x/ar)**2);
    for(let j=0;j<20;++j) {
      const z=2*L*(j/20-.5),zz=2*L*((j+1)/20-.5);
      face(point(x,z,.025),point(x,zz,.025),point(x+.071,zz,.025),point(x+.071,z,.025),'#cbc9c4');
    }
  }
  for(let i=-4;i<=4;++i){
    const z=i*7.52,len=25.3*Math.sqrt(1-(z/40.5)**2);
    const skylight=(t,m,h=0)=>{
      const x=t*len,w=1-t*t;
      return point(x,z+m*(w*1.41+.1),.115+h+(m===0?.52*w:.08*w));
    };
    for(let j=0;j<16;++j){
      const a=j/8-1,b=(j+1)/8-1;
      face(skylight(a,1),skylight(b,1),skylight(b,0),skylight(a,0),'#a2b3b3');
      face(skylight(a,0),skylight(b,0),skylight(b,-1),skylight(a,-1),'#d0d5ce');
      for(const side of [1,-1]){
        face(skylight(a,side,-.22),skylight(b,side,-.22),skylight(b,side),skylight(a,side),'#afb0aa');
        beam(skylight(a,side),skylight(b,side),.103,.092,'silver');
      }
      if(j%2===0)beam(skylight(a,-1,.018),skylight(a,1,.018),.079,.052,'white');
    }
  }
  // The perimeter of the upper screen is rotated against the lower ellipse.
  function skin(a,t,s=0) {
    const A=a+.021*t;
    const rx=47.83+t*1.97+s,rz=59.37+t*1.81+s;
    return P(X+rx*sin(A)+t*.24*cos(A),10.57+18.47*t+.35*t*cos(2*a),Z+rz*cos(A)+t*6.28*sin(A));
  }
  const inner=(a,t)=>orb(a,43.46+t*1.25,55.36-t*2.31,10.24+t*15.42);
  const crown=a=>orb(a,33.73,42.86,29.03+.29*cos(a*2));
  for(let j=0;j<32;++j) {
    const a=j/32*TAU,b=(j+1)/32*TAU;
    for(const t of [0,.5,1]){
      const f=skin(a,t,-.63),g=inner(a,t);
      beam(f,g,.25,.30,'silver');
      if(t<1)beam(f,inner(a,t+.5),.17,.17,deep);
    }
    beam(skin(a,0,-.7),skin(a,1,-.7),.20,.22,'#a13e43');
    beam(skin(a,1,-.63),crown(a),.22,.16,'silver');
    beam(crown(a),crown(b),.21,.20,'silver');
    beam(inner(a,1),inner(b,1),.21,.21,'silver');
  }
  for(const t of [.032,.23,.485,.744,.967])rib(a=>skin(a,t,-.47),a=>skin(a,t+.009,-.47),t<.75?deep:'silver');
  const panel=(a,b,c,d,w,h)=>{
    surface(screen,a,b,c,d,Math.max(1,Math.round(w/.44)),Math.max(1,Math.round(h/.44)));
  };
  function blade(start,end,from,to,lower,upper) {
    const A=skin(start,from),B=skin(end,from),C=skin(end,to),D=skin(start,to);
    const w=dist(A,B);
    panel(A,B,C,D,w,dist(B,C));
    for(const [q,a,b] of [[start,A,D],[end,B,C]])face(a,b,skin(q,to,-.19),skin(q,from,-.19),gray);
    if(lower) {
      const a=inner(start,0),b=inner(end,0);
      panel(a,b,B,A,w,dist(B,b));
      face(a,A,skin(start,0,-.19),plus(a,0,-.17,0),fine);
    }
    if(upper) {
      const a=crown(start),b=crown(end);
      panel(D,C,b,a,w,dist(C,b));
      face(a,D,plus(D,0,-.17,0),plus(a,0,-.17,0),fine);
      face(b,C,plus(C,0,-.17,0),plus(b,0,-.17,0),fine);
    }
  }
  for(let i=0;i<128;++i) {
    const t=TAU/128,a=t*i;
    blade(a-.261*t,a+.261*t,0,1,true,true);
    const lo=a+.431*t,hi=a+.569*t;
    blade(lo,hi,0,.112,true,false);
    blade(lo,hi,.255+.087*cos(a*2-.55),1,false,true);
  }
  // Twin monumental stairs, landings, bridge abutments and stainless handrails.
  for(const dir of [-1,1]){
    const q=(x,y,z)=>P(X+x,y,Z+dir*z);
    const flight=[17,16], tread=.376,rise=(stepsY-.11)/33;
    const width=36.8,bw=width/2;
    let run=0,total=0;
    for(let k=0;k<2;++k) {
      const top=5.28-rise*total;
      const n=flight[k],start=66.2+run;
      for(let j=0;j<n;++j) {
        const h=top-rise*j,z=start+(j+.5)*tread;
        box(X,h/2,Z+dir*z,width,h,tread+.004,'stone');
        box(X,h-.015,Z+dir*(z+tread/2),width,.031,.042,'#d7d9d4');
      }
      for(const x of [-6.15,6.15]){
        for(const y of [.48,1.04])beam(q(x,top+y,start),q(x,top+y-n*rise,start+n*tread),.062,.065,'silver');
        for(let j=0;j<=n;j+=2){
          const z=start+tread*j,h=top-rise*j;
          beam(q(x,h-.07,z),q(x,h+1.06,z),.054,.058,'silver');
        }
      }
      for(const side of [-1,1]) {
        const px=side*(bw+.475),z=endRun=>start+endRun*n*tread;
        const L=q(px,top+.73,z(0)),K=q(px,top+.73-n*rise,z(1));
        for(const signSide of [-1,1]){
          const a=plus(L,.47*signSide,0,0),b=plus(K,.47*signSide,0,0);
          face(a,b,[b[0],0,b[2]],[a[0],0,a[2]],'white');
        }
        beam(L,K,.966,.16,'white');
      }
      run+=n*tread;total+=n;
      if(k===0) {
        const y=top-n*rise,z=start+n*tread;
        box(X,y/2,Z+dir*(z+.98),width,y,1.96,'paving');
        for(const signSide of [-1,1]){
          box(X+(bw+.475)*signSide,(y+.75)/2,Z+dir*(z+.98),.946,y+.75,1.96,'white');
          for(const h of [.48,1.04])beam(q(6.15*signSide,y+h,z),q(6.15*signSide,y+h,z+1.96),.061,.065,'silver');
        }
        run+=1.96;
      }
    }
    box(X,4.7,Z+dir*62.1,width,1.165,8.2,'white');
    box(X,2.4,Z+dir*65.87,width,4.8,.66,'concrete');
    for(const side of [-1,1]){
      box(X+side*(bw+.475),5.18,Z+dir*61.9,.95,1.66,8.75,'white');
      box(X+side*(bw+.475),.47,Z+dir*80.54,.95,.94,.18,'white');
      beam(q(side*(bw+.475),5.98,57.7),q(side*(bw+.475),5.98,66.4),.972,.12,'white');
      for(const x of [3.8,11.5])box(X+x*side,2.24,Z+dir*64.6,.6,4.48,.76,'stone');
    }
    const a=dir>0?0:PI;
    sign('体育馆',X,8.98,Z+dir*56.1,5.6,1.28,a,'#e1e6e2','#37658d','Microsoft YaHei');
    if(dir<0) {
      // Northern flag terrace.
      box(X,.175,Z-92.44,13.55,.35,3.54,'granite');
      box(X,.58,Z-92.44,12.68,.46,2.77,'stone');
      box(X,.972,Z-92.44,11.75,.34,1.87,'granite');
      for(const offset of [-3.65,0,3.65]){
        const hh=offset===0?15.6:14.66;
        post(P(X+offset,1.145,Z-92.44),P(X+offset,hh,Z-92.44),.10,'silver',8,.043);
        post(P(X+offset,hh,Z-92.44),P(X+offset,hh+.14,Z-92.44),.115,'brass',8,.09);
        box(X+offset,1.3,Z-92.44,.39,.39,.39,'silver');
      }
      continue;
    }
    box(X,.24,Z+dir*92.3,15.4,.48,1.85,'granite');
    box(X,1.83,Z+dir*92.3,14.7,2.88,.75,'cream');
    sign('没有全民健康　就没有全面小康',X,2.41,Z+dir*92.69,12.9,.77,a,'#783523');
    sign('The all-round moderately prosperous society',X,1.68,Z+dir*92.69,10.8,.39,a,'#60483c','transparent','Georgia');
    sign('could not be achieved without people’s all-round health',X,1.17,Z+dir*92.69,12.6,.38,a,'#60483c','transparent','Georgia');
  }
  // Playing fields. The linework and alternating mowing runs are baked into the local maps.
  const darkSteel='#394c49',greenSteel='#3b6253',lightSteel='#c8ccca',safety='#a65337';
  function fence(x1,z1,x2,z2,h=3.35,posts=4.2) {
    const n=Math.max(1,Math.ceil(hypot(x1-x2,z1-z2)/posts));
    const a=P(x1,.14,z1),b=P(x2,.14,z2),c=P(x2,h,z2),d=P(x1,h,z1);
    beam(d,c,.057,.061,greenSteel);beam(a,b,.055,.14,greenSteel);
    if(h>3)beam(lerp(a,d,.42),lerp(b,c,.42),.037,.041,greenSteel);
    web(wire,a,b,c,d,.095);
    for(let i=0;i<=n;++i){
      const p=lerp(a,b,i/n);
      box(p[0],h*.5,p[2],.085,h+.16,.085,greenSteel);
      if(i%2===0)box(p[0],.17,p[2],.24,.34,.24,'concrete');
    }
    for(const t of [0,1]) {
      const o=t===0?.8:-.8;
      if(n>=2)beam(lerp(a,b,t+o/n),lerp(d,c,t),.04,.04,greenSteel);
    }
  }
  function flood(x,z,y,yaw,small=false) {
    const w=small?1.18:2.94,mat='silver';
    const p=(a,b,c)=>P(x+a*cos(yaw)+c*sin(yaw),b,z+c*cos(yaw)-a*sin(yaw));
    box(x,.24,z,.77,.48,.77,'concrete');
    post(p(0,.29,0),p(0,y+.1,0),small?.108:.195,mat,8,small?.065:.105);
    box(x,y,z,w,.135,.14,mat,yaw);
    beam(p(-w*.45,y,.05),p(0,y-1.05,.05),.06,.08,mat);
    beam(p(w*.45,y,.05),p(0,y-1.05,.05),.06,.08,mat);
    const cols=small?2:5,rows=small?1:3;
    for(let j=0;j<rows;++j){
      const h=y+j*.48;
      if(j>0)box(x,h,z,w,.089,.092,mat,yaw);
      for(let i=0;i<cols;++i) {
        const xx=(i-(cols-1)/2)*.55;
        box(...p(xx,h,.2),.49,.38,.28,'metal',yaw);
        face(p(xx-.215,h-.172,.37),p(xx+.215,h-.172,.37),p(xx+.215,h+.172,.498),p(xx-.215,h+.172,.498),'white');
      }
    }
    if(!small) {
      for(const m of [-1,1])box(...p(m*1.14,y+.48,0),.09,1.22,.1,mat,yaw);
      box(...p(.29,1.20,.04),.32,.81,.41,mat,yaw);
    }
  }
  function goal(x,z,k) {
    const q=(a,b,c)=>P(x+a,.11+b,z+k*c),W=3.66,Ht=2.44;
    for(const s of [-1,1]){
      const f=s*W;
      beam(q(f,0,0),q(f,Ht,0),.112,.112,'white');
      beam(q(f,0,0),q(f,0,2.1),.072,.072,'white');
      beam(q(f,Ht,0),q(f,Ht,.72),.066,.066,lightSteel);
      beam(q(f,Ht,.72),q(f,.08,2.1),.057,.057,lightSteel);
      web(cord,q(f,0,0),q(f,0,2.1),q(f,Ht,.72),q(f,Ht,0),.117);
    }
    beam(q(-W,Ht,0),q(W,Ht,0),.122,.122,'white');
    beam(q(-W,0,2.1),q(W,0,2.1),.07,.07,'white');
    beam(q(-W,Ht,.72),q(W,Ht,.72),.04,.04,'white');
    web(cord,q(-W,0,2.1),q(W,0,2.1),q(W,Ht,.72),q(-W,Ht,.72),.117);
    web(cord,q(-W,Ht,.72),q(W,Ht,.72),q(W,Ht,0),q(-W,Ht,0),.117);
  }
  for(const [x,z,isEast] of [[407.5,-410.15,true],[297.7,-413.22,false]]){
    apron(x,z,98,180,.122,'concrete');
    gameSurface(isEast?'trackEast':'trackWest',x,z,98,180,.122);
    for(const s of [-1,1]) {
      goal(x,z+s*52.5,s);
      fence(x-49,z+s*90,x-2.65,z+s*90,3.54,4.4);
      fence(x+2.65,z+s*90,x+49,z+s*90,3.54,4.4);
      fence(x+s*49,z-90,x+s*49,z-2.2,3.12,4.94);
      fence(x+s*49,z+2.2,x+s*49,z+90,3.12,4.94);
      for(const t of [-1,1]){
        const xx=x+34*t,zz=z+52.5*s;
        beam(P(xx,.12,zz),P(xx,1.62,zz),.033,.033,'white');
        tri(P(xx,1.62,zz),P(xx+.38,1.53,zz+.05),P(xx,1.31,zz),safety);
      }
    }
    for(const s of [-1,1])for(const t of [-1,1]) {
      const xx=x+t*45.4,zz=z+s*75.2;
      flood(xx,zz,17.35,Math.atan2(x-xx,z-zz));
    }
    // Athletics equipment and sheltered player benches.
    for(const m of [-1,1]){
      const zz=z+m*15.0;
      const rx=x+35.65;
      box(rx,.535,zz,.42,.18,7.2,'#416779');
      for(const dz of [-3.35,0,3.35]){
        box(rx,.33,zz+dz,.2,.39,.2,'silver');
        box(rx+.37,1.18,zz+dz,.055,2.02,.067,'silver');
      }
      face(P(rx+.38,2.21,zz-3.63),P(rx+.38,2.21,zz+3.63),P(rx-.92,2.33,zz+3.63),P(rx-.92,2.33,zz-3.63),'#617987');
      box(rx+.38,1.37,zz,.051,1.61,7.2,'#697f89');
    }
    if(isEast){
      box(x,.48,z+59,6.12,.73,3.85,'#597b9b');
      for(const dx of [-3.22,3.22])beam(P(x+dx,.125,z+56.88),P(x+dx,2.48,z+56.88),.052,.058,'silver');
      beam(P(x-3.22,1.72,z+56.88),P(x+3.22,1.72,z+56.88),.037,.037,'#b48460');
    }
  }
  // West grandstand. Individual seat pans and backs, tapered steel supports and ribbed canopy.
  {
    const x=234.9,z=-418.3;
    box(x-3.2,2.36,z,9.1,4.7,126.8,'stone');
    box(x,.49,z,17.5,1.01,130.3,'concrete');
    box(x-7.98,2.25,z,.22,4.5,126.25,'brickDark');
    for(let i=-6;i<=6;++i) {
      const zz=z+i*9.58;
      box(x-8.08,2.4,zz,.44,4.8,.52,'cream');
      if(i<6)windowBay(x-8.13,2.26,zz+4.79,4.85,2.84,-PI/2,1);
    }
    const enc='#4a6271',deck='#c0bdb4';
    for(let row=0;row<12;++row){
      const xx=x+7.26-row*.86;
      const y=1.14+row*.36;
      box(xx,y/2,z,.86,y,125.3,deck);
      for(let sect=0;sect<8;++sect){
        const start=z-62.60+15.65*sect+1.24;
        const col=(row+Math.floor(sect/2)*2)%6<3?'#466b7b':'#718c97';
        for(let id=0;id<22;++id){
          const zz=start+id*.625,clr=(id===0||id===21)?enc:col;
          const s=.269,b=y+.235;
          face(P(xx+.22,b,zz+s),P(xx+.22,b,zz-s),P(xx-.18,b+.043,zz-s),P(xx-.18,b+.043,zz+s),clr);
          face(P(xx-.18,b+.043,zz+s),P(xx-.18,b+.043,zz-s),P(xx-.242,b+.421,zz-s),P(xx-.242,b+.421,zz+s),clr);
        }
        box(xx,y+.105,start+6.57,.352,.22,13.69,'#7f8484');
        box(xx+.205,y+.092,start-.97,.418,.184,1.76,'stone');
      }
    }
    for(let col=0;col<=8;++col){
      const zz=z-62.60+15.65*col;
      for(let j=0;j<=4;++j){
        const xx=x+7.54-j*2.365,yy=1.3+.99*j;
        beam(P(xx,yy-.32,zz),P(xx,yy+.88,zz),.054,.054,'silver');
      }
      beam(P(x+7.54,2.18,zz),P(x-1.92,6.14,zz),.063,.063,'silver');
    }
    for(let i=0;i<=12;++i){
      const zz=z+(i-6)*10.15;
      box(x-4.9,5.08,zz,.43,10.22,.52,'silver');
      beam(P(x-4.9,6.49,zz),P(x+3.88,10.15,zz),.20,.27,'silver');
      beam(P(x-4.9,7.61,zz),P(x-8.21,9.7,zz),.17,.23,'silver');
      beam(P(x-8.21,9.66,zz),P(x+8.23,10.42,zz),.28,.33,'silver');
    }
    for(const dz of [-64.32,64.32])beam(P(x-8.7,9.84,z+dz),P(x+8.73,10.67,z+dz),.18,.43,'silver');
    for(let i=0;i<13;++i){
      const a=i/13,b=(i+1)/13;
      const p=(t,d)=>P(x-8.71+17.42*t,9.86+.84*t,z+d);
      face(p(a,-64.35),p(a,64.35),p(b,64.35),p(b,-64.35),'#5f787a');
      beam(p(a,-64.35),p(a,64.35),.086,.092,'#9babab');
    }
    for(const dx of [-8.71,8.71])box(x+dx,dx<0?9.77:10.58,z,.13,.42,128.8,'silver');
    for(const dz of [-61,0,61]) {
      box(x-8.17,1.46,z+dz,.23,2.91,2.43,'glassDark');
      box(x-8.83,3.07,z+dz,1.92,.17,3.93,'metal');
    }
  }
  function hoop(x,z,k) {
    const p=(u,v,d)=>P(x+u,v+.11,z+d*k);
    box(...p(0,.31,0),1.08,.61,1.55,greenSteel);
    for(const s of [-1,1]) {
      beam(p(s*.31,.47,-.25),p(s*.17,3.19,.53),.14,.135,greenSteel);
      beam(p(s*.17,3.19,.53),p(s*.19,3.39,2.35),.112,.133,greenSteel);
      beam(p(s*.19,1.54,.21),p(s*.19,3.39,1.8),.085,.098,lightSteel);
    }
    box(...p(0,3.476,2.37),1.8,1.05,.058,'#b1c2be');
    for (const [w,low,top] of [[1.8,2.96,4.0],[.59,3.04,3.49]]) {
      for (const side of [-1,1])box(...p(side*w/2,(low+top)/2,2.409),.05,top-low,.035,'white');
      for (const y of [low,top])box(...p(0,y,2.41),w,.048,.035,'white');
    }
    box(...p(0,3.01,2.47),.17,.11,.21,safety);
    for(let j=0;j<10;++j) {
      const a=TAU*j/10,b=TAU*(j+1)/10;
      const rim=t=>p(.225*sin(t),3.05,2.779+.225*cos(t));
      const net=t=>p(.148*sin(t),2.634,2.779+.148*cos(t));
      beam(rim(a),rim(b),.028,.028,safety);
      web(cord,rim(a),rim(b),net(b),net(a),.045);
    }
  }
  // Three volleyball and six basketball courts as seen on the orthophoto.
  for(let col=0;col<2;++col)for(let row=0;row<3;++row) {
    const x=171.85+20*col,z=-480.05+row*34;
    gameSurface('tjutcmBasket',x,z,20,34);
    for(const m of [-1,1])hoop(x,z+m*15.14,-m);
  }
  apron(181.85,-446.05,40,102);
  for(let row=0;row<3;++row){
    const x=150.26,z=-479.3+row*25;
    gameSurface('tjutcmVolley',x,z,17,25);
    for(const s of [-1,1]) {
      post(P(x+5.25*s,.07,z),P(x+5.25*s,2.67,z),.065,greenSteel,6);
      box(x+5.25*s,.21,z,.36,.29,.43,'granite');
    }
    web(black,P(x-5.22,1.53,z),P(x+5.22,1.53,z),P(x+5.22,2.54,z),P(x-5.22,2.54,z),.10);
    box(x,2.54,z,10.48,.065,.044,'white');
    box(x,1.54,z,10.48,.044,.035,lightSteel);
  }
  apron(150.26,-454.3,17,75);
  for(const [x1,z1,x2,z2] of [[141.43,-492,159,-416.7],[161.5,-497.22,202.1,-394.93]]){
    for(const x of [x1,x2]) {
      fence(x,z1,x,z2,3.55);
      for(const z of [z1+.8,(z1+z2)*.5,z2-.8])flood(x+(x===x1?-.44:.44),z,9.75,x===x1?PI/2:-PI/2,true);
    }
    for(const z of [z1,z2]){
      const mid=(x1+x2)/2;
      fence(x1,z,mid-1.18,z,3.55);fence(mid+1.18,z,x2,z,3.55);
    }
  }
  // Adjacent unfinished hard court and two temporary service sheds.
  apron(118.12,-455.77,35.42,73.68,.12,'concrete');
  box(118.12,.06,-455.77,35.42,.12,73.68,'#869590');
  for(let j=0;j<4;++j)box(118.12,.135,-477.7+14.25*j,35.5,.023,.052,'#787d78');
  for(const dx of [-9,9])box(118.12+dx,.136,-455.77,.052,.023,73.62,'#787d78');
  fence(99.8,-493.18,136.43,-493.18,2.95);
  for(const x of [99.8,136.43])fence(x,-493.18,x,-418.55,2.95);
  function shed(x,z,w,d,a) {
    const p=(u,y,v)=>P(x+u*cos(a)+v*sin(a),y,z+v*cos(a)-u*sin(a));
    box(x,1.62,z,w,3.24,d,'white',a);
    box(x,3.32,z,w+.45,.19,d+.45,'#7e919d',a);
    for(let i=-w/2;i<w/2;i+=.94)box(...p(i,3.44,0),.047,.063,d+.36,'#a1adb1',a);
    for(let i=-w/2+1.5;i<w/2;i+=3.02) {
      const door=Math.abs(i)<1.86;
      box(...p(i,door?1.24:1.74,d/2+.033),door?1.09:1.48,door?2.45:1.33,.089,door?'metal':'glass',a);
      box(...p(i,1.74,d/2+.08),.048,1.34,.04,'silver',a);
    }
  }
  shed(117.1,-417.9,15.2,5.32,.01);
  shed(119.4,-377.5,17.15,6.98,-.51);
  shed(121.24,-362.3,16.75,6.99,-.51);
  shed(114.1,-368.37,12.61,5.63,PI/2-.51);
  // Solar carport canopies above the diagonal parking bays.
  function shade(x,z,w,d,a) {
    const p=(u,y,v)=>P(x+u*cos(a)+v*sin(a),y,z+v*cos(a)-u*sin(a));
    for(let j=0;j<4;++j) {
      const xx=(j/3-.5)*(w-2.3);
      box(...p(xx,1.6,0),.18,3.2,.19,'silver',a);
      beam(p(xx,2.06,0),p(xx,3.35,d*.42),.12,.12,'silver');
      beam(p(xx,2.06,0),p(xx,3.11,-d*.42),.12,.12,'silver');
    }
    for(let j=0;j<3;++j) {
      const u=d/3*j-d/2,v=u+d/3;
      face(p(-w/2,3.31+u*.077,u),p(w/2,3.31+u*.077,u),p(w/2,3.31+v*.077,v),p(-w/2,3.31+v*.077,v),'#557276');
      box(...p(0,3.31+u*.077,u),w,.069,.07,'silver',a);
    }
    for(let j=0;j<=14;++j) {
      const xx=(j/14-.5)*w;
      beam(p(xx,3.31-d*.0385,-d/2),p(xx,3.31+d*.0385,d/2),.063,.083,'silver');
    }
  }
  shade(184.1,-376.43,19.5,4.17,-.55);
  // Pair of flat-roofed brick pavilions between the track and the residence courts.
  for(const [x,z,w,d,levels] of [[369.85,-300.34,42.38,26.24,2],[427.84,-302.72,42.68,25.72,4]]) {
    const h=levels*4.18+1.24,trim='#d9d3c4';
    box(x,h/2-.06,z,w,h+.14,d,'brick');
    box(x,.34,z,w+.33,.72,d+.33,'granite');
    box(x,.83,z,w+.51,.27,d+.51,trim);
    box(x,h-.63,z,w+.31,.31,d+.31,'cream');
    box(x,h-.23,z,w+.51,.28,d+.51,'stone');
    box(x,h+.14,z,w+1.04,.23,d+1.04,'cream');
    box(x,h+.34,z,w-.73,.21,d-.73,'roof');
    for(let i=0;i<4;++i){
      const yaw=i*PI/2,W=i%2?d:w,D=i%2?w:d;
      const p=(u,v,r=0)=>P(x+u*cos(yaw)+(D/2+r)*sin(yaw),v,z-u*sin(yaw)+(D/2+r)*cos(yaw));
      const n=i%2?4:8, span=(W-8)/n;
      const portal=i===0||i===2;
      for(let j=0;j<=n;++j){
        const xx=(j-.5*n)*span;
        if(!portal||j!==n/2){
          box(...p(xx,h*.50,.098),.51,h-1.6,.24,'brickDark',yaw);
          box(...p(xx,h*.50,.239),.33,h-1.6,.064,'brick',yaw);
        }
        if(j===n)continue;
        const u=xx+span/2;
        for(let l=0;l<levels;l++) {
          const height=2.57+l*4.18;
          if(portal&&l===0&&Math.abs(u)<span*.95)continue;
          box(...p(u,height,.021),span*.69,3.06,.08,'brickDark',yaw);
          windowBay(...p(u,height+.02,.076),span*.642,2.52,yaw,0);
          box(...p(u,height-1.27,.11),span*.70,.132,.38,'stone',yaw);
          box(...p(u,height+1.34,.09),span*.70,.125,.23,'cream',yaw);
          if(l>0)box(...p(u,height-1.79,.084),span*.644,.72,.084,'stone',yaw);
        }
      }
      if(portal) {
        box(...p(0,2.25,.078),span*1.83,4.0,.22,'glassDark',yaw);
        for(let j=-3;j<=3;++j)box(...p(j*span*.29,2.21,.214),.102,3.97,.115,'silver',yaw);
        box(...p(0,3.49,.215),span*1.83,.078,.115,'silver',yaw);
        box(...p(0,4.32,1.31),span*2.35,.27,2.82,'stone',yaw);
        box(...p(0,4.48,1.31),span*2.4,.091,2.89,trim,yaw);
        for(const m of [-1,1]) {
          box(...p(m*span*.967,2.22,2.12),.37,4.01,.37,'cream',yaw);
          box(...p(m*span*.967,.49,2.12),.59,.66,.59,'granite',yaw);
        }
        for(let j=0;j<3;++j)box(...p(0,.204-j*.065,1.47+j*.21),span*2.43,.414-j*.126,2.94+j*.42,'stone',yaw);
      }
      box(...p(0,h+.64,-.22),W+.12,.73,.47,'cream',yaw);
      box(...p(0,h+1.03,-.21),W+.25,.13,.61,'stone',yaw);
      if(i%2===0) {
        box(...p(0,h+.94,-1.96),w*.56,1.14,2.05,'#858983',yaw);
        for(let j=-1;j<=1;++j)box(...p(j*w*.183,h+1.53,-1.96),w*.18,.12,2.08,'silver',yaw);
      } else {
        for(const m of [-1,1]) {
          box(...p(m*3.23,h+.93,-1.76),5.87,1.09,2.19,'#898d88',yaw);
          box(...p(m*3.23,h+1.52,-1.76),5.91,.115,2.22,'silver',yaw);
        }
      }
    }
    const xx=x-(levels===2?7.53:5.84),zz=z+(levels===2?3.5:-.74);
    box(xx,h+1.71,zz,levels===2?11.2:7.08,2.67,4.88,'stone');
    box(xx,h+3.1,zz,levels===2?11.69:7.51,.19,5.23,'cream');
    for(let j=0;j<(levels===2?4:2);++j) {
      const px=xx+(j-(levels===2?1.5:.5))*2.49;
      box(px,h+3.47,zz,1.92,.58,1.90,'silver');
      post(P(px,h+3.77,zz),P(px,h+3.89,zz),.77,'metal',12);
      for(let k=0;k<4;++k)box(px,h+3.94,zz,.059,.046,1.52,'silver',k*PI/4);
    }
    box(x+4.21,h+1.06,z-4.9,1.41,1.23,7.85,'silver');
    box(x+1.24,h+1.06,z-8.14,7.35,1.21,1.38,'silver');
    box(x+4.21,h+1.43,z-1.43,2.25,2.04,2.12,'white');
  }
  finish();
}

function buildArt(G) {
  "use strict";
  const {THREE:T,scene,assets,box,beam,post,face,tri,sign,shadow}=G;
  const tau=Math.PI*2, pi=Math.PI, cs=Math.cos, sn=Math.sin, V=T.Vector3;
  let seed=596170;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const textureCache=new Map(),texture=(file,srgb=true)=>{
    let t=textureCache.get(file);
    if(!t){
      t=new T.TextureLoader().load(assets['art'+file+'.webp']);
      t.anisotropy=4;
      if(srgb)t.colorSpace=T.SRGBColorSpace;
      textureCache.set(file,t);
    }return t;
  };
  function add(name,geo,mat,x=0,y=0,z=0,yaw=0) {
    const m=new T.Mesh(geo,mat);
    m.name=name;m.position.set(x,y,z);m.rotation.y=yaw;
    m.receiveShadow=true;m.castShadow=true;
    geo.computeBoundingSphere();scene.add(m);return m;
  }
  function raised(name,geo,file,x,y,z,yaw,roughness=.72,metalness=.1){
    const t=texture(file);
    return add(name,geo,new T.MeshStandardMaterial({map:t,roughness,metalness,side:T.DoubleSide}),x,y,z,yaw);
  }
  // Batch scattered plant material, hand-modelled rocks and repoussé metal leaves into one local mesh.
  function batch(name,roughness=.88,metalness=0,flat=false) {
    const points=[],indices=[],colors=[];let running=0;
    const c=new T.Color(),v=(x,y,z,color,br=1)=>{
      c.set(color);points.push(x,y,z);
      colors.push(c.r*br,c.g*br,c.b*br);
      return running++;
    };
    function t(a,b,c){indices.push(a,b,c)}
    function q(a,b,c,d){indices.push(a,b,c,a,c,d)}
    function blob(x,y,z,sx,sy,sz,col,jitter=.1,n=7,m=4,rot=0){
      const offset=running,cr=cs(rot),sr=sn(rot);
      for(let j=0;j<=m;j++){
        const ph=(j/m-.5)*pi,h=sn(ph),d=cs(ph);
        for(let i=0;i<n;i++){
          const a=tau*i/n+(j%2)*.11;
          const r=d*(1+jitter*(rnd()*2-1));
          const u=sx*cs(a)*r,w=sz*sn(a)*r;
          v(x+cr*u-sr*w,y+sy*(h+jitter*r*(rnd()-.5)),z+sr*u+cr*w,col,(.75+.25*h)*(.87+.25*rnd()));
          if(j<m){
            let ia=offset+n*j+i, ib=offset+n*j+(i+1)%n;
            if(j===0)t(ia,ia+n,ib+n);
            else if(j===m-1)t(ia,ia+n,ib);
            else q(ia,ia+n,ib+n,ib);
          }
        }
      }
    }
    function finish(){
      if(!points.length)return;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.setIndex(indices);geo.computeVertexNormals();
      
      const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness,metalness,flatShading:flat});
      if(flat){
        const uv=[];
        for(let i=0;i<points.length;i+=3)uv.push((points[i]+points[i+1]*.286)/3.76,(points[i+2]+points[i+1]*.163)/3.76);
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        const grit=texture('Lawn',false);
        grit.wrapS=grit.wrapT=T.RepeatWrapping;
        material.map=grit;material.color.setRGB(1.37,1.35,1.31);
        material.bumpMap=grit;material.bumpScale=.023;
      }
      return add(name,geo,material);
    }
    return {v,t,q,blob,finish};
  }
  function flowerBed(name){
    const pts=[],uv=[],norm=[],idx=[],colors=[];
    function tuft(x,y,z,w,h,kind){
      const theta=rnd()*tau;
      const light=(kind?1.06:.9)+rnd()*.19;
      const l=.5*(rnd()<.5?1:0),bt=kind ? .014 : .514;
      const leaf=(x0,y0,z0,ax,ay,az,bx,by,bz,normal)=>{
        const id=pts.length/3;
        for(const [a,b] of [[-.5,0],[.5,0],[.5,1],[-.5,1]]){
          pts.push(x0+ax*a+bx*b,y0+ay*a+by*b,z0+az*a+bz*b);
          norm.push(...normal);
          uv.push(l+.25+.481*a,bt+.472*b);
          colors.push(light,light,light);
        }
        idx.push(id,id+1,id+2,id,id+2,id+3);
      }
      for(let j=0;j<3;j++){
        const a=theta+tau*j/3,s=sn(a),c=cs(a),r=w*.36;
        leaf(x-s*r*.45,y,z-c*r*.45,w*c,h*.067,-w*s,s*r,h,c*r,[.2*s,.96,.2*c]);
      }
      const c=cs(theta),s=sn(theta);
      leaf(x-s*w*.49,y+h*.68,z+c*w*.49,w*c,h*.129,-w*s,s*w,-h*.135,-c*w,[0,1,0]);
    }
    function finish(){
      const g=new T.BufferGeometry();
      for(const [key,a,n] of [['position',pts,3],['normal',norm,3],['uv',uv,2],['color',colors,3]])
        g.setAttribute(key,new T.Float32BufferAttribute(a,n));
      g.setIndex(idx);
      const mat=new T.MeshLambertMaterial({map:texture('Botanical'),side:T.DoubleSide,alphaTest:.38,vertexColors:true});
      mat.customProgramCacheKey=()=> 'campus_bloom_2';
      mat.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n if(!gl_FrontFacing) normal*=-1.;');
      };
      add(name,g,mat);
    }
    return {tuft,finish};
  }
  const along=(x,z,a,r,y)=>[x+sn(a)*r,y,z+cs(a)*r];
  function band(x,z,r0,r1,h0,h1,mat,from=0,to=tau,n=72) {
    for(let i=0;i<n;i++){
      const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n;
      const p=along(x,z,a,r0,h0),q=along(x,z,b,r0,h0),
            r=along(x,z,b,r1,h1),s=along(x,z,a,r1,h1);
      if(r0===0)tri(p,r,s,mat);
      else if(r1===0)tri(p,q,r,mat);
      else face(p,q,r,s,mat);
    }
  }
  function rotFrame(cx,cz,angle) {
    const c=cs(angle),s=sn(angle);
    const p=(u,y,v)=>[cx+c*u+s*v,y,cz-s*u+c*v];
    const b=(u,y,v,w,h,d,m,a=0)=>box(...p(u,y,v),w,h,d,m,angle+a);
    const pipe=(a,e,r,m,k=8,r2=r)=>post(p(...a),p(...e),r,m,k,r2);
    const line=(a,e,w,h,m)=>beam(p(...a),p(...e),w,h,m);
    const tile=(a,e,g,h,m)=>face(p(...a),p(...e),p(...g),p(...h),m);
    return {p,b,pipe,line,tile};
  }
  // Tianyuan Plaza. Bronze globe with relief coastlines from Natural Earth (public domain).
  function tianyuan(x,z) {
    const sph=new T.SphereGeometry(4.01,128,80);
    const patina=new T.MeshStandardMaterial({
      map:texture('Earth'),normalMap:texture('Relief',false),normalScale:new T.Vector2(.93,.93),
      displacementMap:texture('Coast',false),displacementScale:.077,
      metalness:.39,roughness:.48,color:0xfff6f0
    });
    const earth=add('天圆地方 · 铜地球仪',sph,patina,x,7.56,z,160*pi/180);
    earth.castShadow=true;
    const shrub=flowerBed('天圆广场 · 月季花坛');

    shadow(x,z,27,27,.39);
    let r=12.32,h=0;
    for(let k=0;k<10;k++){
      let nextr=k===9?8.23:r-(k===0?.56:.35);
      band(x,z,r,r,h,h+.165,k===0?'stone':'#b9b0a1');
      h+=.165;
      band(x,z,r,nextr,h,h,k===0?'stone':'#d6cebf');r=nextr;
    }
    band(x,z,r,6.65,h,h,'paving');r=6.65;
    for(let k=0;k<6;k++){
      band(x,z,r,r,h,h+.17,'stone');h+=.17;
      band(x,z,r,r-.311,h,h,'cream');r-=.311;
    }
    band(x,z,r,0,h,h,'stone');
    band(x,z,4.0,4.0,h,h+.12,'granite');
    band(x,z,4.0,0,h+.12,h+.12,'paving');
    for(let k=0;k<4;k++){
      const theta=k*pi/2;
      const {b,p,tile,line}=rotFrame(x,z,theta);
      const start=theta+.207,stop=theta+pi/2-.207;
      for(let j=0;j<2;j++){
        const outer=j?10.16:11.72,inner=j?8.76:10.38;
        const top=j?1.73:.88;
        band(x,z,outer,outer,top-.74,top,'stone',start,stop,20);
        band(x,z,outer-.16,inner+.16,top-.06,top-.06,'#473a2b',start,stop,20);
        band(x,z,outer+.025,outer-.16,top,top,'cream',start,stop,20);
        band(x,z,inner+.16,inner,top,top,'cream',start,stop,20);
        band(x,z,inner,inner,top-.35,top,'stone',start,stop,20);
        for(let i=0;i<=4;i++){
          const a=start+i*(stop-start)/4;
          const {b:slab}=rotFrame(x,z,a);
          slab(0,top-.345,(inner+outer)/2,.144,.70,outer-inner+.02,'stone');
          for(let u=0;u<=(i===4?-1:7);u++){
            const angle=a+.022+(stop-start)/4*(u/9);
            const center=along(x,z,angle,(outer+inner)*.5,top);
            const [px,py,pz]=center;
            shrub.tuft(px,py-.135,pz,1.05+rnd()*.31,.61+rnd()*.21,0);
            for(const side of [-.29,.29]){
              const [bx,by,bz]=along(x,z,angle+rnd()*.014-.007,(outer+inner)*.5+side,top);
              shrub.tuft(bx,by-.081,bz,.79+rnd()*.19,.39+rnd()*.15,0);
            }
          }
        }
      }
      // White granite ramps set between flights of steps on each axis.
      function ramp(z0,z1,h0,h1,w0,w1) {
        const d=.105;
        tile([-w0,h0,z0],[w0,h0,z0],[w1,h1,z1],[-w1,h1,z1],'white');
        for(const s of [-1,1]){
          tile([w0*s,h0,z0],[(w0+d)*s,h0+.015,z0],[(w1+d)*s,h1+.015,z1],[w1*s,h1,z1],'stone');
          tile([(w0+d)*s,h0+.015,z0],[(w0+d)*s,h0-.26,z0],[(w1+d)*s,h1-.26,z1],[(w1+d)*s,h1+.015,z1],'stone');
        }
        tile([-w0-d,h0,z0],[w0+d,h0,z0],[w0+d,h0-.26,z0],[-w0-d,h0-.26,z0],'stone');
      }
      ramp(11.9,8.52,.38,1.821,.96,.78);ramp(6.78,5.08,1.89,2.77,1.42,1.05);
      b(0,1.76,6.80,2.86,.19,.3,'cream');
      {
        const start=2.9;
        const end=1.77;
        line([start,2.78,2.94],[end,5.48,1.84],1.109,.93,'cream');
        line([start+.33,2.98,3.27],[end+.38,5.53,2.19],.721,.081,'#d7cdb8');
        line([start+.34,3.11,3.27],[start+.19,3.42,3.13],.728,.085,'#98846b');
        // Cut stone feet and bronze packing at the lower junctions.
        b(start*.977,2.828,2.91,1.13,.205,1.04,'stone',pi/4);
      }
    }
    shrub.finish();
  }
  // Organic, tapered profiles following a space curve. Sections are kept parallel along the centreline.
  function stalk(b,control,radii,col,n=8,count=16,flute=0){
    const curve=new T.CatmullRomCurve3(control.map(p=>new V(...p))),current=[];
    let axis=new V(0,0,1);
    for(let i=0;i<=count;i++){
      const t=i/count,p=curve.getPoint(t),dir=curve.getTangent(t);
      const q=t*(radii.length-1),k=Math.min(Math.floor(q),radii.length-2),r=radii[k]+(q-k)*(radii[k+1]-radii[k]);
      if(Math.abs(axis.dot(dir))>.996)axis.set(1,0,0);
      axis.addScaledVector(dir,-axis.dot(dir)).normalize();
      const ortho=new V().crossVectors(dir,axis),row=[];
      for(let j=0;j<n;j++){
        const angle=tau*j/n,R=r*(1+flute*(.55*sn(angle*5+t*3)+.36*cs(angle*3-t*4)+.09*sn(t*41)));
        const point=p.clone().addScaledVector(axis,R*cs(angle)).addScaledVector(ortho,R*sn(angle));
        row.push(b.v(point.x,point.y,point.z,col,1-.085*cs(2*angle)*flute));
      }
      if(i)for(let j=0;j<n;j++)b.q(current[j],current[(j+1)%n],row[(j+1)%n],row[j]);
      if(i===0||i===count){
        const id=b.v(p.x,p.y,p.z,col);
        for(let j=0;j<n;j++){
          if(i===0)b.t(id,row[(j+1)%n],row[j]);
          else b.t(id,row[j],row[(j+1)%n]);
        }
      }
      current.splice(0,current.length,...row);
    }
  }
  function difang(x,z){
    const nature=batch('人参广场 · 药圃草坡与山石',.91,0,true),
          sculpture=batch('参 · 鎏金根茎',.36,.41), enamel=batch('参 · 叶与果',.33,.16);
    const gold='#d99c36',pale='#e6b654',fern='#27734c',lime='#4a8f52';
    const radius=12.92,cut=2.9;
    const oct=[[-radius+cut,radius],[radius-cut,radius],[radius,radius-cut],[radius,-radius+cut],
      [radius-cut,-radius],[-radius+cut,-radius],[-radius,-radius+cut],[-radius,radius-cut]];
    const roundToOct=(a)=>Math.min(radius/Math.max(Math.abs(cs(a)),Math.abs(sn(a))),(radius*2-cut)/(Math.abs(cs(a))+Math.abs(sn(a))));
    for(let i=0;i<8;i++){
      const [u,v]=oct[i],[w,h]=oct[(i+1)%8];
      const len=Math.hypot(w-u,h-v),angle=Math.atan2(v-h,w-u);
      const {b,p,tile}=rotFrame(x+(u+w)/2,z+(v+h)/2,angle);
      b(0,.097,0,len+.36,.194,.94,'granite');
      b(0,.28,-.015,len+.29,.285,.65,'stone');
      b(0,.46,-.015,len+.34,.131,.725,'cream');
      const nc=Math.round(len/2.1);
      for(let j=0;j<nc;j++) {
        const pos=(j+.5-nc*.5)*len/nc;
        b(pos,.375,.327,len/nc-.018,.224,.062,'#c7c3b9');
      }
      if(!(i%2)){
        // Slanted engraved granite panels interrupt the long quadrants of rim.
        const width=3.25;
        for(let j=-1;j<2;j++){
          const u=j*width;
          b(u,.35,-.05,width-.012,.36,.78,'stone');
          tile([u-width*.5+.011,.31,.48],[u+width*.5-.011,.31,.48],
               [u+width*.5-.011,.76,-.28],[u-width*.5+.011,.76,-.28],'#dfd8c8');
          for(const s of [-1,1]) {
            const q=u+s*(width*.5-.01);
            tri(p(q,.31,.478),p(q,.758,-.28),p(q,.31,-.28),'stone');
          }
          b(u,.53,-.307,width-.02,.46,.085,'stone');
          for(let l=0;l<8;l++){
            const dz=.346-.069*l,dy=.405+.0408*l;
            b(u,dy-.005,dz,width*.82-.2*(j===1&&l===0),.012,.025,'#ab9d87');
          }
        }
      }
    }
    const height=(u,v)=>.44+1.98*Math.pow(Math.max(0,1-Math.hypot(u,v)/11.9),1.41)+.52*Math.exp(-(u*u+v*v)*.02);
    const n=128,m=25;
    let prev=null;
    for(let j=0;j<=m;j++){
      const row=[];
      for(let i=0;i<n;i++){
        const a=tau*i/n,r=(roundToOct(a)-.11)*j/m;
        const u=r*sn(a),v=r*cs(a),light=.82+.14*rnd()+.073*sn(u*2+v);
        row.push(nature.v(x+u,height(u,v)+(j===0?0:.046*rnd()),z+v,'#738638',light));
      }
      if(j)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        if(j===1)nature.t(prev[0],row[i],row[k]);
        else nature.q(prev[i],row[i],row[k],prev[k]);
      }
      prev=row;
    }
    const rocks=['#988a70','#bab29c','#d7c8ac','#a49a87','#cbc5b7'];
    const rockLoc=[[-8.1,-7.3,1.3],[-1.2,-9.6,.56],[7.7,-8.4,.93],[-7.3,-4.9,.75],[-9.2,1.4,.82],[5.3,-6.8,.47],
      [-9.1,7.6,1.1],[.3,10.4,.8],[9.1,7.8,1.06],[10.9,3.8,.77],[10.3,1.5,.72],[7.8,2,.61],[-5.65,5.32,.68]];
    for (const [u,v,r] of rockLoc) {
      for(let k=0;k<4;k++){
        const f=k===0?1:.32+.4*rnd(),xx=u+(rnd()-.5)*1.48,zz=v+(rnd()-.5)*1.48;
        nature.blob(x+xx,height(xx,zz)+.08,z+zz,r*f*(.65+rnd()*.66),r*f*(.48+rnd()*.64),r*f*.73,rocks[Math.floor(rnd()*5)],.28,10,7,rnd()*pi);
      }
    }
    const at=(u,y,v)=>[x+u,y,z+v],arc=(angle,r,y)=>at(r*sn(angle),y,r*cs(angle));
    const stem=(ps,rs,c=gold,k=8,m=13,f=0)=>stalk(sculpture,ps,rs,c,k,m,f);
    // Lobed Panax root, broken neck scars and fine tapering rootlets.
    stem([at(-.26,2,0),at(-.46,3,.04),at(-.4,3.6,.2),at(-.17,4.24,.05),at(.06,4.87,-.06),
      at(-.041,5.45,.02),at(-.11,5.93,-.03),at(.025,6.45,.05),at(.06,6.8,-.05)],
      [.36,.78,.9,.74,.92,.78,.34,.22,.18],gold,20,38,.103);
    for(let i=0;i<6;i++)sculpture.blob(x+.14*cs(4*i),5.97+i*.17,z+.14*sn(4*i),.32-i*.016,.176,.3-i*.017,pale,.18,12,5);
    for(let j=0;j<4;j++) {
      const a=j*pi/2+.63;
      stem([arc(a,.44,4.77),arc(a,.83,4.38),arc(a+.12,1.19,3.8),arc(a+.36,1.64,2.93),arc(a+.51,2.04,2.19)],
           [.22,.25,.13,.087,.02],gold,8,15,.07);
    }
    for(let i=0;i<11;i++){
      const a=tau*i/11+.18,L=3.8+rnd()*3.41,p=.26*(rnd()-.5),y=5.28+rnd()*1.37;
      const pts=[arc(a,.12,y),arc(a+p,L*.16,y+.14),arc(a+p+.09,L*.34,y-.28),
        arc(a-p,L*.56,y-1.11),arc(a+.08,L*.8,3.23),arc(a,L*.94,2.49),arc(a-.038,L,height(L,0)+.03)];
      stem(pts,[.078,.074,.056,.043,.033,.026,.014],i%3?pale:gold,6,18,.05);
      for(let j=0;j<2;j++){
        const f=3+j,b=a+(j ? .24 : -.23);
        stem([pts[f],arc(b,L*(.6+j*.17),pts[f][1]-.38),arc(b-.11,L*(.72+j*.17),pts[f][1]-1.12),
         arc(b+.1,L*(.83+j*.17),1.36)],[.035,.029,.018,.006],gold,5,8);
      }
    }
    stem([at(0,6.58,0),at(.06,7.26,-.04),at(-.085,8.52,.07),at(-.018,10.2,0),at(0,11.06,0),at(.04,13.8,-.09)],
       [.13,.119,.108,.088,.078,.055],pale,11,24,.02);
    // Five botanical palmately compound leaves, each made of five gently folded leaflets.
    for(let j=0;j<5;j++){
      const a=tau*j/5-.17,branchEnd=3.52+(j%2)*.18,leafY=11.42+(j%2)*.10;
      stem([at(0,10.94,0),arc(a,1,11.22),arc(a,2.5,11.41),arc(a,branchEnd,leafY)],[.072,.061,.048,.045],gold,7,10);
      let [baseX,baseY,baseZ]=arc(a,branchEnd,leafY);
      for(let k=-2;k<=2;k++){
        const angle=a+.872*k,dist=2.12-.43*Math.abs(k),width=.53-.068*Math.abs(k);
        const mid=k===0,offset=.41+.042*rnd();
        const pos=(t,w)=>{
          const length=offset+t*dist,span=width*Math.pow(Math.max(0,sn(t*pi)),.76)*(1+.17*t);
          const y=baseY+(mid ? .5 : .23)*t+.27*sn(t*pi)-Math.abs(w)*.17*sn(t*pi)+.05*w*cs(4*t);
          return [baseX+length*sn(angle)+w*span*cs(angle),y,baseZ+length*cs(angle)-w*span*sn(angle)];
        };
        stem([[baseX,baseY,baseZ],pos(0,0),pos(.31,0),pos(.75,0)],[.037,.033,.02,.008],pale,5,7);
        let last=null;
        for(let i=0;i<=9;i++){
          const t=i/9,row=[];
          for(let w=-1;w<=1;w++)row.push(enamel.v(...pos(t,w),w===0?lime:fern,.87+.12*rnd()));
          if(i)for(let l=0;l<2;l++)enamel.q(last[l],row[l],row[l+1],last[l+1]);
          last=row;
        }
      }
    }
    for(let j=0;j<4;j++){
      const count=[9,12,10,5][j],r=[.56,.74,.61,.32][j];
      for(let k=0;k<count;k++){
        const a=tau*k/count+j*.4,pos=arc(a,r+(rnd()-.5)*.11,13.24+.32*j+(rnd()-.5)*.09);
        stem([at(.035,12.76,-.035),arc(a,.32,13.02),pos],[.027,.023,.013],gold,5,4);
        enamel.blob(...pos,.196,.221,.196,k%3===0?'#ab2631':'#c72a37',.048,8,6);
      }
    }
    enamel.blob(x,14.33,z,.205,.19,.205,'#b42426',.018,8,6);
    nature.finish();sculpture.finish();enamel.finish();
    shadow(x,z,27,27,.31);
  }
  function campusStone(x,z) {
    const n=20,front=.534,back=-.48,width=11.48,height=2.19,round=1.19;
    const floor=.275;
    const geo=new T.BufferGeometry(),pts=[],uv=[],idx=[];
    const outline=[[-width/2,0],[width/2,0]];
    for(let i=0;i<=n;i++){
      const a=i*pi*.5/n;outline.push([width/2-round+cs(a)*round,height-round+sn(a)*round]);
    }
    for(let i=n;i>=0;i--){
      const a=i*pi*.5/n;outline.push([-width/2+round-cs(a)*round,height-round+sn(a)*round]);
    }
    const p=(u,v,d)=>[x+u,floor+v,z+d];
    for(let i=0;i<outline.length;i++){
      const [u,v]=outline[i],[w,h]=outline[(i+1)%outline.length];
      pts.push(...p(u,v,front));uv.push(.5+u/width,v/height);
      if(i>=2)idx.push(0,i-1,i);
      const k=(i===0?0:Math.min(1,Math.max(0,(v-height+round)/round)));
      const j=Math.min(1,Math.max(0,(h-height+round)/round));
      const bevel=.045;
      face(p(u,v,front),p(w,h,front),p(w*(1+bevel/width),h+bevel*j,front-.04),p(u*(1+bevel/width),v+bevel*k,front-.04),'#c59572');
      face(p(u*(1+bevel/width),v+bevel*k,front-.04),p(w*(1+bevel/width),h+bevel*j,front-.04),p(w,h,back),p(u,v,back),'#ba8868');
      tri(p(0,height*.44,back),p(w,h,back),p(u,v,back),'#bd926f');
    }
    geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
    raised('天津中医药大学 · 校名石',geo,'Stone',0,0,0,0,.62,.045);
    box(x,.086,z,15.92,.17,4.35,'granite');
    box(x,.188,z,15.41,.138,3.98,'stone');
    box(x,.264,z,15.24,.104,3.78,'#493827');
    const flowers=flowerBed('校名石 · 花境');

    for(let l=0;l<4;l++){
      const w=l<2?14.96:1.04;
      for(let i=0;i<Math.round(w*4);i++){
        const s=(rnd()+i)/4-.5*w;
        for(let j=0;j<(l<2?4:6);j++){
          const px=l<2?s:(l===2?-1:1)*(5.94+j*.252),pz=l<2?(l?-1:1)*(.76+j*.269):s;
          flowers.tuft(x+px,.282,z+pz,.53+rnd()*.19,.19+rnd()*.14,1);
        }
      }
    }
    flowers.finish();shadow(x,z,17.2,5.2,.36);
  }
  function booth(F,u,v,w=2.12,d=3.12,h=2.84,light=false) {
    const {b,p}=F;
    const color=light?'#a4a39c':'#495157',trim=light?'#d9d4c6':'#313a40';
    b(u,.098,v,w+.32,.196,d+.28,'granite');
    b(u,.62,v,w,.96,d,color);
    b(u,1.836,v,w-.05,1.56,d-.06,'glassDark');
    b(u,h-.05,v,w+.23,.285,d+.27,trim);
    b(u,h+.127,v,w+.27,.087,d+.31,'silver');
    b(u,h+.157,v,w-.10,.083,d-.06,'roof');
    for(const j of [-1,1]){
      b(u,.45,v+j*d*.5,w-.21,.465,.05,light?'stone':'#6d7274');
      for(const i of [-1,1])b(u+i*(w*.5-.057),1.826,v+j*(d*.5-.05),.128,1.68,.112,color);
      b(u,1.83,v+j*d*.5,.047,1.68,.054,'silver');
      b(u+j*w*.5,1.83,v,.066,1.65,.065,'silver');
      for(const y of [1.046,2.38,2.56]) {
        b(u,y,v+j*d*.5,w,.062,.058,trim);
        b(u+j*w*.5,y,v,.062,.061,d,trim);
      }
    }
    b(u-.43,.607,v-d*.5-.027,.793,1.001,.053,color);
    b(u-.016,1.169,v-d*.5-.047,.031,2.16,.031,'metal');
    b(u-.126,1.155,v-d*.5-.091,.034,.269,.038,'silver');
    b(u,1.365,v+d*.5+.092,w*.77,.037,.25,'silver');
    const [cx,cy,cz]=p(u,0,v);
    shadow(cx,cz,Math.max(w,d)+.64,Math.max(w,d)+.64,.33);
  }
  function folding(F,start,stop,z,count){
    const {b,line,pipe}=F;
    const step=(stop-start)/count;
    for(let i=0;i<=count;i++){
      let p=start+i*step;
      b(p,.779,z,.048,1.44,.05,'silver');
      b(p,1.44,z,.074,.148,.073,'metal');
      if(i%2===0)pipe([p,.117,z-.086],[p,.117,z+.086],.102,'metal',8);
      if(i<count){
        line([p,.19,z+.042],[p+step,1.297,z+.042],.038,.047,'silver');
        line([p,1.297,z-.042],[p+step,.19,z-.042],.038,.047,'silver');
      }
    }
    b(stop,.74,z,.333,1.42,.563,'#323d43');
    b(stop,.844,z+.29,.23,.978,.043,'#606f73');
    for(let i=0;i<4;i++)b(stop,.764+i*.076,z+.318,.168,.029,.015,'metal');
    pipe([stop,.184,z-.322],[stop,.184,z+.322],.158,'metal',12);
  }
  function perimeter(F,start,stop,z,depth=0,n=4) {
    const {b,line}=F;
    const rise=depth/n;
    for(let k=0;k<=n;k++){
      const u=start+(stop-start)*k/n,v=z+k*rise,w=(stop-start)/n;
      b(u,1.18,v,.592,2.36,.584,'brick');
      b(u,2.342,v,.67,.127,.66,'cream');b(u,2.44,v,.573,.085,.58,'stone');
      b(u,.178,v,.699,.347,.697,'granite');
      if(k===n)continue;
      line([u,.179,v],[u+w,.179,v+rise],.37,.342,'brickDark');
      for(const y of [.44,1.78,1.98])line([u,y,v],[u+w,y,v+rise],.067,.056,'metal');
      const count=Math.ceil(Math.hypot(w,rise)/.188);
      for(let j=1;j<count;j++){
        b(u+j*w/count,1.204,v+rise*j/count,.033,1.786,.031,'metal');
      }
    }
  }
  function boom(F,u,z,direction,len){
    const {b,pipe}=F;
    b(u,.485,z,.37,.97,.432,'#515961');
    b(u,.927,z,.396,.47,.473,'#6d7678');
    b(u,.204,z,.399,.087,.445,'#d7ad51');
    b(u,1.096,z+.244,.183,.091,.028,'glassDark');
    pipe([u,.96,z-.26],[u,.96,z+.26],.109,'metal',9);
    let count=Math.ceil(len/.46);
    for(let j=0;j<count;j++){
      b(u+direction*len*(j+.5)/count,.984,z-.218,len/count,.09,.079,j%2?'#b2352c':'white');
    }
  }
  function accessLane(F,u,z,count){
    const {b,line}=F;
    for(let j=0;j<count;j++){
      const pos=u+(j-.5*(count-1))*.987;
      b(pos,.106,z,.315,.212,1.271,'metal');
      b(pos,.658,z,.22,.934,1.18,'silver');
      b(pos,.913,z,.245,.324,1.195,'#7c898c');
      b(pos,1.068,z,.243,.093,1.22,'#363e42');
      b(pos,.95,z+.608,.183,.076,.026,'#4e976e');
      b(pos,1.328,z+.264,.044,.566,.052,'metal');
      b(pos,1.577,z+.273,.195,.235,.087,'glassDark');
      b(pos,1.479,z+.318,.139,.023,.019,'#9baba5');
      if(j<count-1){
        b(pos+.319,.649,z,.39,.69,.048,'#526668');
        line([pos+.118,.99,z],[pos+.526,.99,z],.05,.043,'silver');
      }
    }
  }
  function westGate() {
    const F=rotFrame(-628,0,-pi/2),{b,pipe}=F;
    for(const s of [-1,1]){
      booth(F,s*10.48,-.37,2.26,3.49);
      folding(F,s*9.34,s*7.12,.29,8);
      accessLane(F,s*14.113,-.28,4);
      perimeter(F,s*16.38,s*33.1,0,0,4);
      boom(F,s*.38,.12,s,4.89);
      for(let k=0;k<5;k++) {
        const u=s*(6.81+.4*k);
        b(u,.06,-3.117,.23,.1,.325,'metal');
        b(u,.119,-3.117,.22,.027,.29,'#c7a756');
      }
      for(let i=0;i<5;i++){
        const v=-2.4+i*1.14;
        pipe([s*11.74,.06,v],[s*11.74,.76,v],.064,'silver');
        pipe([s*11.74,.6,v],[s*11.74,.667,v],.067,'#ae3531');
      }
      b(s*10.48,2.536,1.41,1.64,.297,.072,'#405f68');
      sign('天津中医药大学',...F.p(s*10.48,2.541,1.464),1.42,.187,-pi/2,'#efe6cb','transparent','KaiTi');
    }
    for(let j=0;j<36;j++)b((j-17.5)*.49,.064,-7.77,.483,.107,.416,j%2?'#c9ab4e':'#333633');
  }
  function southGate(){
    const F=rotFrame(10.61,550,0),{b,pipe}=F;
    booth(F,-5.24,-.47,2.42,3.45,2.88,true);
    perimeter(F,-7.02,-35.61,.09,.49,6);perimeter(F,6.21,30.73,.09,.13,6);
    accessLane(F,4.62,-.51,3);
    folding(F,-3.93,-2.62,.079,6);
    boom(F,3.12,-.63,-1,4.69);
    for(let s of [-1,1])for(let i=0;i<3;i++){
      const u=s*3.59;
      pipe([u,.03,i*1.6+1.013],[u,.778,i*1.6+1.013],.078,'silver');
      pipe([u,.614,i*1.6+1.013],[u,.691,i*1.6+1.013],.081,'#ae3431');
    }
  }
  function eastGate(){
    const x=623.16,z=-3.03,ang=pi/2;
    const F=rotFrame(x,z,ang),{b,p,pipe}=F;
    const patina='#375753',walnut='#8c4e32',edge='#8e4d32',oak='#af6541',woodDark='#60301e',base='#433f3c';
    function moulding(u,v,w,d,h,tt,m){b(u,h,v,w,tt,d,m)}
    function lattice(u,v,signDir,count=7,start=1.6){
      const offset=signDir*.036;
      b(u,start+count*.355,v,.869,count*.71+.092,.056,woodDark);
      for(const s of [-1,1]) {
        b(u+s*.442,start+count*.355,v+offset,.063,count*.71+.162,.083,oak);
        b(u+s*.218,start+count*.355,v+offset,.041,count*.71+.017,.07,oak);
      }
      for(let j=0;j<count;j++){
        const h=start+.355+j*.71;
        for(const s of [-1,1]){
          b(u+s*.118,h,v+offset,.052,.408,.061,'#bc754f');
          b(u,h+.106*s,v+offset,.54,.049,.081,'#ad633d');
          b(u+s*.329,h,v+offset,.052,.274,.06,oak);
          b(u+s*.282,h+s*.211,v+offset,.31,.043,.071,'#b8714a');
          b(u,h+.355*s,v+offset,.782,.047,.068,'#ad633d');
        }
        b(u,h,v+offset,.053,.541,.058,oak);
      }
    }
    function marblePier(u,w,d,height,large=false) {
      // Black ashlar base, lightly toothed cornice and inset fretwork on both façades.
      const hi=large?1.47:1.393,steps=large?15:9;
      const color=large?'#d9d2c4':'cream';
      moulding(u,0,w+.54,d+.54,.135,.27,base);
      moulding(u,0,w+.38,d+.38,.791,1.15,'#504b4a');
      moulding(u,0,w+.48,d+.48,hi-.103,.164,base);
      moulding(u,0,w+.32,d+.32,hi+.011,.090,'#5b524e');
      b(u,(height+hi)*.5,0,w,height-hi,d,color);
      const seg=(height-hi)/steps;
      for(let i=1;i<steps;i++){
        b(u,hi+i*seg,0,w+.018,.014,d+.013,'#bfb6a3');
      }
      for(const s of [-1,1]){
        lattice(u,s*(d*.5+.041),s,large?12:7,large?1.833:1.612);
        const vy=large?10.476:6.74;
        b(u,vy,s*(d*.5+.123),.115,.097,.192,'metal');
        b(u,vy-.04,s*(d*.5+.168),.123,.059,.102,'#e6d3ac');
      }
      const [cx,cy,cz]=p(u,0,0);
      shadow(cx,cz,d+2.21,w+2.09,.39);
    }
    for(const s of [-1,1]){
      marblePier(s*6.43,1.756,2.46,6.943);
      const u=s*13.134;
      marblePier(u,5.634,6.142,10.741,true);
      // The end towers function as gatehouses. Windows face the pedestrian entries.
      for(const ss of [-1,1]){
        const end=u+s*2.83;
        b(end,2.7,.969*ss,.118,1.904,1.721,'metal');
        b(end+s*.073,2.674,.969*ss,.064,1.764,1.603,'glass');
        b(end+s*.132,2.674,.969*ss,.068,1.73,.062,'silver');
        b(end+s*.13,3.126,.969*ss,.063,.056,1.624,'silver');
        b(end+s*.1,1.704,.969*ss,.253,.123,1.883,'stone');
      }
      const inside=u-s*2.837;
      b(inside,2.204,-.33,.16,2.396,1.777,woodDark);
      b(inside-s*.093,2.398,-.33,.078,1.593,1.624,'glass');
      b(inside-s*.158,2.398,-.33,.058,1.647,.067,'metal');
      for(let j=0;j<7;j++){
        const level=10.72+.214*j,size=5.91+j*.176;
        moulding(u,0,size,size+.55,level,.211,j%2?'#7d442f':'#a85e3f');
        if(j===1||j===4){
          for(let t=-7;t<=7;t++){
            for(const q of [-1,1]){
              const w=t*(size-.47)/14;
              b(u+w,level-.153,q*(size*.5+.286),.213,.252,.232,'#92543b');
              b(u+q*(size*.5+.027),level-.153,w,.213,.252,.232,'#92543b');
            }
          }
        }
      }
      b(u,12.148,0,7.19,.247,7.76,'#ac6746');
      b(u,12.304,0,7.237,.082,7.842,'#784a38');
      b(u,12.357,0,6.896,.047,7.513,'roof');
      accessLane(F,s*8.784,.274,3);
      // Fences step back to the mapped boundary at the far end of each run.
      perimeter(F,s*16.194,s*33.1,.37,6.554,4);
      folding(F,s*5.451,s*4.44,-.108,5);
      boom(F,s*4.003,-.74,-s,3.777);
      for(let i=0;i<5;i++){
        const u=s*(5.243+1.236*i);
        pipe([u,.03,3.971],[u,.772,3.971],.085,'silver');
        pipe([u,.637,3.971],[u,.717,3.971],.088,'#963d36');
      }
    }
    // Continuous deep lintel, walnut board reveals and exposed soffit beams.
    b(0,8.48,0,20.804,3.144,2.964,walnut);
    for(let i=-31;i<=31;i++){
      const u=i*.327;
      b(u,8.374,0,.298,2.929,3.067,['#a46040','#a2613e','#a55b39','#b36842','#995435'][Math.floor(rnd()*5)]);
      b(u,6.877,0,.112,.128,3.07,'#77402a');
    }
    b(0,6.997,0,20.719,.129,3.172,edge);
    b(0,9.694,0,20.877,.187,3.272,'#83472f');
    b(0,9.918,0,20.944,.319,3.354,walnut);
    b(0,10.214,0,20.979,.297,3.693,'#ae6944');
    b(0,10.388,0,20.917,.054,3.597,'roof');
    for(let s of [-1,1]){
      b(0,8.321,s*1.583,8.771,1.19,.164,patina);
      raised('天津中医药大学 · 东门匾额',new T.PlaneGeometry(8.742,1.164),'Gate',...p(0,8.321,s*1.684),ang+(s<0?pi:0),.57,.14);
      for(let dir of [-1,1]){
        let u=6.43*dir;
        pipe([u,8.33,1.506*s],[u,8.33,1.678*s],.716,'#354e46',40);
        raised('东门 · 青铜浮雕',new T.CircleGeometry(.699,36),'Disk',...p(u,8.33,s*1.689),ang+(s<0?pi:0),.59,.23);
      }
    }
  }
  tianyuan(8,-1);
  difang(8.5,154.45);
  campusStone(8.60,480.61);
  eastGate();
  westGate();
  southGate();
}

function buildTrees(THREE, scene, placements, assets) {
    const models = [{"kind":"broad","file":"foliage-ash.webp","extent":[0.947528,1.14],"center":0.548,"pad":0.0234375,"wood":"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","buds":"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"},{"kind":"broad","file":"foliage-elm.webp","extent":[0.745368,1.14],"center":0.548,"pad":0.0234375,"wood":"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","buds":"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"},{"kind":"broad","file":"foliage-plane.webp","extent":[1.003455,1.14],"center":0.548,"pad":0.0234375,"wood":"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","buds":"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"},{"kind":"poplar","file":"foliage-aspen.webp","extent":[0.370157,1.14],"center":0.535,"pad":0.026785714285714284,"wood":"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","buds":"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"},{"kind":"poplar","file":"foliage-poplar.webp","extent":[0.417043,1.14],"center":0.535,"pad":0.026785714285714284,"wood":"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","buds":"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"},{"kind":"willow","file":"foliage-willow.webp","extent":[1.385208,1.642059],"center":0.519,"pad":0.020833333333333332,"wood":"6/9R/xEA5AMAAAAAAADkA9MDAAAAAAAA5AM1AK0B2P+kAtIDNQCtAdj/pAJ7AOoDqf9LAs4DewDqA6n/SwLkAHQHav8qAsgD5AB0B2r/KgJEAc4LK/8LAsIDRAHOCyv/CwJ1AcYQ5f7kAb8DdQHGEOX+5AF1AToYe/6lAbsDdQE6GHv+pQGMAfQbVP6DAbgDjAH0G1T+gwHPAa8fPv5hAbUDzwGvHz7+YQHvAsInIf4SAbMD7wLCJyH+EgHuAzYvkv3FALMD7gM2L5L9xQAuBKs2dvx2ALcBLgSrNnb8dgAcBORCNfsGALQB3gHqA43/egANAq0BtP/mAM4ADQKtAbT/5gCyAwAAtv8yAdIDsgMAALb/MgE/CFH/av9uANcDeQHqA6IAbwCHAa0BJQHQAM0AhwGtASUB0AClAgAAmQIVAdECpQIAAJkCFQEABlH/CwZkANUDegDqAw0BcAAyAK0BswHRAM4DMgCtAbMB0QD8/wAAtAMXAdYD/P8AALQDFwHk/1H/DQZlANcDHP/qA+D/ZQBg/q0BIgC+ANAAYP6tASIAvgBX/AAAkgD+ANIDV/wAAJIA/gBV+lH/8ABbANIDQf/qAwP/gQCR/q0B+/7xAM0Akf6tAfv+8QC5/AAARf5BAdEDufwAAEX+QQHL+lH/XP10ANYDTADqA0j+cgD1/60BAv7WAM0E9f+tAQL+1gCC/wAAVPweAdECgv8AAFT8HgH+/lH/MflnANIDOgHqA33+iAAzAa0BSP4AAc4EMwGtAUj+AAH8AQAA3/xVAdED/AEAAN/8VQH7A1H/q/l7ANoDawHKD/P+AgGXBigWk/zkAL4DlwYoFpP85ADkC58etPzGALoD5AufHrT8xgAjDTEi4fuoALQBIw0xIuH7qAD9FJ8qcvuKALAC/RSfKnL7igCoGXst2/1sALAAqBl7Ldv9bABzHtgudgFOALIBcx7YLnYBTgARI5sw0gIwALgC5AufHrT8OgBlDvMlPQAwALIDZQ7zJT0AMABmE/8u9AAHALAA5AufHrT8OgDqEY8lqf8wALIB6hGPJan/MAA+FyQv1gAHALAEIw0xIuH7OgAUEQspwPwwALACFBELKcD8MAAKGMIxjgEHALABIw0xIuH7OgB/EdQp+fowALABfxHUKfn6MABgGSk0wfkHALAA/RSfKnL7OgCtGEQvPv4wALACrRhELz7+MAAfHsU0dwEHALEC/RSfKnL7OgA5FlwvUP0wALADORZcL1D9MADWGFg02v8HALADqBl7Ldv9OgBWGsYxBQEwALAAVhrGMQUBMABIHOs2CQcHALQDcwGbEOf++QC9+QYXewDcALoDvfkGF3sA3ACA8lceuQTAALQDgPJXHrkEwACt74EjnQajALUEre+BI50GowBA6OAqxguGALUDQOjgKsYLhgCQ44IrlA1qALEEkOOCK5QNagB+4KcsWxNNALEAfuCnLFsTTQCR3XEtHBkwALQDgPJXHrkEOgDt7WolFAUwALUB7e1qJRQFMAB55mwuBwsHALYAgPJXHrkEOgAZ7fskWwkwALcDGe37JFsJMABA5QEtexEHALgEre+BI50GOgCy7GkoeQowALcCsuxpKHkKMACe6O0voAwHALQBre+BI50GOgDn6z4o0AowALcA5+s+KNAKMABy5UcuuxEHALUBQOjgKsYLOgAe40MwEw4wALIEHuNDMBMOMADZ21k2thEHALQDQOjgKsYLOgBJ6NIvdg4wALYESejSL3YOMAA+54U0YBIHALgDkOOCK5QNOgBI4oAw9w8wALECSOKAMPcPMADF31s2MxMHALYDkOOCK5QNOgDW5WswmxAwALME1uVrMJsQMABe6Fg2TRYHALsBfuCnLFsTOgD63yAwlxIwALMD+t8gMJcSMAAM3yQ0ahEHALYCfuCnLFsTOgBH4BMxthQwALQAR+ATMbYUMAAf4N81xRYHALwCVAFnDRT/8ADVA48TVPrVAL8D1QOPE1T61QApBREXSvK5ALYEKQURF0ryuQA8BTge0O6eALkEPAU4HtDungClAwAl1eeCALoEpQMAJdXnggDnBqAo/OBnALgE5wagKPzgZwBxCRgtQ9xMALkCcQkYLUPcTABoCDUwmNUwALgCKQURF0ryOgBpCFMfXe0wALsEaQhTH13tMAAXCZIpweQHALkCKQURF0ryOgCYBSggc+owALsCmAUoIHPqMACKAxkvB+AHALgEPAU4HtDuOgDBCEYl1eowALkEwQhGJdXqMADEDOguVecHALkEPAU4HtDuOgBnBncmOecwALoBZwZ3JjnnMABqBEAvIt4HALYApQMAJdXnOgCOCMQrZeQwALYCjgjEK2XkMAA3DYcz19sHALoBpQMAJdXnOgCjAskq2eIwALQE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","buds":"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"},{"kind":"pine","file":"foliage-pine.webp","extent":[0.728871,1.14],"center":0.508,"pad":0.026785714285714284,"wood":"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","buds":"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"},{"kind":"shrub","file":"foliage-shrub.webp","extent":[1.955045,1.955798],"center":0.48,"pad":0.03409090909090909}];
    const group = new THREE.Group();
    group.name = 'Campus trees and understory';
    const byKind = {};
    for (const model of models) {
        model.trees = [];
        (byKind[model.kind] || (byKind[model.kind] = [])).push(model);
    }

    // Independent seeded variation avoids introducing repetition on tree-lined walks.
    let state = 0;
    function random() {
        let h = state = (state + 0x6d2b79f5) | 0;
        h = Math.imul(h ^ h >>> 15, h | 1);
        h ^= h + Math.imul(h ^ h >>> 7, h | 61);
        return ((h ^ h >>> 14) >>> 0) * (1 / 4294967296);
    }
    for (let i = 0; i < placements.length; ++i) {
        const [x, ground, z, h, kind, seed] = placements[i];
        if (!(h > 0) || !Number.isFinite(x + ground + z + h)) continue;
        state = (seed == null ? i : seed) | 0;
        const choices = byKind[kind] || byKind.broad;
        const model = choices[(random() * choices.length) | 0];
        const yaw = (random() - .5) * 2.45;
        const width = h * (.875 + random() * .25);
        const depth = width * (.90 + random() * .2);
        const tint = random() * 2 - 1;
        const lum = .945 + random() * .30;
        model.trees.push([x,ground,z,h,width,depth,yaw,tint,lum]);
    }

    // At a distance each distinct crown is sampled at 37 directions. The same
    // angular projections are evaluated from the light for a consistent canopy shadow.
    const coverageFn = `
        varying float vCanopyMix;
        float foliageThreshold() {
            vec3 seed = fract(gl_FragCoord.xyx * .1031);
            seed += dot(seed, seed.yzx + 33.33);
            return fract((seed.x + seed.y) * seed.z);
        }
    `;
    const volCommon = `
        varying vec4 vCanopyA;
        varying vec4 vCanopyB;
        varying vec2 vCanopyBlend;
    `;
    const canopyShadow = `
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0 && defined(USE_INSTANCING)
            vec3 leafSun = normalize(-vec3(directionalShadowMatrix[0][0][2], directionalShadowMatrix[0][1][2], directionalShadowMatrix[0][2][2]));
            mat4 leafWorld = modelMatrix * instanceMatrix;
            vec3 leafOrigin = (leafWorld * vec4(0.,.533,0.,1.)).xyz;
            float biasLength = length(leafWorld[1].xyz) * .077;
            float nearSurface = dot(leafSun, leafOrigin - worldPosition.xyz) + biasLength;
            worldPosition.xyz += leafSun * max(0.,nearSurface);
        #endif
        #include <shadowmap_vertex>
    `;
    const volVertex = `
        attribute vec4 canopySize;
        attribute float detailWeight;
        varying float vCanopyMix;
        vec2 foliageUV(float frame, vec2 point) {
            float gutter = canopySize.w;
            vec2 q = clamp(point/canopySize.xy + .5, 0., 1.);
            vec2 t = vec2(mod(frame,8.),4.-floor(frame/8.));
            return (t + gutter + q*(1.-2.*gutter)) * vec2(.125,.2);
        }
    `;
    const volPosition = `
        vec3 root = vec3(0.,canopySize.z,0.);
        mat4 plantWorld = modelMatrix;
        #ifdef USE_INSTANCING
           plantWorld = modelMatrix * instanceMatrix;
        #endif
        vec3 toEye = cameraPosition - (plantWorld * vec4(root,1.)).xyz;
        if (isOrthographic) toEye = vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
        mat3 plantAxes = mat3(plantWorld);
        vec3 lens = toEye * plantAxes;
        lens /= vec3(dot(plantAxes[0],plantAxes[0]),dot(plantAxes[1],plantAxes[1]),dot(plantAxes[2],plantAxes[2]));
        lens.y = max(0.,lens.y);
        lens = normalize(lens);
        float yaw = atan(lens.x + 0.0000001,lens.z);
        float pitch = min(2.99999,asin(clamp(lens.y,0.,1.)) * 1.9098593171);
        float high = floor(pitch);
        float sector = mod(yaw * 1.9098593171 + 12.,12.);
        float leftSlot = floor(sector);
        float rightSlot = mod(leftSlot + 1.,12.);
        vCanopyBlend = smoothstep(vec2(.31),vec2(.69),fract(vec2(sector,pitch)));
        vCanopyMix = detailWeight;
        vec3 horizontal = vec3(cos(yaw),0.,-sin(yaw));
        vec3 vertical = normalize(cross(lens,horizontal));
        vec2 q = (uv - .5) * canopySize.xy;
        vec3 transformed = root + q.x * horizontal + q.y * vertical;
        if (canopySize.x > 1.65 && transformed.y < 0.) {
            transformed.y = -.055;
        }
        vCanopyA = vec4(foliageUV(12.*high+leftSlot,q),foliageUV(12.*high+rightSlot,q));
        if(high>1.5){
            vec2 top = mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw)) * q;
            vCanopyB = vec4(top/canopySize.xy+.5,canopySize.w,-1.);
        }else{
            vCanopyB = vec4(foliageUV(12.*high+12.+leftSlot,q),foliageUV(12.*high+12.+rightSlot,q));
        }
    `;
    const volTexture = `
        vec4 c0 = texture2D(map,vCanopyA.xy,-.42);
        vec4 c1 = texture2D(map,vCanopyA.zw,-.42);
        vec2 uvHi = vCanopyB.xy;
        vec2 uvHiB = vCanopyB.zw;
        if (vCanopyB.w < -.5) {
            uvHi = (vec2(4.,0.)+vCanopyB.z+clamp(uvHi,0.,1.)*(1.-2.*vCanopyB.z))*vec2(.125,.2);
            uvHiB = uvHi;
        }
        vec4 c2 = texture2D(map,uvHi,-.42);
        vec4 c3 = texture2D(map,uvHiB,-.42);
        c0.rgb *= c0.a; c1.rgb *= c1.a; c2.rgb *= c2.a; c3.rgb *= c3.a;
        vec4 projected = mix(mix(c0,c1,vCanopyBlend.x),mix(c2,c3,vCanopyBlend.x),vCanopyBlend.y);
        projected.rgb /= max(0.01,projected.a);
        diffuseColor *= projected;
    `;
    function canopyShader(shader,depthPass) {
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\n'+volCommon+volVertex)
            .replace('#include <begin_vertex>',volPosition);
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\n'+volCommon+coverageFn)
            .replace('#include <map_fragment>',volTexture);
        if (!depthPass) {
            shader.vertexShader = shader.vertexShader.replace('#include <shadowmap_vertex>',canopyShadow);
            shader.fragmentShader = shader.fragmentShader
                .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif')
                .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif(vCanopyMix>0. && foliageThreshold()<vCanopyMix) discard;');
        }
    }
    const loader = new THREE.TextureLoader();
    const scale = new THREE.Vector3(), tint = new THREE.Color(), matrix = new THREE.Matrix4();
    for (const model of models) {
        if (!model.trees.length) continue;
        const [w,h]=model.extent;
        const geo=new THREE.PlaneGeometry(w,h);
        geo.translate(0,model.center,0);
        const size=[],normal=[];
        for(let i=0;i<4;i++){
            size.push(w,h,model.center,model.pad);
            normal.push(0,1,0);
        }
        geo.setAttribute('canopySize',new THREE.Float32BufferAttribute(size,4));
        geo.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));
        geo.setAttribute('detailWeight',new THREE.InstancedBufferAttribute(new Float32Array(model.trees.length),1).setUsage(THREE.DynamicDrawUsage));
        geo.computeBoundingSphere();
        const map=loader.load(assets[model.file]);
        map.name=model.file;
        map.colorSpace=THREE.SRGBColorSpace;
        const mat=new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide,alphaTest:.32,fog:true,shadowSide:THREE.DoubleSide});
        mat.onBeforeCompile=shader=>canopyShader(shader,false);
        mat.customProgramCacheKey=()=> 'campus-tree-volume-01';
        const depthMat=new THREE.MeshDepthMaterial({map,side:THREE.DoubleSide,alphaTest:.32,depthPacking:THREE.RGBADepthPacking});
        depthMat.onBeforeCompile=shader=>canopyShader(shader,true);
        depthMat.customProgramCacheKey=()=> 'campus-tree-depth-01';
        const mesh=new THREE.InstancedMesh(geo,mat,model.trees.length);
        mesh.customDepthMaterial=depthMat;
        mesh.name=model.file.slice(8,-5);
        for (let i=0;i<model.trees.length;i++) {
            const [x,y,z,h,w,d,yaw,warmth,value]=model.trees[i];
            matrix.makeRotationY(yaw).scale(scale.set(w,h,d)).setPosition(x,y-h*.003,z);
            mesh.setMatrixAt(i,matrix);
            tint.setRGB(value*(1.025+warmth*.164),value*(1.012+warmth*.018),value*(1.006-warmth*.117));
            mesh.setColorAt(i,tint);
        }
        mesh.instanceMatrix.needsUpdate=true;
        mesh.instanceColor.needsUpdate=true;
        mesh.castShadow=true;
        mesh.receiveShadow=true;
        mesh.computeBoundingSphere();
        mesh.matrixAutoUpdate=false;
        mesh.updateMatrix();
        model.far=mesh;
        group.add(mesh);
    }

    // At walking distance each specimen has a solid trunk with tapered limbs
    // and many small sprays attached to its own branch system.
    const lodModels = models.filter(m => m.far && m.wood);
    const maxDetailed = 20;
    const nearMap = lodModels.length ? loader.load(assets['foliage-detail.webp']) : null;
    if (nearMap) {
        nearMap.colorSpace = THREE.SRGBColorSpace;
        nearMap.anisotropy = 3;
    }
    const nearMat = new THREE.MeshLambertMaterial({
        map: nearMap, vertexColors: true, side: THREE.DoubleSide,
        shadowSide: THREE.DoubleSide, alphaTest: .40, fog: true
    });
    nearMat.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>','#include <common>\nattribute float detailWeight; varying float vCanopyMix;')
            .replace('#include <begin_vertex>','#include <begin_vertex>\nvCanopyMix = detailWeight;')
            .replace('#include <shadowmap_vertex>',canopyShadow);
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>','#include <common>\n'+coverageFn)
            .replace('#include <alphatest_fragment>','#include <alphatest_fragment>\nif(vCanopyMix<1. && foliageThreshold()>=vCanopyMix) discard;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>',
            '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif');
    };
    nearMat.customProgramCacheKey = () => 'near-branch-lambert-01';
    const V = THREE.Vector3;
    function decode(text) {
        const raw = atob(text), buf = new Uint8Array(raw.length);
        for (let i=0; i<raw.length; i++) buf[i]=raw.charCodeAt(i);
        return new DataView(buf.buffer);
    }
    function detailGeometry(model) {
        const point=[], norm=[], uv=[], color=[], index=[];
        const p = new V(), n = new V(), up = new V(0,1,0), pole = new V(1,0,0);
        const vec = (buf,off,into) => into.set(buf.getInt16(off,true), buf.getInt16(off+2,true), buf.getInt16(off+4,true)).multiplyScalar(1/24000);
        const tileUV = (slot,u,v) => uv.push((slot%5 + .018 + .964*u)/5, 1 - ((slot/5|0) + .982 - .964*v)/5);
        const start = new V(), end = new V(), axis = new V(), rgt = new V(), front = new V();
        const wood=decode(model.wood);
        for (let o=0;o<wood.byteLength;o+=18) {
            vec(wood,o,start); vec(wood,o+8,end);
            const r=wood.getInt16(o+6,true)/24000, t=wood.getInt16(o+14,true)/24000;
            const lum=wood.getUint8(o+16)/276, bark=20+wood.getUint8(o+17);
            axis.subVectors(end,start);
            const length=Math.max(1e-5,axis.length());
            axis.normalize();
            rgt.crossVectors(axis,Math.abs(axis.y)>.91?pole:up).normalize();
            front.crossVectors(axis,rgt);
            const sides=r>.013?11:r>.006?7:4;
            start.addScaledVector(axis,-r*.25);
            end.addScaledVector(axis,t*.29);
            const first=point.length/3;
            for(let j=0;j<=sides;j++) {
                const phi=j/sides*Math.PI*2;
                n.copy(rgt).multiplyScalar(Math.cos(phi)).addScaledVector(front,Math.sin(phi));
                p.copy(start).addScaledVector(n,r);
                point.push(p.x,p.y,p.z);
                p.copy(end).addScaledVector(n,t);
                point.push(p.x,p.y,p.z);
                tileUV(bark,j/sides,0); tileUV(bark,j/sides,1);
                n.addScaledVector(axis,Math.min(.4,(r-t)/length)).addScaledVector(up,.17).normalize();
                norm.push(n.x,n.y,n.z,n.x,n.y,n.z);
                color.push(lum,lum,lum,lum,lum,lum);
                if(j<sides){
                    const k=first+j*2;
                    index.push(k,k+2,k+1,k+1,k+2,k+3);
                }
            }
        }
        const buds=decode(model.buds);
        const center = new V(), xdir = new V(), ydir = new V(), zdir = new V();
        const shade = new Array(6);
        function spray(u,v,slot) {
            const first=point.length/3;
            for(let j=0;j<4;j++) {
                const a=j&1, b=j>>1;
                p.copy(center).addScaledVector(u,a*2-1).addScaledVector(v,b*2-1);
                point.push(p.x,p.y,p.z);
                n.set(p.x*1.38,1.,p.z*1.38).normalize();
                norm.push(n.x,n.y,n.z);
                tileUV(slot,a,b);
                color.push(shade[3*b],shade[3*b+1],shade[3*b+2]);
            }
            index.push(first,first+1,first+2,first+2,first+1,first+3);
        }
        for (let o=0;o<buds.byteLength;o+=32) {
            vec(buds,o,center); vec(buds,o+6,xdir); vec(buds,o+12,ydir); vec(buds,o+18,zdir);
            for(let j=0;j<6;j++) shade[j]=Math.pow(buds.getUint8(o+24+j)/168,2.1);
            const tile=buds.getUint8(o+30), row=(tile/5|0)*5;
            spray(xdir,ydir,tile);
            spray(zdir,ydir,row+(tile+1)%5);
            if (buds.getUint8(o+31)>2) spray(xdir,zdir,row+(tile+2)%5);
        }
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(point,3));
        geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
        geo.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        geo.setIndex(index);
        geo.computeBoundingSphere();
        return geo;
    }
    for (const model of lodModels) {
        const near = new THREE.InstancedMesh(detailGeometry(model), nearMat, Math.min(model.far.count,maxDetailed));
        near.name = model.far.name + ' · fine branches';
        near.count = 0;
        near.visible = false;
        near.castShadow = false;
        near.receiveShadow = true;
        near.frustumCulled = false;
        near.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        near.geometry.setAttribute('detailWeight',new THREE.InstancedBufferAttribute(new Float32Array(maxDetailed),1).setUsage(THREE.DynamicDrawUsage));
        near.matrixAutoUpdate=false;
        near.updateMatrix();
        group.add(near);
        model.near=near;
        model.active=[];
        model.selection=[];
        model.wood=null;
        model.buds=null;
    }
    const lastEye=new V(1e6,1e6,1e6);
    const candidates=[];
    group.userData.update = eye => {
        if (!eye || lastEye.distanceToSquared(eye)<.07) return;
        lastEye.copy(eye);
        candidates.length=0;
        for (const model of lodModels) {
            model.selection.length=0;
            for (let i=0;i<model.trees.length;i++) {
                const tree = model.trees[i];
                const h=tree[3], dx=tree[0]-eye.x, dy=tree[1]+h*.52-eye.y, dz=tree[2]-eye.z;
                if (Math.abs(dy)>4.4*h || Math.abs(dx)>4.4*h || Math.abs(dz)>4.4*h) continue;
                const d=(dx*dx+dy*dy+dz*dz)/(h*h);
                const rank = d;
                if(rank<18.5) candidates.push({model,i,rank});
            }
        }
        candidates.sort((a,b)=>a.rank-b.rank);
        const cutoff = Math.min(18.5, (candidates[maxDetailed] || {rank:18.5}).rank);
        for(let j=0;j<Math.min(candidates.length,maxDetailed);j++) {
            const {model,i,rank}=candidates[j];
            const t=Math.max(0,Math.min(1,(cutoff-rank)/Math.max(.0001,cutoff*.28)));
            const weight=t*t*(3-2*t);
            if(weight>.005) model.selection.push({i,weight});
        }
        for (const model of lodModels) {
            const {near,far,selection,active}=model;
            if (selection.length===active.length && selection.every((e,j)=>e.i===active[j].i && Math.abs(e.weight-active[j].weight)<.005)) continue;
            const detail=far.geometry.getAttribute('detailWeight');
            const closeDetail=near.geometry.getAttribute('detailWeight');
            for(const e of active) detail.setX(e.i,0);
            for(let j=0;j<selection.length;j++) {
                const {i,weight}=selection[j];
                far.getMatrixAt(i,matrix);
                near.setMatrixAt(j,matrix);
                far.getColorAt(i,tint);
                near.setColorAt(j,tint);
                detail.setX(i,weight);
                closeDetail.setX(j,weight);
            }
            near.count=selection.length;
            near.visible=near.count>0;
            near.instanceMatrix.needsUpdate=true;
            if(near.instanceColor) near.instanceColor.needsUpdate=true;
            detail.needsUpdate=true;
            closeDetail.needsUpdate=true;
            model.active=selection.slice();
        }
    };

    scene.add(group);
    return group;
}

function streetKit(G){
  const T=G.THREE, scene=G.scene, tau=Math.PI*2;
  const placements=new Map(), slots={};
  let finished=false;
  const unit=a=>{ const n=Math.hypot(...a)||1;return a.map(x=>x/n) };
  const mul=(a,s)=>a.map(x=>x*s),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  function rng(n){
    n = (n|0) ^ 0x51f2b34;
    return ()=>{ n|=0;n=n+0x6D2B79F5|0; let a=Math.imul(n^n>>>15,1|n);a=a+Math.imul(a^a>>>7,61|a)^a;return ((a^a>>>14)>>>0)/4294967296 }
  }

  // One compact paint sheet. The lower-resolution second sheet controls polished highlights.
  function sheets(){
    const paper=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
    const W=2048,H=1024, canvas=paper(W,H), mirror=paper(W/4,H/4), c=canvas.getContext('2d'), spec=mirror.getContext('2d');
    const rand=rng(311);
    function slot(name,x,y,w,h,gloss,draw){
      spec.fillStyle='rgb('+[gloss,gloss,gloss].join(',')+')';
      spec.fillRect(x/4,y/4,w/4,h/4);
      const pad=4; x+=pad;y+=pad;w-=2*pad;h-=2*pad;
      slots[name]=[(x+.75)/W,(y+.75)/H,(w-1.5)/W,(h-1.5)/H];
      c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
      draw(w,h);c.restore();
      // Extend the edge to prevent adjacent atlas elements bleeding into coarser mip levels.
      for(let i=0;i<2;i++){
        c.drawImage(canvas,x+i*(w-1),y,1,h,x-pad+i*(w+pad),y,pad,h);
        c.drawImage(canvas,x-pad,y+i*(h-1),w+2*pad,1,x-pad,y-pad+i*(h+pad),w+2*pad,pad);
      }
    }
    function fill(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
    function grad(x0,y0,x1,y1,stops){
      const g=c.createLinearGradient(x0,y0,x1,y1);
      for(const [t,col] of stops)g.addColorStop(t,col);
      return g
    }
    function path(col,xy,width=0){
      c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
      if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke()}
      else {c.closePath();c.fillStyle=col;c.fill()}
    }
    function round(col,x,y,r,border=0,ratio=1){
      c.beginPath();c.ellipse(x,y,r,r*ratio,0,0,tau);
      if(border){c.lineWidth=border;c.strokeStyle=col;c.stroke()}
      else{c.fillStyle=col;c.fill()}
    }
    function text(t,x,y,size,color){
      c.fillStyle=color;c.font='600 '+size+'px "Microsoft YaHei",sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)
    }
    slot('tire',0,0,512,512,34,(w,h)=>{
      c.translate(w/2,h/2);c.scale(w/500,h/500);
      const rubber=grad(-60,-250,70,250,[[0,'#383b3c'],[.18,'#24262a'],[.56,'#18191c'],[1,'#0e1013']]);
      round(rubber,0,0,250);
      for(const [r,a,t] of [[244,'#17181b',5],[230,'#3b3c40',1.8],[222,'#1c1d21',3],[193,'#393a3b',2],[184,'#0f1012',5],[174,'#383a3f',2],[168,'#131517',6]])round(a,0,0,r,t);
      for(let i=0;i<88;i++){c.rotate(tau/88);path('#1e1e212f',[2,230,6,241,16,243,11,232]);path('#62676b44',[0,234,3,242],1)}
      const steel=grad(10,-167,38,167,[[0,'#4e5153'],[.42,'#83868b'],[.59,'#5d6162'],[.89,'#8e9296'],[1,'#41494d']]);
      round('#0e1214',0,0,161);round(steel,0,0,114);
      for(let i=79;i<113;i+=4)round('#22232655',0,0,i,.7);
      round('#151a1c',0,0,84);round('#9a9da0',0,0,163,7);round('#e9ebef',0,0,164,1.5);
      round('#51565c',0,0,154,3);fill('#393b3e',88,-45,27,90);
      for(let i=0;i<5;i++){
        c.rotate(tau/5);
        for(let l of [-1,1]){
          c.save();c.scale(l,1);
          path('#56595e',[0,-42,14,-37,70,-132,38,-150,8,-78]);
          path('#bbc2c8',[0,-40,9,-38,55,-143,39,-150,3,-74]);
          path('#fff',[3,-74,39,-150],2.5);
          c.restore()
        }
      }
      round('#80878a',0,0,51);round('#a1a7ad',0,0,45);
      for(let i=0;i<5;i++){c.rotate(tau/5);round('#1c2226',0,35,7);round('#d4d7da',0,35,3.8)}
      round('#333b43',0,0,23);round('#c1c6cc',0,0,22,3);round('#9aa3ab',0,0,14,2)
    });
    slot('cycle',512,0,384,384,26,(w,h)=>{
      c.translate(w/2,h/2);c.scale(w/384,h/384);
      for(let i=0;i<24;i++){c.rotate(tau/24);path('#999d9e',[-4,-13,0,163],1.7);path('#616366',[5,11,0,161],1.3)}
      round('#1b1d1e',0,0,179.75,24);round('#434445',0,0,186,3);round('#808389',0,0,166,6);
      round('#d4d6d6',0,0,163,2.4);round('#262729',0,0,19);round('#b3b0a7',0,0,10);
      fill('#dfad41',-4,-157,8,35)
    });
    slot('wire',896,0,256,256,22,(w,h)=>{
      for(let y=-w;y<h+w;y+=17)for(let k of [-1,1])path('#373a40',[0,y,w,y+w*k*.54],3.7);
      for(const x of [3,w-3])fill('#2b3037',x-3,0,6,h);
      fill('#373c41',0,0,w,10);fill('#202429',0,h-9,w,9)
    });
    slot('chain',896,256,256,128,26,(w,h)=>{
      c.scale(w/248,h/120);path('#393d43',[19,38,191,9,192,109,20,82]);
      round('#303339',23,60,23);round('#282b2f',191,59,50);round('#60656b',191,59,44,2);
      round('#1b1e22',191,59,36);round('#606469',191,59,21,6);
      round('#b6b5b4',191,59,7);path('#777c82',[24,53,137,48],4)
    });
    slot('plain',512,384,128,128,4,(w,h)=>fill('#ffffff',0,0,w,h));
    slot('paint',640,384,128,128,43,(w,h)=>fill('#ffffff',0,0,w,h));
    slot('chrome',768,384,128,128,175,(w,h)=>fill('#ffffff',0,0,w,h));
    slot('glass',896,384,256,128,88,(w,h)=>{
      fill(grad(0,0,0,h,[[0,'#1b252b'],[.11,'#35424a'],[.7,'#1a2631'],[1,'#131d23']]),0,0,w,h);
      for(const x of [0,w-4])fill('#191e24',x,0,4,h);
      fill('#0f1416',0,h-10,w,10);
      fill('#101315',0,0,w,8);
      for(let x of [49,191]){ round('#0e1821',x,76,15,0,1.25);round('#101923',x,108,32,0,.65) }
      fill('#111820',99,15,47,10);fill('#111820',121,5,4,10)
    });
    // Coats of paint and glazing on the side profile, including door channels and handles.
    slot('doors',1152,0,896,256,42,(w,h)=>{
      c.scale(w/888,h/248);
      fill(grad(0,0,0,248,[[0,'#bbbfc3'],[.02,'#ffffff'],[.22,'#f8f8f8'],[.25,'#d4d7da'],[.60,'#cccccc'],[.85,'#d3d5d7'],[.89,'#edeff0'],[.98,'#a4a8aa'],[1,'#7f8287']]),0,0,888,248);
      for(const x of [20,424,839]){
        path('#2728299c',[x,0,x+2,79,x+7,155,x+5,218],2.3);
        path('#ffffff88',[x+3,0,x+6,150,x+6,218],1.4);
      }
      for(const x of [94,498]){
        round('#71767999',x,39,34,0,.32);fill('#848586',x-23,36,46,7);fill('#d4d7da',x-22,36,44,4);
      }
      fill('#3e4045',0,239,888,9);fill('#777d80',0,238,888,1)
    });
    slot('sideglass',1152,256,896,256,79,(w,h)=>{
      c.scale(w/888,h/248);
      fill(grad(0,0,0,248,[[0,'#1b222a'],[.10,'#35414a'],[.47,'#29323c'],[.98,'#192125']]),0,0,888,248);
      for(const x of [210,674]){
        round('#151d2259',x,172,54,0,1.2);round('#1f262ab4',x+2,221,90,0,.58)
      }
      fill('#191c21',0,0,888,14);fill('#101316',0,229,888,14);
      path('#191c21',[0,0,81,0,49,236,0,243]);
      path('#15181b',[389,0,426,0,447,244,406,244]);path('#42494b',[399,0,412,230],2);
      path('#1b2024',[862,0,888,0,888,244,818,244]);
      path('#0c0d0f',[193,0,206,230],9);fill('#939fa3',0,239,888,9);fill('#d4dadd',0,239,888,2)
    });
    function bumper(rear,w,h){
      c.scale(w/696,h/248);
      if(rear){
        for(let s of [1,-1]){
          c.save();if(s===-1){c.translate(696,0);c.scale(-1,1)}
          path('#591113',[0,14,231,23,208,80,0,69]);
          path('#a11718',[0,19,220,28,205,72,0,64]);path('#ee4937',[3,25,197,35,184,55,0,46],6);
          path('#e8e4de',[110,56,190,57,185,66,100,64]);fill('#991410',22,208,69,12);
          c.restore()
        }
        fill('#1e2429',55,231,586,17);path('#a5a9ae',[140,140,556,140],4);
        round('#8b9196',348,41,12);round('#42454b',348,41,7)
      }else{
        path('#262b32',[100,17,596,17,536,167,160,167]);
        path('#0d1014',[118,25,578,25,528,156,168,156]);
        for(let i=0;i<13;i++)path(i%2?'#484f56':'#656c72',[121+i*4,32+i*9,575-i*4,32+i*9],2.7);
        path('#aeb5ba',[108,17,588,17,536,167,160,167,108,17],6);
        for(let s of [1,-1]){
          c.save();if(s===-1){c.translate(696,0);c.scale(-1,1)}
          path('#252b32',[0,7,153,16,168,80,0,79]);path(grad(0,12,0,64,[[0,'#697886'],[.56,'#9dacbe'],[.85,'#ccd5de'],[1,'#6a7683']]),[0,16,136,24,156,66,0,63]);
          for(const x of [40,89]){round('#343b41',x,42,19);round('#ccd4dd',x,42,16);round('#3b454e',x,42,13);round('#7a8a99',x,44,10);round('#d9edf9',x-3,36,5,0,.46)}
          path('#e5f1fb',[1,23,113,28,139,49],4);path('#dce5ed',[3,55,127,59,142,38],5);
          path('#292d35',[7,137,84,144,122,211,4,207]);path('#c0c6ce',[24,157,72,163],6);
          c.restore()
        }
        fill('#1b1e23',105,191,486,38);fill('#3c4047',135,199,426,5);fill('#303338',135,211,426,4);
        round('#c0c4c6',348,45,19);round('#363d41',348,45,14);round('#c2c6cb',348,45,7,3)
      }

    }
    const regs=['津A·6R329','津C·N8Q17','津B·0K893','津E·D62513','津F·R2K56','津C·509R6','津A·D20662'];
    for(let i=0;i<7;i++)slot('reg'+i,704+192*i,896,192,72,17,(w,h)=>{
      const ev=i===3||i===6;
      fill(ev?grad(0,0,0,h,[[0,'#eef5e5'],[1,'#52be65']]):'#235792',0,0,w,h);
      c.strokeStyle=ev?'#283c30':'#cbd7dd';c.lineWidth=1.8;c.strokeRect(4,4,w-8,h-8);
      text(regs[i],w*.5,h*.52,ev?28:32,ev?'#1f3328':'#e6e8ed')
    });
    slot('front',0,512,704,256,45,(w,h)=>bumper(false,w,h));
    slot('rear',0,768,704,256,38,(w,h)=>bumper(true,w,h));
    slot('flag',704,512,160,384,3,(w,h)=>{
      fill(grad(0,0,w,h,[[0,'#30628e'],[.7,'#74adbf'],[1,'#99c2c5']]),0,0,w,h);
      for(let j=0;j<20;j++)path('#eef3f329',[0,321+j*4,77,291+j*4,w,315+j*4],1.2);
      round('#f1f3eb',w*.5,42,26,2);round('#f1f3eb',w*.5,42,21,1);
      path('#f2f1e9',[w*.5,52,w*.5,29],3);path('#f2f1e9',[w*.5-10,32,w*.5+10,32],2);
      Array.from('天津中医药大学').forEach((a,i)=>text(a,w*.5,94+i*30,23,'#f7f5e9'))
    });
    slot('grain',864,512,704,128,8,(w,h)=>{
      fill('#ebdfd4',0,0,w,h);
      for(let j=0;j<190;j++){
        const py=rand()*h,x=rand()*w-120;
        path(j%3?'#5c4c3b25':'#ffffff53',[x,py,x+70,py-2,x+171,py+1,x+280,py+rand()*2],rand()*1.7)
      }
      for(const a of [.15,.85])for(const b of [.23,.77]){round('#302f2e',w*a,h*b,2.5);round('#afaba5',w*a,h*b,1.9)}
    });
    slot('footing',864,640,384,256,3,(w,h)=>{
      fill('#cec9c0',0,0,w,h);
      for(let j=0;j<6900;j++){
        fill(j%3?'#2d2c2d25':'#ffffff5e',rand()*w,rand()*h,rand()*3,rand()*3)
      }
    });
    slot('jersey',1248,640,320,256,3,(w,h)=>{
      fill(grad(0,0,0,h,[[0,'#ededec'],[.12,'#fcfcfc'],[.54,'#eaecec'],[.86,'#c7c9cc'],[.96,'#e1e3e3'],[1,'#939697']]),0,0,w,h);
      for(let i=0;i<8;i++){
        let y=120+rand()*100;
        path('#32383d15',[0,y,117+rand()*115,y-15,0,y+7]);
        path('#2d333724',[w,y,157+rand()*80,y+10,w,y+4]);
      }
      round('#46464677',w/2,-8,37,8,.75);
      round('#40404355',w/2,-8,34,4,.75);
    });
    slot('face',1568,512,240,256,4,(w,h)=>{
      c.scale(w/232,h/248);
      fill(grad(0,0,4,248,[[0,'#935f47'],[.25,'#d2a182'],[.59,'#d6a387'],[.92,'#c98e75'],[1,'#966550']]),0,0,232,248);
      for(let l of [1,-1]){
        c.save();c.translate(116,0);c.scale(l,1);
        path('#51392e9c',[17,89,47,82,69,88,49,88,20,95]);round('#a16b552c',42,106,28,0,.5);
        path('#d8b7a3',[23,108,41,103,60,106,45,112]);path('#493830',[23,108,42,102,61,105,43,105]);round('#36251f',41,107,3.8);round('#d4b8aa',39,106,1.1);
        path('#e2ba9b',[23,119,51,118,25,122]);round('#bc78691b',62,140,28,0,.69);
        path('#784b3c6b',[7,117,6,125,17,145,8,148]);
        c.restore()
      }
      path('#6f4138ae',[100,146,115,148,132,146,117,153]);path('#80453d',[87,180,112,176,119,177,142,179,114,183]);
      path('#b36c5f',[93,181,137,180,117,188]);
      path('#221c1b',[0,0,232,0,232,117,207,96,189,43,130,38,95,60,113,36,55,50,33,88,19,122,0,131]);
      round('#e5b0905c',116,123,4,0,3.5);
    });
    slot('bag',1808,512,240,256,4,(w,h)=>{
      fill('#fafaf7',0,0,w,h);fill('#cbcfcf',0,124,w,124);
      path('#494c51',[4,159,61,153,232,159],4);
      fill('#707782',112,83,10,26);fill('#747978',32,159,6,17);
      fill('#a09b91',97,59,40,31)
    });
    slot('sneaker',1568,768,256,128,2,(w,h)=>{
      fill('#f1f0eb',0,0,w,h);fill('#d5d4ce',0,h-29,w,29);fill('#45484a',0,h-5,w,5);
      path('#555b62',[18,17,92,55,205,33,100,72]);
      for(let i=0;i<4;i++)path('#9d9fa1',[110+i*15,0,86+i*15,30],4)
    });
    slot('lantern',1824,768,224,128,5,(w,h)=>{
      fill(grad(0,0,w,0,[[0,'#736e66'],[.13,'#c0bbad'],[.77,'#dfdcd0'],[1,'#757269']]),0,0,w,h);
      fill('#222322',0,0,14,h);fill('#252626',w-14,0,14,h);
      fill('#383735',0,0,w,8);fill('#313333',0,h-9,w,9)
    });
    const map=new T.CanvasTexture(canvas),specularMap=new T.CanvasTexture(mirror);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    // A softened reflected horizon on the windows moves with the viewer.
    const cube=[];
    for(let i=0;i<6;i++){
      const side=paper(128,128),k=side.getContext('2d');
      if(i===2||i===3){k.fillStyle=i===2?'#87a8c6':'#504f4e';k.fillRect(0,0,128,128)}
      else{
        const g=k.createLinearGradient(0,0,0,128);
        for(const [v,col] of [[0,'#87a8c6'],[.38,'#b8cbd8'],[.49,'#dfe3dd'],[.50,'#697564'],[.57,'#3b4945'],[1,'#504f4e']])g.addColorStop(v,col);
        k.fillStyle=g;k.fillRect(0,0,128,128);
        for(let a=0;a<128;a+=24){
          const y=43+rand()*12;
          k.fillStyle='#775347a1';k.fillRect(a,y,22,63-y);k.fillStyle='#dccbb688';k.fillRect(a,y,22,2);
          k.fillStyle='#303c4199';for(let j=0;j<4;j++)for(let f=0;f<3;f++)k.fillRect(a+2+j*5,y+3+f*4,2.4,2.9)
        }
        for(let a=1;a<128;a+=5){
          k.fillStyle=a%3===0?'#394944ba':'#34493b9a';
          const r=rand()*6+3;k.beginPath();k.arc(a,62+rand()*5,r,0,tau);k.fill()
        }
        k.save();k.filter='blur(1.3px)';k.drawImage(side,0,0);k.restore()
      }cube.push(side)
    }
    const envMap=new T.CubeTexture(cube);envMap.colorSpace=T.SRGBColorSpace;envMap.needsUpdate=true;
    const material=new T.MeshPhongMaterial({map,specularMap,envMap,combine:T.MixOperation,reflectivity:.40,specular:0x797b7e,shininess:54,vertexColors:true,side:T.DoubleSide,alphaTest:.34});
    material.name='Campus street materials';return material
  }
  const uvQuad=[[0,0],[1,0],[1,1],[0,1]],colors=new Map();
  function colorAt(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
  function sculpt(type,key,close=false,aerial=false){
    const P=[],N=[],C=[],UV=[];
    function patch(p,col,tex='plain',uv=uvQuad,normal,shade){
      const f=unit(cross(sub(p[1],p[0]),sub(p[2],p[0]))),color=colorAt(col),rect=slots[tex];
      const backwards=normal && dot(f,normal[0])<0;
      const seq=p.length===4?(backwards?[0,2,1,0,3,2]:[0,1,2,0,2,3]):(backwards?[0,2,1]:[0,1,2]);
      for(let j of seq){
        const m=shade?shade[j]:1;
        P.push(...p[j]);N.push(...(normal?normal[j]:f));C.push(color.r*m,color.g*m,color.b*m);
        if(tex==='plain'||tex==='paint'||tex==='chrome')UV.push(rect[0]+.5*rect[2],1-rect[1]-.5*rect[3]);
        else UV.push(rect[0]+uv[j][0]*rect[2],1-rect[1]-uv[j][1]*rect[3])
      }
    }
    const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
    function slab(x,y,z,w,h,d,c,tex='plain',under=true,top=tex){
      const a=x-w/2,b=x+w/2,q=y-h/2,r=y+h/2,u=z-d/2,v=z+d/2;
      patch([[a,r,u],[b,r,u],[b,r,v],[a,r,v]],c,top);
      if(under)patch([[a,q,v],[b,q,v],[b,q,u],[a,q,u]],c,tex,uvQuad,null,[.67,.67,.67,.67]);
      for(let t of [u,v])patch([[a,r,t],[b,r,t],[b,q,t],[a,q,t]],c,tex,uvQuad,null,[.83,.83,.62,.62]);
      for(let t of [a,b])patch([[t,r,u],[t,r,v],[t,q,v],[t,q,u]],c,tex,uvQuad,null,[.9,.9,.72,.72]);
    }
    function rod(a,b,ra,rb,c,n=5,cap=false,tex='plain',rotate=0){
      const dir=unit(sub(b,a)),u=unit(cross(dir,Math.abs(dir[1])>.86?[0,0,1]:[0,1,0])),v=cross(dir,u);
      const at=t=>add(mul(u,Math.cos(t)),mul(v,Math.sin(t)));
      const all=[...Array(n)].map((_,j)=>at(j*tau/n+rotate));
      const A=all.map(r=>add(a,mul(r,ra))), B=all.map(r=>add(b,mul(r,rb)));
      const dn=(ra-rb)/Math.hypot(...sub(b,a)),norm=all.map(r=>unit(add(r,mul(dir,dn))));
      for(let i=0;i<n;i++){
        const j=(i+1)%n;patch([B[i],B[j],A[j],A[i]],c,tex,uvQuad,[norm[i],norm[j],norm[j],norm[i]],[1,1,.85,.85])
      }
      if(cap)for(let i=1;i<n-1;i++){
        patch([A[0],A[i],A[i+1]],c,tex);patch([B[0],B[i+1],B[i]],c,tex)
      }
    }
    function loop(row,n,off=0){
      const [x,y,z,rx,rz]=row;
      return [...Array(n)].map((_,i)=>[x+rx*Math.sin(off+i*tau/n),y,z+rz*Math.cos(off+i*tau/n)])
    }
    function band(lo,hi,n,c,tex='plain',off=0,mode=0,twist=0){
      const A=loop(lo,n,off),B=loop(hi,n,off+twist),norm=[];
      for(let i=0;i<n;i++){
        const a=add(A[(i+n-1)%n],B[(i+n-1)%n]),b=add(A[(i+1)%n],B[(i+1)%n]);
        norm.push(unit(cross(sub(b,a),sub(B[i],A[i]))))
      }
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        let tile=tex,uv=uvQuad;
        if(typeof tex==='function'){const parts=tex(i);tile=parts[0];uv=parts[1]||uv}
        patch([B[i],B[j],A[j],A[i]],c,tile,uv,mode===1?null:[norm[i],norm[j],norm[j],norm[i]],[1,1,.83,.83])
      }
    }
    function lid(row,n,c,tex='plain',off=0){
      const pts=loop(row,n,off);
      for(let i=1;i<n-1;i++)patch([pts[0],pts[i],pts[i+1]],c,tex)
    }

    // Smooth grids used only within a few dozen metres of the viewer.
    function grid(rows,wrap,swatch,uvs,shade,flat=false){
      const m=rows.length,n=rows[0].length;
      const normal=rows.map((row,i)=>row.map((p,j)=>{
        const h=sub(rows[Math.min(i+1,m-1)][j],rows[Math.max(i-1,0)][j]);
        const l=sub(row[wrap?(j+1)%n:Math.min(j+1,n-1)],row[wrap?(j+n-1)%n:Math.max(j-1,0)]);
        return unit(cross(h,l))
      }));
      for(let i=0;i<m-1;i++)for(let j=0;j<(wrap?n:n-1);j++){
        let k=(j+1)%n;
        const verts=[rows[i][j],rows[i][k],rows[i+1][k],rows[i+1][j]];
        const norm=flat?null:[normal[i][j],normal[i][k],normal[i+1][k],normal[i+1][j]];
        const [col,tex]=typeof swatch==='function'?swatch(i,j):swatch;
        const corners=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]];
        patch(verts,col,tex||'plain',uvs?corners.map(([a,b])=>uvs(a,b,i,j)):uvQuad,norm,shade?corners.map(([a,b])=>shade(a,b%n)):null)
      }
    }
    function surface(profile,n,swatch,uvs,shade,extra){
      const gridPts=profile.map(([x,y,z,rx,rz,yaw=0],i)=>Array.from({length:n},(_,j)=>{
        const a=tau*j/n,s=Math.sin(a)*rx,c=Math.cos(a)*rz;
        const pt=[x+s*Math.cos(yaw)+c*Math.sin(yaw),y,z+c*Math.cos(yaw)-s*Math.sin(yaw)];
        return extra?extra(pt,i,j,a):pt
      }));
      grid(gridPts,true,swatch,uvs,shade);return gridPts
    }
    function blob(pos,radius,col,n=8){
      const [x,y,z]=pos,[a,b,c]=radius;
      surface([-.999,-.81,-.44,.0,.44,.81,.999].map(u=>[x,y+u*b,z,Math.sqrt(1-u*u)*a,Math.sqrt(1-u*u)*c]),n,[col])
    }
    function link(A,B,profile,col,n=7){
      const axis=unit(sub(B,A)),dir=unit(cross(axis,Math.abs(axis[0])<.87?[1,0,0]:[0,0,1])),dir2=cross(axis,dir);
      const points=profile.map(([f,w,d=w])=>Array.from({length:n},(_,j)=>{
        const a=tau*j/n;
        return add(add(A,mul(sub(B,A),f)),add(mul(dir,w*Math.cos(a)),mul(dir2,d*Math.sin(a))))
      }));
      grid(points,true,[col],null,(i,j)=>.91+.08*Math.sin(i/(points.length-1)*Math.PI))
    }

    function closePedestrian(k,shirt,trousers,bag,skin,hair,step,sign,slim,pack){
      const unitSize=slim?.92:1, headAngle=(k%3-1)*.34, poised=k===5||k===8||k===3;
      const yTwist=.122*sign, shift=step*.14, collarZ=.057;
      const wave=(a,b)=>Math.sin(a*7+b*1.72)+.4*Math.cos(a*4-b*1.24);
      const n=14;
      const hem=[
        [.883,.195,.149,.007],[.889,.201,.152,.008],[.908,.202,.152,.009],[.935,.184,.131,.012],
        [.963,.189,.129,.014],[.989,.18,.125,.015],[1.028,.187,.134,.021],[1.09,.169,.123,.025],
        [1.19,.176,.129,.029],[1.275,.194,.141,.032],[1.322,.207,.140,.035],[1.379,.218,.133,.04],
        [1.414,.217,.11,.041],[1.446,.167,.093,.044],[1.477,.084,.071,.05],[1.483,.075,.069,.051]
      ].map(([y,rx,rz,z],i)=>[0,y,z,rx*unitSize,rz*(slim?.936:1),-yTwist*(.6-1.6*i/15)]);
      surface(hem,n,(i,j)=>[shirt,j<=3||j>=n-4?'jersey':'plain'],(i,j,ii,jj)=>[(jj>=n-4?j-n:j)/8+.5,1-i/(hem.length-1)],
        (i,j)=>[.5,.75,.9,.82,.95,.8,1,.97,.99,.96,1,.995,.972,1,.75,.48][i],
        ([x,y,z],i,j,a)=>{
          const u=wave(a,i)*.004*(1-i/17),w=Math.sin(a*3+1)*.009;
          return [x+u*Math.sin(a),y+w*(1-i/15),z+u*Math.cos(a)]
        });
      lid(hem[0],14,shirt);
      link([0,1.43,.05],[0,1.61,.066],[[0,.079],[.26,.065],[.61,.052],[1,.055]],skin,10);
      // A sloped shoulder seam and narrow knitted collar.
      surface([[0,1.466,.053,.088,.081,yTwist],[0,1.489,.054,.072,.069,yTwist],[0,1.486,.054,.061,.061,yTwist]],12,[shirt],null,i=>[.73,.94,.46][i]);
      // Face and hair share an oval section. Cheek, lip, and nasal relief follow the UV portrait.
      const headData=[
        [1.532,.025,.025,.126,.984],[1.543,.048,.052,.109,.927],[1.56,.068,.084,.086,.847],
        [1.574,.081,.093,.079,.757],[1.582,.084,.098,.077,.71],[1.594,.087,.102,.073,.636],
        [1.604,.089,.104,.072,.593],[1.627,.093,.106,.066,.497],[1.645,.095,.105,.063,.409],
        [1.66,.096,.107,.061,.34],[1.691,.093,.104,.057,.206],[1.704,.092,.103,.057,.139],
        [1.73,.084,.094,.051,.035]
      ];
      const fn=20;
      const facePt=(x,y,z)=>[x*Math.cos(headAngle)+z*Math.sin(headAngle),y,.065+z*Math.cos(headAngle)-x*Math.sin(headAngle)];
      const hairBase=headData.map(([y,rx,rz,z])=>[0,y,z,rx,rz,0]);
      surface(hairBase,fn,(i,j)=>{
        if(j<4||j>=fn-4)return [0xffffff,'face'];
        if(j===4||j===15)return [i>7?hair:skin];
        return [i>=3||slim?hair:skin]
      },(i,j,ii,jj)=>[(jj>=fn-4?j-fn:j)/8+.5,headData[i][4]],(i,j)=>i<1?.5:i<3?.85:1,
        ([x,y,z],i,j,a)=>{
          const center=Math.pow(Math.max(Math.cos(a),0),8);
          const bump=[0,.003,.001,.004,.001,.016,.019,.011,.002,.006,.003,0,0][i]*center;
          const eye= i===8?.005*Math.sin(a*4)**2:0;
          return facePt(x,y,z-.065+bump-eye)
        });
      const cap=[
        [1.673,.094,.108,.056],[1.7,.1,.113,.054],[1.731,.093,.104,.054],
        [1.758,.075,.086,.051],[1.772,.043,.052,.043],[1.776,.004,.004,.043]
      ].map(([y,rx,rz,z])=>[0,y,z,rx,rz]);
      surface(cap,16,[hair],null,(i,j)=>.88+.12*Math.sin(j*3),([x,y,z],i,j,a)=>{
        const h=Math.max(0,Math.cos(a));const extra=i===0?(.017-.012*(k%3))*h-.088*(1-h)+(.012*Math.sin(5*a+k)+.008*Math.cos(a*4-k)):.005*Math.cos(a*4+k);
        return facePt(x*(1+Math.sin(7*a)*.017),y+extra+.007*Math.cos(3*a+i*.2+k),z-.065)
      });
      for(let s of [-1,1])blob(facePt(.091*s,1.621,-.011),[.012,.025,.015],skin,6);
      if(slim&&k%3!==1){
        const p=facePt(0,1.674,-.091);
        link(p,[.012*sign,1.548,-.077],[[0,.048],[.25,.04],[.44,.047],[1,.051]],hair,8);
        link([.012*sign,1.548,-.077],[.04*sign,1.374,-.11],[[0,.051],[.5,.041],[.89,.029],[1,.004]],hair,8)
      }
      if(slim&&k%3===1){
        const back=[
          [0,1.696,.044,.097,.118],[0,1.588,.015,.109,.10],[.011*sign,1.493,.001,.121,.094],[.013*sign,1.407,-.014,.134,.088]
        ].map(([x,y,z,w,d],i)=>Array.from({length:15},(_,j)=>{
          const a=Math.PI*(.34+1.32*j/14);
          return [x+w*Math.sin(a),y+.008*Math.cos(a*11+k),z+d*Math.cos(a)]
        })); grid(back,false,[hair],null,(i,j)=>.85+.22*Math.sin(5*j))
      }
      if(k===1||k===8||k===9){
        for(let s of [-1,1]){
          let last;
          for(let i=0;i<=10;i++){
            const t=tau*i/10, p=facePt(s*(.04+Math.cos(t)*.03),1.643+.018*Math.sin(t),.11-.014*Math.cos(t));
            if(last) rod(last,p,.0018,.0018,0x353639,3);last=p
          }
          rod(facePt(.068*s,1.649,.095),facePt(.097*s,1.644,0),.002,.002,0x333333,3)
        }
        rod(facePt(-.011,1.648,.111),facePt(.011,1.648,.111),.0017,.0017,0x363639,3)
      }
      for(let s of [-1,1]){
        const d=sign*s,walk=d*step, x=s*unitSize;
        const leg=[
          [.081,.054,.061,.0],[.111,.063,.072,.03],[.136,.069,.074,.06],[.171,.062,.07,.092],
          [.271,.065,.067,.215],[.371,.077,.074,.327],[.439,.067,.072,.423],[.466,.072,.081,.456],
          [.479,.07,.073,.478],[.515,.076,.079,.51],[.589,.081,.084,.597],[.729,.094,.093,.768],
          [.848,.099,.094,.92],[.919,.090,.079,1]
        ].map(([y,rx,rz,f],i)=>{
          const z=walk*(1-f)+d*shift*f+.041*Math.sin(Math.PI*f);
          return [x*(.111-.026*f),y+(1-f)*Math.max(0,-walk*.133),z,rx*unitSize,rz,0]
        });
        surface(leg,9,[trousers],null,(i,j)=>[.39,.82,.94,.79,.96,1,.91,.98,.89,1,.98,.925,.89,.73][i],
          ([a,b,c],i,j,t)=>[a+.002*Math.cos(3*t+i),b+.006*Math.sin(2*t+i*.4),c+.0012*wave(t,i)]);
        const sx=x*.111,dy=Math.max(0,-walk*.141);
        const shoeRows=[[-.071,.021,.118,.015],[-.053,.052,.135,.009],[.018,.055,.129,.005],[.069,.053,.094,.005],[.145,.059,.069,.008],[.188,.042,.053,.014],[.207,.014,.042,.02]];
        const basePt=(z,y,a)=>[sx+a,y+dy*(.204-z)/.275,walk+z];
        const rings=shoeRows.map(([z,w,h,b])=>[[-w,b],[-w,.032+b],[-w*.92,.038+h*.35],[-w*.62,h],[0,h+.004],[w*.62,h],[w*.92,.038+h*.35],[w,.032+b],[w,b],[0,b-.001]].map(([u,y])=>basePt(z,y,u)));
        const shoeC=k===1||k===9?0x47494c:0xf2eee8;
        grid(rings,true,(i,j)=>j===0||j===7?[0xe6e1d7]:(j===1||j===6)?[shoeC,'sneaker']:j>=8?[0x4a4b4d]:[shoeC],
          (i,j,ii,jj)=>[i/(rings.length-1),jj===1?2-j:j-6]);
        for(let i=1;i<9;i++){
          patch([rings[0][0],rings[0][i],rings[0][i+1]],shoeC);patch([rings[6][0],rings[6][i],rings[6][i+1]],shoeC)
        }
        for(let i=0;i<4;i++){const f=i/4,z=.022+.061*f;
          rod(basePt(z,.133-.038*f,-.035),basePt(z+.004,.133-.038*f,.035),.0032,.0032,0xdfded9,3)
        }
        const arm=[x*.167,1.374,.032-d*shift], elbow=[x*.241,1.127,.043-walk*.51];
        const phone=poised&&d<0;
        const wrist=phone?[x*.174,1.274,.329]:[x*.235,.891+Math.max(0,-walk*.43),.106-.94*walk];
        const uniform=k%3===1;
        link(arm,elbow,[[-.267,.011],[-.20,.06],[-.09,.079],[.14,.078],[.52,.07],[.631,.076],[.675,.075],[.687,.049]],shirt,9);
        link(arm,elbow,[[.54,.06],[.72,.055],[.85,.049],[1.03,.047]],uniform?shirt:skin);
        link(elbow,wrist,[[-.112,.022],[-.01,.047],[.21,.049],[.53,.042],[.83,.033],[1.05,.029]],uniform?shirt:skin,8);
        const finger=add(wrist,phone?[-x*.052,.049,.067]:[-.01*x,-.106,.037-.104*walk]);
        link(wrist,finger,[[.0,.029,.024],[.27,.042,.023],[.62,.038,.025],[1,.018,.014],[1.08,.007]],skin,8);
        if(phone){
          slab(finger[0]-.028*x,finger[1]+.025,finger[2]-.01,.07,.138,.011,0x2a2a2c,'paint')
        }
        if(pack){
          const path=[[.172,1.095,.035],[.15,1.175,.113],[.105,1.307,.164],[.103,1.385,.164],[.102,1.42,.146],[.104,1.449,.131],[.104,1.465,.074],[.109,1.461,.017],[.11,1.436,-.064],[.112,1.38,-.13]];
          const sides=path.map(([a,b,c],i)=>[-.021,.021].map(w=>[x*(a+w),b-(i>=5&&i<=8?w*.37:0),c-w*(i<2?1:i<5?.45:i>7?-.32:0)]));
          grid(sides,false,[bag]);rod(sides[2][0],sides[2][1],.005,.005,0x787777,4)
        }
      }
      if(pack){
        const backpack=[[.958,.037,.023],[.967,.127,.072],[1.004,.152,.093],[1.05,.151,.093],[1.19,.146,.094],[1.33,.137,.085],[1.392,.119,.074],[1.414,.071,.053],[1.418,.01,.007]].map(([y,w,h],i)=>[0,y,-.149+(y-1)*.027,w*unitSize,h]);
        surface(backpack,12,(i,j)=>[bag,j>=4&&j<=7?'bag':'plain'],(i,j)=>[(j-4)*.25,1-i/8],(i,j)=>i===1||i===4?.65:1);
        
        rod([-.102,1.2,-.234],[.102,1.2,-.234],.006,.006,0x232627,3)
      }
    }

    function closeSedan(k,paint){
      const black=0x1a1e22,tire=0x171a1d,chrome=0xc4c7c9;
      const wheelbase=1.365;
      function station(z){
        const f=Math.abs(z),s=Math.max(0,(f-1.42)/.88);
        const w=.923-.015*(f/2.3)**2-.037*s*s-.178*s**10;
        const h=.892-.034*z-.132*(z>0?1:.7)*s**2-.013*s**9;
        let delta=Math.abs(f-wheelbase),sill=.157+.059*s**2;
        if(delta<.382)sill=.335+Math.sqrt(.382**2-delta**2);
        else if(delta<.398)sill+=(.335-sill)*(.398-delta)/.016;
        const wheel=delta<.39;
        return {z,w,h,sill,wheel}
      }
      function flank(z,sign){
        const {w,h,sill,wheel}=station(z);
        const rise=h-sill;
        const t=Math.max(0,Math.min(1,(.465-Math.abs(Math.abs(z)-wheelbase))/.076));
        const values=[
          [w-.079+.051*t,sill],[w-.052+.051*t,sill+.04*rise],
          [w-.032+.033*t,sill+.095*rise],[w-.043+.042*t,sill+.172*rise],
          [w-.014+.016*t,sill+.60*rise],[w+.003,sill+.79*rise],
          [w-.002,sill+.848*rise],[w-.009,sill+.864*rise],
          [w-.035,h-.036*rise],[w-.084,h]
        ];
        return values.map(([x,y])=>[x*sign,y,z])
      }
      const rearZ=k===4?-1.59:-1.492,frontZ=1.202;
      const mix=(a,b,t)=>add(a,mul(sub(b,a),t));
      const zlist=[-2.30,-2.26,-2.21,-2.135,-2.01,-1.91,-1.836,-1.763];
      for(let j=0;j<=12;j++)zlist.push(-wheelbase-.382*Math.cos(j*Math.PI/12));
      zlist.push(-.967,-.898,-.722,-.28,0);
      zlist.push(...zlist.slice(0,-1).reverse().map(v=>-v));
      zlist.push(rearZ,frontZ);zlist.sort((a,b)=>a-b);
      for(const sign of [-1,1]){
        const rows=zlist.map(z=>flank(z,sign));
        grid(rows,false,(i,j)=>[paint,Math.abs((zlist[i]+zlist[i+1])*.5)<=.967&&j<7?'doors':'paint'],
          (i,j)=>[(zlist[i]+.967)/1.934,[1,.97,.90,.82,.345,.095,0,0,0,0][j]],
          (i,j)=>[.35,.67,.91,.77,.94,1,.95,.94,1,1][j]);
        for(let z of [-wheelbase,wheelbase]){
          const arch=rows.filter(row=>Math.abs(row[0][2]-z)<.401).map(row=>{
            const [px,y,pz]=row[0];
            return [[px,y,pz],[sign*.894,y+.004,pz],[sign*.672,y+.012,pz]]
          });
          grid(arch,false,(i,j)=>[j===0?paint:0x111215],null,()=>.5);
          for(let i=0;i<arch.length-1;i++){
            const l=arch[i][2],r=arch[i+1][2];patch([l,r,[r[0],.177,r[2]],[l[0],.177,l[2]]],black)
          }
          const axle=.337,near=sign*.899;
          const pp=(r,x,t)=>[x*sign,axle+r*Math.cos(t),z+r*Math.sin(t)];
          const tireSections=[[.233,.895],[.282,.907],[.306,.903],[.333,.876],[.335,.729],[.31,.71]];
          grid(tireSections.map(([r,x])=>Array.from({length:24},(_,j)=>pp(r,x,tau*j/24))),true,
            (i,j)=>i<3?[0xffffff,'tire']:[tire],(i,j,ii)=>{
              const a=tau*j/24,r=tireSections[i][0]/(.671);
              return ii<3?[.5+Math.sin(a)*r,.5-Math.cos(a)*r]:[.5,.5]
            });
          for(let i=0;i<24;i++){
            const a=tau*i/24,b=a+tau/24;
            patch([[near,axle,z],pp(.238,.896,a),pp(.238,.896,b)],0xffffff,'tire',
              [[.5,.5],[.5+.352*Math.sin(a),.5-.352*Math.cos(a)],[.5+.352*Math.sin(b),.5-.352*Math.cos(b)]]);
            patch([pp(.242,.899,a),pp(.242,.899,b),pp(.222,.903,b),pp(.222,.903,a)],0xbec4c7,'chrome')
          }
        }
        const trim=Array.from({length:10},(_,i)=>{
          const z=-.923+i*.204;
          return [[sign*.887,.192,z],[sign*.887,.204,z]]
        });grid(trim,false,[0x7d8184,'chrome'])
      }
      // Curved front and rear bumpers wrap around each corner along the shoulder.
      function endPoint(z,u,j,extra=0){
        const sign=Math.sign(z),[w,y]=flank(z,1)[j];
        const e=1-u*u;
        return [w*u,y+.032*e*Math.min(1,j/6),z+sign*(.09*e+extra)]
      }
      for(let s of [-1,1]){
        const z=2.30*s;
        const end=(off)=>Array.from({length:10},(_,j)=>Array.from({length:17},(_,i)=>endPoint(z,-1+i/8,j,off)));
        grid(end(0),false,[paint,'paint'],null,(i,j)=>[.42,.65,.76,.9,1,1,1,1,1,1][i]);
        grid(end(.004).slice(0,9),false,[0xffffff,s===1?'front':'rear'],(i,j)=>[s===1?j/16:1-j/16,[1,.94,.87,.80,.36,.19,.15,.13,.0][i]]);
        for(const sign of [-1,1]){
          const wing=[2.30,2.26,2.21,2.135,2.01,1.91].map((f,i)=>{
            const rw=flank(f*s,sign),width=1-.94*(i/5)**2;
            const edge=[mix(rw[7],rw[8],.72),rw[7],rw[6],rw[5],mix(rw[5],rw[4],.68)];
            return edge.map((pt,j)=>{
              const q=mix(rw[6],pt,width);
              return add(q,[sign*(.007+(.006*(1-width))),.0,i===0?s*.003:0])
            })
          });
          grid(wing,false,(i,j)=>[s<0?[0x921523,0xc01a23,0xba1b23,0x65101b][j]:[0xe0e9ed,0xadb7bd,0x86939d,0x4e5e67][j],s<0?'paint':'chrome'])
        }
        const pz=s*2.40,py=mix(endPoint(z,0,4),endPoint(z,0,3),s===1?.286:.23)[1];
        patch([[-.207,py+.063,pz],[.207,py+.063,pz],[.207,py-.063,pz],[-.207,py-.063,pz]],0xffffff,'reg'+k,s>0?uvQuad:rect(1,0,0,1));
      }
      const hoodPt=(z,u)=>{
        const {w,h}=station(z),t=Math.max(0,(Math.abs(z)-1.9)/.40);
        return [(w-.084)*u,h+.032*(1-u*u),z+.09*Math.sign(z)*(1-u*u)*t*t]
      };

      for(let end of [-1,1]){
        const z0=end>0?frontZ:rearZ;
        const panel=zlist.filter(z=>end*z>=end*z0).map(z=>Array.from({length:17},(_,j)=>hoodPt(z,(j-8)/8)));
        grid(panel,false,[paint,'paint']);
        for(let sign of [-1,1]){
          const joint=zlist.filter(z=>end*z>=end*z0).map(z=>{
            return [add(hoodPt(z,.83*sign),[0,.002,0]),add(hoodPt(z,.837*sign),[0,.002,0])]
          });grid(joint,false,[0x505153,'plain'])
        }
      }
      patch([[-.692,.215,-2.06],[.692,.215,-2.06],[.692,.215,2.06],[-.692,.215,2.06]],black);
      // Roof, pillars, chrome window surrounds, and curved windshield share their seams.
      const rise=k===4?.053:k===5?-.034:0;
      const roofPt=(f,u)=>{
        const t=Math.sin(Math.PI*f),rx=.582+.091*t;
        const z=-.931+(k===4?-.154:0)+(1.285+(k===4?.154:0))*f;
        const y=1.319+.108*t+.028*f+rise;
        return [u*rx,y+.043*(1-u*u),z+.068*(f*2-1)*(1-u*u)]
      };
      const n=12;
      const roof=Array.from({length:n+1},(_,i)=>Array.from({length:11},(_,j)=>roofPt(i/n,(j-5)/5)));
      grid(roof,false,[paint,'paint']);
      function sidePt(f,v,s){
        const lo=hoodPt(rearZ+(frontZ-rearZ)*f,s),hi=roofPt(f,s),a=mix(lo,hi,v);
        a[0]+=s*.031*Math.sin(Math.PI*v);return a
      }
      const paneSteps=[0,.019,.045,.089,.29,.53,.76,.887,.92,.975,1];
      for(let s of [-1,1]){
        const skin=Array.from({length:n+1},(_,i)=>paneSteps.map(v=>sidePt(i/n,v,s)));
        grid(skin,false,(i,j)=>j===0?[0x9ea5a8,'chrome']:(j===9||i===0||i===n-1)?[paint,'paint']:j===1||j===8?[0x14191d]:[0xffffff,'sideglass'],
          (i,j)=>[i/n,1-paneSteps[j]]);
        const taper=[0,.016,.034,.064,.175,.365,.50,.65,.825,.936,.966,.984,1];
        const glass=Array.from({length:paneSteps.length},(_,i)=>taper.map((t,j)=>{
          const u=t*2-1,base=hoodPt(s<0?rearZ:frontZ,u),edge=roofPt(s<0?0:1,u);
          const p=mix(base,edge,paneSteps[i]);const w=Math.sin(Math.PI*paneSteps[i]);
          p[2]+=s*.047*w*(1-u*u);p[0]+=.031*w*u;return p
        }));
        grid(glass,false,(i,j)=>j===0||j===11?[paint,'paint']:j===1||j===10||i===0||i===9?[0x121619]:[0xffffff,'glass'],
          (i,j)=>[taper[j],1-paneSteps[i]]);
        for(let f of [94/888,498/888]){
          const h=flank(-.967+f*1.934,s);
          const [x,y,z]=mix(h[5],h[4],.245);
          rod([x,y,z-.065],[x+.011*s,y+.004,z+.057],.014,.016,paint,5,true,'paint')
        }
        // Mirrors and cantilever stalks.
        rod([.812*s,.929,.659],[.969*s,.973,.61],.033,.028,black,6,true);
        const mir=Array.from({length:7},(_,i)=>{
          const a=Math.PI*(i/6-.5),x=s*(.956+.108*Math.sin(a)),r=Math.max(.04,Math.cos(a));
          return Array.from({length:9},(_,j)=>[x,.981+.056*Math.cos(tau*j/9)*r,.625+.083*Math.sin(tau*j/9)*r])
        });
        grid(mir,true,(i,j)=>j<4?[paint,'paint']:j===4||j===8?[black]:[0x455664,'chrome'])
      }
      for(let side of [-1,1]){
        const a=side<0?-.591:.023,b=a+.494;
        const glass=(u)=>[u,.913-.01*u,.99];
        rod(glass(a),glass(b),.009,.008,black,4);
        rod([a+.25,.899,1.115],glass(b-.13),.006,.006,black,4)
      }
    }

    function sedan(k){
      const paint=[0xf1f0eb,0x30353b,0xb7bdc0,0x485b69,0x756e67,0x86413e,0x535b62][k];
      if(close)return closeSedan(k,paint);
      const rubber=0x1e2022, black=0x191d21;
      // Along the shoulder, punched arches expose four independent tires.
      // Stations hold z, half width, shoulder height, and sill cutout.
      const stations=[
        [-2.30,.701,.851,.235],[-2.15,.867,.906,.17],
        [-1.77,.91,.934,.151],[-1.67,.914,.932,.557],[-1.49,.918,.927,.696],
        [-1.24,.921,.919,.696],[-1.04,.924,.91,.565],[-.96,.925,.907,.154],
        [.96,.919,.862,.154],[1.04,.919,.859,.565],[1.24,.916,.855,.696],
        [1.49,.914,.846,.696],[1.67,.91,.832,.557],[1.77,.906,.824,.154],
        [2.13,.862,.77,.167],[2.30,.714,.706,.227]
      ];
      for(let s of [-1,1]){
        const rows=stations.map(([z,x,y,h],i)=>{
          const rim=(i>1&&i<7)||(i>8&&i<14);
          const dz=i===0?-.79:i===1?-.22:i===14?.23:i===15?.77:0;
          return {
            a:[s*(x-(rim?.006:.067)),h,z],b:[s*x,y-.087,z],c:[s*(x-.084),y,z],
            na:unit([s,-.26,dz]),nb:unit([s,.182,dz]),nc:unit([s*.62,.78,dz])
          }
        });
        for(let i=0;i<rows.length-1;i++){
          const a=rows[i],b=rows[i+1];
          patch([a.b,b.b,b.a,a.a],paint,i===7?'doors':'paint',uvQuad,[a.nb,b.nb,b.na,a.na],i===7?[1,1,.89,.89]:[1,1,.58,.58]);
          patch([a.c,b.c,b.b,a.b],paint,'paint',uvQuad,[a.nc,b.nc,b.nb,a.nb],[.97,.97,1,1]);
        }
        for(const z of [-1.365,1.365]){
          const x=s*.893,co=s*.704,r=.339;
          for(let j=0;j<10;j++){
            const t=j*tau/10,g=(j+1)*tau/10;
            const p=(u,a)=>[u,.341+r*Math.cos(a),z+r*Math.sin(a)];
            const na=[0,Math.cos(t),Math.sin(t)],nb=[0,Math.cos(g),Math.sin(g)];
            patch([p(x,t),p(co,t),p(co,g),p(x,g)],rubber,'plain',uvQuad,[na,na,nb,nb])
          }
          patch([[x,.682,z-.341],[x,.682,z+.341],[x,0,z+.341],[x,0,z-.341]],0xffffff,'tire');
          const a=.733*s;
          patch([[a,.732,z-.396],[a,.732,z+.396],[a,.14,z+.396],[a,.14,z-.396]],black)
        }
        // Side mirrors with a slim dark stem and painted cap.
        const h=[s*.832,.905,.69],j=[s*1.013,.938,.617],l=[s*.978,.988,.64],a=[s*.875,.977,.733],b=[s*.92,.908,.745];
        patch([h,j,l,a],0x526372,'chrome');patch([a,l,j,b],paint,'paint');
        patch([h,a,b],black);patch([h,b,j],black);
      }
      const topPoint=(i,s)=>[s*(stations[i][1]-.084),stations[i][2],stations[i][0]];
      for(const [i,j] of [[0,1],[1,4],[9,13],[13,14],[14,15]]){
        patch([topPoint(i,-1),topPoint(i,1),topPoint(j,1),topPoint(j,-1)],paint,'paint')
      }
      for(const s of [-1,1]){
        const [z,x,y,h]=stations[s<0?0:15];
        const A=[-x,y-.087,z],B=[x,y-.087,z],C=[x-.067,h,z],D=[-x+.067,h,z];
        patch([A,B,C,D],paint,'paint');
        patch([[-x+.084,y,z],[x-.084,y,z],B,A],paint,'paint');
        patch([A,B,C,D].map(v=>add(v,[0,0,s*.005])),0xffffff,s<0?'rear':'front',s<0?rect(1,0,0,1):uvQuad);
        const pz=s*2.31,py=h+(.511*(y-.087-h));
        patch([[-.197,py+.059,pz],[.197,py+.059,pz],[.197,py-.059,pz],[-.197,py-.059,pz]],0xffffff,'reg'+k,s>0?uvQuad:rect(1,0,0,1));
        for(let f of [-1,1]){
          const i=s<0?1:14;
          const [,w,t]=stations[i];
          patch([[f*x,y-.096,z+s*.006],[f*(w+.006),t-.087,stations[i][0]],[f*(w+.002),t-.158,stations[i][0]],[f*x,y-.203,z+s*.006]],s<0?0x9d1f24:0xc2cbd4,'chrome')
        }
      }
      patch([[-.71,.19,-2.08],[.71,.19,-2.08],[.71,.19,2.08],[-.71,.19,2.08]],black);
      const high=k===4?.055:k===5?-.026:0;
      const roof=[
        [-1.49,.927,.834,-.966-(k===4?.155:0),1.366+high,.626],
        [-1.04,.91,.84,-.708,1.428+high,.666],
        [-.20,.89,.839,-.185,1.462+high,.676],
        [.50,.876,.837,.228,1.425+high,.659],
        [1.24,.855,.832,.40,1.383+high,.622]
      ];
      const bot=(i,s)=>[s*roof[i][2],roof[i][1]-.003,roof[i][0]],top=(i,s)=>[s*roof[i][5],roof[i][4],roof[i][3]];
      const u=[0,.175,.48,.772,1];
      for(let s of [-1,1]){
        for(let i=0;i<4;i++){
          patch([top(i,s),top(i+1,s),bot(i+1,s),bot(i,s)],0xffffff,'sideglass',rect(u[i],0,u[i+1],1));
          
          
          if(s===1)patch([top(i,-1),top(i,1),top(i+1,1),top(i+1,-1)],paint,'paint')
        }
      }
      for(let i of [0,4]){
        const t=roof[i];patch([top(i,-1),top(i,1),bot(i,1),bot(i,-1)],0xffffff,'glass');
        
      }
    }
    function cycle(k){
      const paint=[0xe9ac1c,0x2884b8,0x4ab7c8][k],black=0x272b31, silver=0x979e9f;
      const frame=(a,b,r=.028,c=paint,n=3)=>rod(a,b,r,r,c,n,false,'paint');
      const p=(y,z,x=0)=>[x,y,z];
      for(const z of [-.535,.535]){
        const hub=.338, radius=.336;
        for(let i=0;i<14;i++){
          const a=tau*i/14,b=tau*(i+1)/14;
          const ring=(x,t)=>p(hub+radius*Math.cos(t),z+radius*Math.sin(t),x);
          patch([ring(-.021,a),ring(.021,a),ring(.021,b),ring(-.021,b)],black)
        }
        for(const x of [-.021,.021])patch([p(.676,z-.338,x),p(.676,z+.338,x),p(0,z+.338,x),p(0,z-.338,x)],0xffffff,'cycle')
      }
      const seat=p(.74,-.201),axle=p(.298,-.037),head=p(.769,.312),foot=p(.613,.377);
      frame(axle,seat,.037,paint,4);frame(axle,p(.643,.377),.041,paint,4);
      frame(p(.352,-.05),p(.727,.343),.025);
      frame(foot,head,.044,paint,4);
      frame(head,p(1.047,.236),.021,silver);
      frame(p(.686,-.177),p(.863,-.214),.022,silver);
      for(const s of [-1,1]){
        const back=p(.338,-.535,s*.044),front=p(.338,.535,s*.037);
        frame(back,p(.663,-.174,s*.013),.014);
        frame(back,p(.298,-.037,s*.034),.014);
        frame(front,p(.642,.364,.02*s),.024);
        const outer=p(1.055,.186,s*.203);
        frame(p(1.047,.236),outer,.015,silver);
        frame(outer,p(1.045,.121,s*.298),.022,black);
        const pedal=p(.298+s*.12,-.037+s*.064,s*.098);
        frame(p(.298,-.037,s*.068),pedal,.018,silver);
        frame(pedal,p(.298+s*.12,-.037+s*.064,s*.187),.03,black)
      }
      patch([p(.46,-.591,.063),p(.46,.065,.063),p(.178,.065,.063),p(.178,-.591,.063)],0xffffff,'chain');
      // Wire shopping basket over the mudguard, with perforated sides.
      const rise=[0,.969,.557,.228,.201],base=[0,.727,.546,.177,.167];
      band(base,rise,4,0xffffff,'wire',Math.PI/4,1);lid(base,4,black,'plain',Math.PI/4);
      const seatPts=[p(.868,-.336,-.085),p(.868,-.336,.085),p(.862,-.096,.025),p(.862,-.096,-.025)];
      patch(seatPts,black);for(let i=0;i<4;i++){const a=seatPts[i],b=seatPts[(i+1)%4];patch([a,b,add(b,[0,-.045,0]),add(a,[0,-.045,0])],black)}
      for(let i=0;i<4;i++){
        const f=(t,x)=>p(.338+.358*Math.cos(t),-.535+.358*Math.sin(t),x);
        const a=-1.24+i*.51,b=a+.51;
        patch([f(a,-.035),f(a,.035),f(b,.035),f(b,-.035)],paint,'paint')
      }
    }

    function walker(k){
      const look=[
        [0xe3e1dd,0x434d5b,0x262b36],[0x3e516b,0x1e222b,0x59483c],[0xbacaca,0x354459,0x253339],
        [0x383a40,0x48576a,0x6a635c],[0xa88875,0x28272f,0x303436],[0xefe9d4,0x36393f,0x5a755e],
        [0x736059,0x363942,0x3f454a],[0x6b8176,0xb7af9e,0x3a4046],[0x697f99,0x263346,0x67504b],
        [0x27282b,0x9a9285,0x594542],[0xc1b8ae,0x2a2a36,0x333632],[0x853b43,0x3b4146,0x2a2520]
      ];
      const [shirt,trousers,bag]=look[k], skin=k%3===0?0xd9a68c:0xc79578, hair=k%5===3?0x352a26:0x241e1b;
      const sign=k%2?-1:1,step=[.31,.24,.14,.275,.29,.12,.17,.22,.33,.23,.26,.17][k],layers=k%3===1;
      const slim=[0,2,4,7,10,11].includes(k),pack=k%4!==2;
      if(close)return closePedestrian(k,shirt,trousers,bag,skin,hair,step,sign,slim,pack);
      const size=slim?.906:1, shift=step*.14, lookback=(k%3-1)*.34;
      const waist=[0,.871,.009,.214*size,.153],middle=[0,1.10,.015,.17*size,.123],
        chest=[0,1.348,.031,.216*size,.137],shoulder=[0,1.429,.04,.221*size,.122],
        collar=[0,1.484,.053,.079,.077];
      const tw=.106*sign, f=t=>t===0?['jersey',rect(.5,0,1,1)]:t===5?['jersey',rect(0,0,.5,1)]:['plain'];
      band(waist,middle,6,shirt,'plain',-tw,0,tw);lid(waist,6,shirt,'plain',-tw);
      band(middle,chest,6,shirt,'plain',0,0,tw);band(chest,shoulder,6,shirt,'plain',tw);
      band(shoulder,collar,6,shirt,'plain',tw);
      rod([0,1.471,.049],[0,1.577,.077],.061,.055,skin,4);
      const chin=[0,1.535,.090,.061,.071],jaw=[0,1.59,.082,.086,.10],
        brow=[0,1.706,.062,.1,.116],crown=[0,1.768,.046,.078,.083];
      const heads=(t,b)=>i=>(i===5||i===0)?['face',rect(i===0?.5:0,t,i===0?1:.5,b)]:['plain'];
      for(let side of [0,1]){
        const a=side===0?chin:jaw,b=side===0?jaw:brow;
        const A=loop(a,6,lookback),B=loop(b,6,lookback);
        for(let i=0;i<6;i++){
          const j=(i+1)%6,isFace=i===5||i===0;
          const normal=(r,u)=>unit([r[0],.004,r[2]-u[2]]);
          const [tile,uv]=heads(side?.07:.69,side?.69:.991)(i);
          const shade=isFace?[1,1,.95,.95]:[1,1,.8,.8];
          patch([B[i],B[j],A[j],A[i]],isFace?0xffffff:(i===2||i===3||slim?hair:skin),tile,uv||uvQuad,[normal(B[i],b),normal(B[j],b),normal(A[j],a),normal(A[i],a)],shade)
        }
      }
      band(brow,crown,6,hair,'plain',lookback);lid(crown,6,hair,'plain',lookback);lid(chin,6,skin,'plain',lookback);
      if(slim) {
        const a=[0,1.673,-.014],m=[.015*sign,1.56,-.075],v=[.033*sign,1.405,-.098];
        rod(a,m,.056,.043,hair,3);rod(m,v,.043,.027,hair,3)
      }
      for(let side of [-1,1]){
        const d=side*sign,lean=step*d, x=side*size;
        const elbow=[x*.246,1.123,.042-lean*.55],wrist=[x*.233,.89+Math.max(0,-lean*.39),.112-lean*.97],
          arm=[x*.162,1.407,.028-d*shift],end=add(mul(arm,.29),mul(elbow,.71));
        rod(arm,end,.075,.067,shirt,4,true);
        rod(end,elbow,layers?.065:.045,.044,layers?shirt:skin,3);
        rod(elbow,wrist,layers?.054:.044,.03,layers?shirt:skin,3);
        rod(wrist,add(wrist,[0,-.099,.028-lean*.1]),.033,.021,skin,3,true);
        const hip=[x*.084,.909,.008+shift*d,.108*size,.103],knee=[x*.10,.52,.056+lean*.501,.079*size,.086],
          foot=[x*.113,.113+Math.max(0,-lean*.12),lean,.067*size,.069];
        band(knee,hip,4,trousers,'plain',Math.PI*.25);
        band(foot,knee,4,trousers,'plain',Math.PI*.25);
        const hl=lean-.065,tl=lean+.19,z0=Math.max(0,-lean*.105);
        const footPt=(dx,y,z)=>[x*.113+dx,y+(z===hl?z0:0),z];
        const pts=[footPt(-.05,.133,hl),footPt(.05,.133,hl),footPt(.054,.072,tl),footPt(-.054,.072,tl)];
        patch(pts,0xe1dfd8);
        for(let i=0;i<4;i++){
          const a=pts[i],b=pts[(i+1)%4];
          patch([a,b,[b[0],b[2]===hl?z0:0,b[2]],[a[0],a[2]===hl?z0:0,a[2]]],k===1||k===9?0x48494a:0xffffff,'sneaker')
        }
        if(pack){
          const a=[x*.113,1.456,.117],b=[x*.139,1.234,.157],j=[x*.126,1.431,-.107];
          patch([add(a,[-.021,0,.004]),add(a,[.021,0,.004]),add(b,[.021,0,.008]),add(b,[-.021,0,.008])],bag);
          patch([add(a,[-.021,0,.004]),add(a,[.021,0,.004]),add(j,[.021,0,0]),add(j,[-.021,0,0])],bag)
        }
      }
      if(pack){
        const bot=[0,.988,-.154,.18,.104],top=[0,1.39,-.126,.165,.099];
        band(bot,top,4,bag,i=>i===1?['bag']:['plain'],Math.PI*.25,1);
        lid(top,4,bag,'plain',Math.PI*.25);lid(bot,4,bag,'plain',Math.PI*.25)
      }
    }
    function streetLight(){
      const powder=0xb4b8bb,steel=0x8c939a;
      const foot=(y,r,h,s,c,n=6)=>rod([0,y,0],[0,h,0],r,s,c,n);
      foot(0,.153,.18,.148,steel);foot(.18,.148,.64,.102,powder);foot(.64,.103,6.875,.055,powder);
      const points=[[0,6.875,0],[0,7.36,.135],[0,7.659,.52],[0,7.798,1.431]];
      for(let j=0;j<3;j++)rod(points[j],points[j+1],.055-.005*j,.05-.005*j,powder,5);
      const base=[[0,7.82,1.659,.173,.474],[0,7.893,1.612,.096,.399]];
      band(base[0],base[1],6,steel,'plain',0,1);lid(base[1],6,steel);lid(base[0],6,0xe6e1d8);
      // Narrow paired blue banners, mounted either side of the mast.
      for(let side of [-1,1]){
        for(let y of [2.858,4.0])rod([0,y,0],[.536*side,y,0],.017,.017,steel,3);
        for(const f of [-1,1])patch([[.098*side,3.988,f*.012],[.506*side,3.988,f*.012],[.506*side,2.873,f*.012],[.098*side,2.873,f*.012]],0xffffff,'flag',side*f<0?rect(1,0,0,1):uvQuad)
      }
    }
    function promenadeLight(){
      const cast=0x282728,accent=0x483e35;
      const profile=[
        [0,.148],[.115,.148],[.186,.104],[.503,.098],[.587,.066],
        [.650,.070],[.72,.052],[3.313,.037],[3.409,.141],
        [3.777,.204],[3.84,.245],[3.97,.048],[4.052,.014]
      ];
      for(let i=0;i<profile.length-1;i++){
        const [a,r]=profile[i],[b,s]=profile[i+1];
        const lo=[0,a,0,r,r],hi=[0,b,0,s,s];
        band(lo,hi,5,i===8?0xffffff:i===4||i===6?accent:cast,i===8?'lantern':'plain',Math.PI/5,i>=7?1:0)
      }
    }
    function seat(){
      for(let x of [-.657,.657])slab(x,.187,0,.204,.374,.498,0xffffff,'footing',false);
      for(let i=0;i<5;i++)slab(0,.403,(i-2)*.107,1.906,.061,.099,[0x986445,0xa37253,0xa47656,0x966847,0x946041][i],'grain')
    }

    // At campus overview scales these details occupy only a handful of pixels.
    function overview(){
      if(type==='car'){
        const coat=[0xf1f0eb,0x30353b,0xb7bdc0,0x485b69,0x756e67,0x86413e,0x535b62][key];
        const pts=[[-2.304,.717,.876],[-1.40,.911,.925],[1.231,.913,.851],[2.30,.699,.72]];
        const p=(s,i,lo=false)=>[s*(pts[i][1]-(lo?.04:0)),lo?.163:pts[i][2],pts[i][0]];
        const roof=(s,i)=>[s*.636,i?1.376:1.381,i?.37:-.94];
        for(let s of [-1,1]){
          for(let i=0;i<3;i++)patch([p(s,i),p(s,i+1),p(s,i+1,true),p(s,i,true)],coat,'paint',uvQuad,null,[1,1,.6,.6]);
          patch([roof(s,0),roof(s,1),p(s,2),p(s,1)],0xffffff,'sideglass');
          const j=s>0?3:0,t=s>0?2:1;
          patch([p(-1,j),p(1,j),p(1,j,true),p(-1,j,true)],coat);
          patch([p(-1,t),p(1,t),p(1,j),p(-1,j)],coat,'paint');
          patch([roof(-1,s>0),roof(1,s>0),p(1,t),p(-1,t)],0xffffff,'glass');
          for(let z of [-1.365,1.365])patch([[s*.925,.681,z-.34],[s*.925,.681,z+.34],[s*.925,0,z+.34],[s*.925,0,z-.34]],0xffffff,'tire')
        }
        patch([roof(-1,0),roof(1,0),roof(1,1),roof(-1,1)],coat,'paint')
      }else if(type==='person'){
        const shirt=[0xe3e1dd,0x3e516b,0xbacaca,0x383a40,0xa88875,0xefe9d4,0x736059,0x6b8176,0x697f99,0x27282b,0xc1b8ae,0x853b43][key];
        const shoulders=[0,1.437,.039,.249,.167];
        band([0,.873,0,.199,.146],shoulders,4,shirt);lid(shoulders,4,shirt);
        const head=[0,1.748,.04,.109,.11];
        band([0,1.461,.055,.073,.079],head,4,0x76513f);lid(head,4,0x211c1a);
        for(let s of [-1,1])rod([s*.096,.02,.22*s],[s*.075,.894,0],.065,.104,0x364052,3)
      }else if(type==='bike'){
        const paint=[0xe9ac1c,0x2884b8,0x4ab7c8][key];
        for(let z of [-.535,.535])patch([[0,.676,z-.338],[0,.676,z+.338],[0,0,z+.338],[0,0,z-.338]],0xffffff,'cycle');
        rod([0,.339,-.527],[0,.692,.331],.044,.048,paint,3);
        rod([0,.318,.539],[0,1.04,.24],.032,.024,paint,3);
        rod([-.274,1.04,.204],[.274,1.04,.204],.017,.017,0x343a3b,3);
        patch([[-.145,.937,.4],[.145,.937,.4],[.145,.937,.671],[-.145,.937,.671]],0x262b30)
      }else if(type==='bench'){
        slab(0,.39,0,1.9,.072,.525,0x93654b,'grain',false);
        for(let x of [-.662,.662])rod([x,.0,0],[x,.367,0],.229,.229,0xaaa79f,4)
      }else if(type==='lamp'){
        rod([0,0,0],[0,7.36,0],.111,.058,0xb4b8bb,3);
        rod([0,7.36,0],[0,7.89,1.98],.049,.113,0x9ca1a5,3);
        patch([[-.511,4,0],[.511,4,0],[.511,2.875,0],[-.511,2.875,0]],0x648ea5)
      }else if(type==='walkLamp'){
        const c=0x292929;
        rod([0,0,0],[0,3.396,0],.081,.04,c,3);
        rod([0,3.39,0],[0,3.799,0],.119,.226,0xffffff,4,false,'lantern');
        rod([0,3.796,0],[0,4.031,0],.237,.012,c,4)
      }
    }

    if(aerial)overview();else ({car:sedan,bike:cycle,person:walker,lamp:streetLight,walkLamp:promenadeLight,bench:seat})[type](key);
    const geo=new T.BufferGeometry();
    for(let [name,a,n] of [['position',P,3],['normal',N,3],['uv',UV,2],['color',C,3]])geo.setAttribute(name,new T.Float32BufferAttribute(a,n));
    geo.computeBoundingBox();geo.computeBoundingSphere();return geo
  }

  const types={
    car:[2.64,5.63,.43],bike:[.69,2.12,.235],person:[.81,.92,.28],
    lamp:[.71,.71,.24],walkLamp:[.58,.58,.23],bench:[2.4,.91,.32]
  };
  // The host chooses the positions. Keep pedestrians, benches and bicycles from overlapping.
  const footprints={lamp:[.24,.24],walkLamp:[.28,.28],bike:[.51,1.66],person:[.43,.47],bench:[1.9,.52],car:[1.88,4.73]};
  const bins=new Map();
  function permitted(type,x,z,yaw){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const [w,d]=footprints[type], ax=[[c,-s],[s,c]], i=Math.floor(x/4),j=Math.floor(z/4);
    const prop={x,z,w,d,ax};
    function size(p,u,v){return Math.abs(u*p.ax[0][0]+v*p.ax[0][1])*p.w+Math.abs(u*p.ax[1][0]+v*p.ax[1][1])*p.d}
    function apart(p){
      const dx=x-p.x,dz=z-p.z;
      for(let [u,v] of ax.concat(p.ax))if(2*Math.abs(dx*u+dz*v)>=size(p,u,v)+size(prop,u,v)-.04)return true;
      return false
    }
    if(type==='person'||type==='bench'||type==='bike')for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const group=bins.get(a*4096+b);
      if(group&&group.some(p=>!apart(p)))return false
    }
    const key=i*4096+j;
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push(prop);return true
  }
  function place(type){
    return function(x,z,yaw=0,seed=0){
      if(finished)throw new Error('Street elements must be placed before finish().');
      if(!permitted(type,x,z,yaw))return;
      const rand=rng((seed*51659|0)^(x*1267|0)^(z*9991|0)),val=rand();
      let key=0,sx=1,sy=1,sz=1;
      if(type==='car'){
        key=val<.365?0:val<.59?1:val<.74?2:val<.82?3:val<.85?4:val<.935?5:6;
        sx=.971+rand()*.054;sy=.964+rand()*.1;sz=.93+rand()*.104
      }else if(type==='bike'){
        key=val<.41?0:val<.81?1:2; sx=sy=sz=.963+rand()*.05
      }else if(type==='person'){
        key=Math.floor(val*12);sy=.883+rand()*.163;sx=sz=sy*(.946+rand()*.125)
      }
      const id=type+key;
      if(!placements.has(id))placements.set(id,{type,key,list:[]});
      placements.get(id).list.push([x,z,yaw,sx,sy,sz,.827+rand()*.204]);
      const [width,depth,alpha]=types[type];
      if(G.shadow)G.shadow(x,z,width*sx,depth*sz,alpha,yaw)
    }
  }
  const dynamic=[],primary=[];
  let overviewMode=false;
  let lastX=0,lastY=Infinity,lastZ=0,nearMat;
  function refresh(layer){
    const {mesh,list,type,key,active}=layer;
    if(!layer.close && active.some(Boolean)){
      const detail=sculpt(type,key,true);
      layer.close=new T.InstancedMesh(detail,nearMat,Math.min(list.length,16));
      layer.close.name=mesh.name+' · near';layer.close.castShadow=layer.close.receiveShadow=true;
      scene.add(layer.close)
    }
    const close=layer.close;
    mesh.count=0;if(close)close.count=0;
    for(let i=0;i<list.length;i++){
      const target=active[i]?close:mesh,j=target.count++;
      target.setMatrixAt(j,layer.matrices[i]);target.setColorAt(j,layer.tints[i])
    }
    for(const obj of [mesh,close])if(obj){
      obj.visible=obj.count>0;if(!obj.visible)continue;
      obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true;
      if(obj===close)obj.computeBoundingSphere()
    }
  }
  function update(camera){
    if(!camera||!finished)return;
    const {x,y,z}=camera.position;
    const high=y>(overviewMode?167:193);
    if(high!==overviewMode){
      overviewMode=high;
      for(let group of primary)group.mesh.geometry=high?group.far:group.normal
    }
    if((y>37&&lastY>37)||((x-lastX)**2+(y-lastY)**2+(z-lastZ)**2)<.36)return;
    lastX=x;lastY=y;lastZ=z;
    const pool={car:[],person:[]};
    for(const layer of dynamic){
      const {list,type,active,desired}=layer;
      desired.fill(0);const lim=type==='car'?33:17;
      if(y>lim+3)continue;
      for(let i=0;i<list.length;i++){
        const [px,pz]=list[i],d=(px-x)**2+(pz-z)**2+(y-.8)**2;
        if(d<(lim+(active[i]?2:0))**2)pool[type].push([d-(active[i]?4:0),layer,i])
      }
    }
    for(const type of ['car','person']){
      const a=pool[type].sort((a,b)=>a[0]-b[0]);for(let i=0;i<Math.min(a.length,12);i++)a[i][1].desired[a[i][2]]=1
    }
    for(const layer of dynamic){
      const {desired,active}=layer;
      if(active.some((v,i)=>desired[i]!==v)){active.set(desired);refresh(layer)}
    }
  }

  function finish(){
    if(finished||!placements.size)return;
    const material=nearMat=sheets(),obj=new T.Object3D(),tint=new T.Color();
    for(const {type,key,list} of placements.values()){
      const geo=sculpt(type,key), mesh=new T.InstancedMesh(geo,material,list.length);
      mesh.name='Campus · '+type+' '+key;mesh.castShadow=mesh.receiveShadow=true;
      for(let i=0;i<list.length;i++){
        const [x,z,r,sx,sy,sz,v]=list[i];
        obj.position.set(x,.012,z);obj.rotation.y=r;obj.scale.set(sx,sy,sz);obj.updateMatrix();
        mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,tint.setRGB(v,v,v))
      }
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
      mesh.computeBoundingSphere();scene.add(mesh);
      primary.push({mesh,normal:geo,far:sculpt(type,key,false,true)});
      if(type==='car'||type==='person'){
        const matrices=[],tints=[];
        for(let i=0;i<list.length;i++){
          const a=new T.Matrix4(),b=new T.Color();
          mesh.getMatrixAt(i,a);mesh.getColorAt(i,b);matrices.push(a);tints.push(b)
        }
        dynamic.push({mesh,list,type,key,matrices,tints,active:new Uint8Array(list.length),desired:new Uint8Array(list.length),close:null})
      }
    }
    placements.clear();bins.clear();finished=true
  }
  return {car:place('car'),bike:place('bike'),person:place('person'),lamp:place('lamp'),walkLamp:place('walkLamp'),bench:place('bench'),finish,update}
}

const T=THREE;
const pi=Math.PI,ta=2*pi,sin=Math.sin,cos=Math.cos,abs=Math.abs,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),$$=id=>document.getElementById(id);
let randstate=98;function rnd(){randstate=(Math.imul(randstate,1664525)+1013904223)>>>0;return randstate/4294967296}
function pick(a){return a[Math.floor(rnd()*a.length)]}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.42,5600);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false,canvas:$$('view'),preserveDrawingBuffer:false});
renderer.setClearColor(0xc9d6de);
const gl=renderer.getContext();
const dbg=gl.getExtension('WEBGL_debug_renderer_info'),gpu=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'';
const smallGPU=lightMode||/SwiftShader|llvmpipe|Software|Adreno|Mali|Apple GPU/.test(gpu);
const softGPU=/SwiftShader|llvmpipe|Software/.test(gpu);
const hiDPI=()=>Math.min(Math.max(1,window.devicePixelRatio||1),Math.sqrt((softGPU?1500000:4200000)/(innerWidth*innerHeight)),2);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.NoToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
scene.fog=new T.FogExp2(0xc9d6de,.00058);
const hemi=new T.HemisphereLight(0xd3e3ff,0xa9a5a1,1.38);
const sun=new T.DirectionalLight(0xfff0d7,3.13);
scene.add(hemi,sun,sun.target);
sun.position.set(.62,.61,.49).normalize().multiplyScalar(1420);
sun.castShadow=true;
const sunSize=Math.min(renderer.capabilities.maxTextureSize,smallGPU?3072:6144);
sun.shadow.mapSize.set(sunSize,sunSize);
Object.assign(sun.shadow.camera,{left:-915,right:915,bottom:-834,top:834,near:100,far:2790});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias=-.000104*3072/sunSize;sun.shadow.normalBias=.21*3072/sunSize;sun.shadow.radius=1.5;
const cameraTarget=V();
const imageLoader=new T.TextureLoader();
function mapTex(f,rep=true,color=false,flip=true,aniso=4){
 if(!assets[f])throw Error('Missing local asset '+f);
 const tex=imageLoader.load(assets[f]);
 if(rep)tex.wrapS=tex.wrapT=T.RepeatWrapping;
 if(color)tex.colorSpace=T.SRGBColorSpace;
 tex.flipY=flip;tex.anisotropy=Math.min(aniso,renderer.capabilities.getMaxAnisotropy());return tex
}
const cycleSkies=[mapTex('warm.jpg',false,true,false,1),mapTex('day.jpg',false,true,false,1),mapTex('gold.jpg',false,true,false,1),mapTex('dusk.jpg',false,true,false,1)];
cycleSkies.forEach(t=>t.wrapS=T.RepeatWrapping);
const struc=mapTex('structure.jpg',true,false,true,8),fine=mapTex('fine.jpg',true,false,true,8);
const worldU={uDusk:{value:0},uGold:{value:0},tSky:{value:cycleSkies[0]},tStruct:{value:struc},tMicro:{value:fine},uSun:{value:sun.position.clone().normalize()},uSkyTint:{value:new T.Color(0xffffff)},uHaze:{value:new T.Color(0xc9d6de)}};
const SKY=`
uniform sampler2D tSky;uniform float uDusk,uGold;
uniform vec3 uSun,uSkyTint,uHaze;
vec3 skyAt(vec3 rd){
  float st=atan(rd.x*uSun.z-rd.z*uSun.x,rd.z*uSun.z+rd.x*uSun.x);
  float ht=asin(clamp(rd.y,-.99999,.99999));
  vec2 skyUv=vec2(.6000+.159154943*st,clamp(.969-ht*.626,0.,1.));
  vec2 dU=dFdx(skyUv),dV=dFdy(skyUv);dU.x-=round(dU.x);dV.x-=round(dV.x);vec3 cc=textureGrad(tSky,skyUv,dU,dV).rgb*uSkyTint;
  float sr=clamp(dot(rd,uSun),0.,1.);
  cc+=vec3(1.,.79,.52)*(.067*pow(sr,34.)+.6*pow(sr,690.))*(1.-uDusk);
  cc=mix(cc,cc*vec3(.785,.885,.998),.28*uGold);
  cc+=vec3(.96,.54,.24)*pow(sr,16.)*.155*uGold;
  return mix(uHaze,cc,smoothstep(-.012,.090,rd.y));
}
`;
const sky=new T.Mesh(new T.SphereGeometry(4250,36,22),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:worldU,
 vertexShader:`varying vec3 vPos;void main(){vPos=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.0);gl_Position.z=gl_Position.w*.999998;}`,
 fragmentShader:`varying vec3 vPos;
 `+SKY+`
 void main(){vec3 v=normalize(vPos);gl_FragColor=vec4(skyAt(v),1.);
 #include <colorspace_fragment>
 }`}));
sky.frustumCulled=false;sky.renderOrder=999;scene.add(sky);
const palette={
 brick:['#945b4c',1],brickDark:['#713f38',1],tile:['#45505b',2],cream:['#e8dbc1',3],stone:['#c9b9a2',3],concrete:['#b9b6ae',3],granite:['#938e88',3],wood:['#81523a',4],metal:['#343b42',5],silver:['#aaaeb1',5],brass:['#b89459',6],bronze:['#7a5239',6],white:['#eee8db',3],glass:['#334b5b',7],glassLight:['#587983',7],glassDark:['#1e2b37',7],roof:['#aaa89c',8],asphalt:['#626366',9],paving:['#c6bfb1',10],frame:['#d0c1a8',3],darkSlate:['#353e47',2],masonry:['#a56755',1],chalk:['#e3ddd1',3],warmBrick:['#92584e',1],gBrick:['#72514a',1],redBrick:['#964b45',1],whiteWall:['#d9d3c7',3],
 window0:['#284151',11],window1:['#345267',12],window2:['#334a57',13],window3:['#263745',14],curtain:['#446270',15],pv:['#2a445b',16],green:['#53663e',17]
};
const mc=new Map();
function materialData(k){
 if(!mc.has(k)){
  let [color,id]=palette[k]||[k??'#958a78',0]; const c=new T.Color(color);
  mc.set(k,[c.r,c.g,c.b,id])
 }return mc.get(k)
}
const codec=`
varying vec3 vWorld,vN,vBox;
varying vec4 vKind;
varying vec2 vST;
`;
function masonryMaterial(faces=false){
 const m=new T.MeshLambertMaterial({side:faces?T.DoubleSide:T.FrontSide});
 m.customProgramCacheKey=()=>faces?'surfF4':'surfI4';
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,worldU);
  s.vertexShader=codec+`attribute vec4 kind;
`+s.vertexShader;
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   vN=normalize(inverseTransformDirection(transformedNormal,viewMatrix));
   vBox=vec3(0.);
   vST=uv;
   #ifdef USE_INSTANCING
    vWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    vBox=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   #endif
   vKind=kind;
  `);
  s.fragmentShader=codec+SKY+`
   uniform sampler2D tStruct,tMicro;
   float strip(float v,float w){float f=max(fwidth(v),.0001)*.52;return 1.-smoothstep(w-f,w+f,abs(v));}
   float h1(vec2 a){return fract(sin(dot(mod(a,103.0),vec2(12.99,48.123)))*42637.127);}
   vec3 gridWindow(vec3 c,vec2 uv,float id,vec3 p,vec3 n,vec3 v,vec3 ctr){
    float salt=h1(ctr.xy+ctr.zy*1.791);
    float ny=uv.y;float nx=uv.x;
    float e1=min(nx,1.-nx);float e2=min(ny,1.-ny);
    float count=(id<11.5?3.:(id<12.5?4.:(id<13.5?2.:2.)));
    float vn=nx*count;
    float edge=max(strip(e1,.030),strip(e2,.024));
    float bars=max(strip(vn-round(vn),.035),strip(ny-(id>13.5?.7:.762),.017));
    if(id>12.5&&id<13.5)bars=max(bars,max(strip(ny-.27,.011),strip(ny-.865,.013)));
    if(id>11.5&&id<12.5)bars=max(bars,strip(ny-.31,.012));
    float variation=h1(ctr.zz+vec2(floor(vn)+salt,48.));
    float shade=1.-.68*exp(-e1*28.)-.35*exp(-(1.-ny)*15.);
    float blind=step(.73,salt)*smoothstep(.76-salt*.6,.78-salt*.6,ny);
    vec3 pane=c*(.48+salt*.51+variation*.09);
    pane=mix(pane,vec3(.27,.255,.225)*(.6+.2*sin(ny*135.)),.55*blind);
    vec3 r=reflect(-v,n);
    r.y+=.015*(variation-.5);
    float line=.053*sin(p.x*1.2+p.z*.55+r.x*9.)+.023*sin(42.*r.z+3.*p.z+1.86*p.x)+.104-.0216*p.y;
    float skycell=floor((r.z+r.x)*17.+(p.x+p.z)*.18);
    float skyline=.16+.096*h1(vec2(skycell,12.))-.018*p.y;
    float opp=1.-smoothstep(skyline-.009,skyline+.007,r.y);
    float wallLight=.5+.35*sin(p.y*1.55+p.z*.42+r.y*84.);
    float shadeFac=1.-.33*opp;
    vec3 tint=mix(vec3(.015,.028,.034),skyAt(r)*vec3(.57,.74,.84),smoothstep(line-.072,line+.034,r.y));
    pane+=tint*shadeFac*(.14+.43*pow(1.-abs(dot(v,n)),3.)+.073*salt);
    pane+=vec3(.012,.0095,.0078)*wallLight*opp;
    pane+=vec3(.022,.016,.009)*smoothstep(.76,.80,ny)*(1.-blind)*.25;
    pane=mix(pane,vec3(.008,.014,.02),clamp(bars,0.,1.));
    pane=mix(pane,vec3(.028,.03,.032),clamp(edge,0.,1.));
    return pane*max(.20,shade);
   }
  `+s.fragmentShader;
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec3 p=vWorld;
  vec3 nn=normalize(vN);
  vec3 eye=normalize(cameraPosition-p);
  vec3 na=abs(nn);
  vec2 st=(na.y>.68?p.xz:(na.x>na.z?p.zy:p.xy));
  float id=floor(vKind.a+.5);
  vec3 col=vKind.rgb;
  float glimmer=0.;
  float occ=1.;
  float litLocal=0.;
  float paperWarm=0.;
  vec3 shine=vec3(0.);
  if(id==1.){
    float brick0=texture2D(tStruct,st/vec2(2.1,2.07)).r*2.;
    float patina=texture2D(tMicro,st/11.73).r*2.;
    float streak=texture2D(tMicro,st*vec2(.31,.038)).r;
    col*=(.861+.215*streak+.052*patina);
    col*=max(.25,brick0*1.17-.17)*(.84+.16*patina);
    occ*=.84+.16*smoothstep(.15,2.0,p.y);
    if(vBox.y>3.){
     float top=(1.-vST.y)*vBox.y;
     occ*=1.-.25*exp(-top*1.55);
    }
  }else if(id==2.){
    vec2 g=na.z>na.x?p.xz:p.zx;
    float roof=texture2D(tStruct,g/vec2(5.5,4.3)).b*2.;
    col*=max(.18,roof*1.65-.65)*(.89+.21*texture2D(tMicro,p.xz/19.).r);
    float panel=abs(fract(g.x*.247)-.5);
    float faintjoint=(1.-smoothstep(.011,.026+min(.28,fwidth(g.x)*.3),panel))*(1.-smoothstep(.17,1.41,fwidth(g.x)));
    col*=1.-.124*faintjoint;
    col*=.824+.235*texture2D(tMicro,g/vec2(6.7,25.)).g+.108*texture2D(tMicro,g/17.3).r;
    glimmer=.092;
  }else if(id==3.||id==8.){
    vec2 sc=vec2(3.2,3.2);
    float shade=texture2D(tStruct,st/sc).g;
    col*=(shade*1.51+.244);
    float dirt=texture2D(tMicro,st/vec2(2.7,18.3)).g;
    col*=(.89+.218*dirt);
    if(na.y>.68&&abs(p.y)<.64&&id==3.)col*=.44+1.12*texture2D(tMicro,p.xz/7.42).b;
    if(na.y<.51&&p.y<3.7)col*=.82+.18*smoothstep(.1,2.4,p.y);
    if(id==8.)col*=.50+texture2D(tMicro,p.xz/vec2(11.,8.)).g;
    if(vBox.y>1.3&&na.y<.3)occ*=1.-.16*exp(-min(vST.y,1.-vST.y)*vBox.y*2.7);
  }else if(id==4.){
    col*=.55+.90*texture2D(tMicro,st*vec2(.17,1.3)).r;
  }else if(id==5.||id==6.){
    glimmer=id==5.?.22:.39;
    col*=.9+.20*texture2D(tMicro,st*.35).g;
  }else if(id==7.||id==15.){
    vec3 rr=reflect(-eye,nn);
    vec3 glazed=skyAt(rr)*vec3(.59,.78,.85);
    float angle=1.-abs(dot(nn,eye));
    shine=glazed*(.18+.31*pow(angle,3.))*(.21+.79*smoothstep(-.3,.14,rr.y));
    col*=.62;
    if(uDusk>.05){
      float f=h1(floor(st/vec2(4.4,3.8))+nn.xz*9.15);
      float blinds=smoothstep(.57,.60,f);
      litLocal=.78*blinds*(.53+.47*h1(floor(st/vec2(1.3,1.9))));
      paperWarm=f;
    }
    if(id==15.){
      float a=st.x/1.26;float b=st.y/2.;
      float m=max(strip(a-round(a),.019),strip(b-round(b),.015));
      col=mix(col,vec3(.028,.035,.041),m);shine*=1.-m;litLocal*=1.-m;
    }
  }else if(id==9.||id==10.||id==17.){
    vec3 v=texture2D(tMicro,st/7.).rgb;
    col*=id==9.?2.*v.g:id==10.?2.*v.b:2.*v.r;
  }else if(id>10.5&&id<14.5){
    vec3 cen=p-vec3(nn.z,0.,-nn.x)*((vST.x-.5)*vBox.x)-vec3(0.,(vST.y-.5)*vBox.y,0.);
    cen=floor(cen*3.+.497);
    col=gridWindow(col,vST,id,p,nn,eye,cen);
    shine=col*.49;
    if(uDusk>.05){
      float f=h1(floor(cen.xy+cen.zy*1.79)*.28121);
      float r=smoothstep(.41,.44,f);
      float g=clamp(dot(col,vec3(2.4,10.43,3.1))-.19,0.,1.);
      litLocal=1.4*r*g*(.61+.39*vST.y);
      paperWarm=h1(cen.zy+1.);
    }
    col*=.62;
  }else if(id==16.){
    vec2 gr=p.xz*vec2(1.09,.61);
    float s=max(strip(gr.x-round(gr.x),.018),strip(gr.y-round(gr.y),.016));
    col=mix(col,vec3(.30,.34,.36),s);
    glimmer=.24;
  }
  occ*=.69+.31*smoothstep(-.20,1.6,p.y);
  if(na.y>.98&&nn.y>0.)occ=max(occ,.90);
  diffuseColor.rgb=col*occ;
 `);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  float hl=pow(max(0.,dot(eye,reflect(-uSun,nn))),37.);
  if(uDusk>.05&&na.y<.52&&p.y>.1&&p.y<23.){
    float px=st.x;
    float arch=mod(px+3.0,7.88)-3.94;
    float narrow=exp(-abs(arch)*.9-.077*p.y);
    float hline=exp(-abs(p.y-4.)*2.6)*.23+exp(-abs(p.y-13.2)*2.65)*.20;
    float lightedge=(narrow*1.35+hline)*.68*exp(-p.y*.049);
    if(id==1.||id==3.)outgoingLight+=vec3(.96,.53,.20)*col*lightedge;
   }
   outgoingLight+=mix(vec3(.595,.39,.165),vec3(.93,.74,.46),paperWarm)*litLocal*uDusk;
  outgoingLight+=shine*occ*(1.-.68*uDusk)+glimmer*(vec3(.94,.85,.7)*hl+vec3(.052,.073,.093)*pow(1.-abs(dot(nn,eye)),2.));
  #include <opaque_fragment>
  `)
 };return m
}
const materialBox=masonryMaterial(false),materialFace=masonryMaterial(true);
const batch=new Map(), sol=[], geo=[], shadows=[], dataRaw=geo;
const centerM=new T.Matrix4(),vec1=V(),vec2=V(),vec3=V(),mul=new T.Quaternion(),vecUp=V(0,1,0);
const stats={boxes:0,triangles:0,signs:0,windows:0,roofs:0,invalid:0};
function addBox(m,mat,small){
 const e=m.elements;
 if(!Number.isFinite(e[0]+e[5]+e[10]+e[12]+e[13]+e[14])){stats.invalid++;return}
 const k=Math.floor(e[12]/205+.5)+','+Math.floor(e[14]/205+.5)+(small?'s':'b');
 let sub=batch.get(k);if(!sub){sub={matrix:[],kind:[],small};batch.set(k,sub)}
 sub.matrix.push(...e);sub.kind.push(...materialData(mat));stats.boxes++;
}
function box(x,y,z,w,h,d,m,yaw=0){
 if(w<.0001||h<.0001||d<.0001)return;
 gridBox(x,y,z,w,h,d,yaw);centerM.makeRotationY(yaw).scale(vec1.set(w,h,d)).setPosition(x,y,z);
 addBox(centerM,m,Math.max(w,h,d)<1.9||w*h+w*d+h*d<1.6);
}
function beam(a,b,w,d,m){
 vec1.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);let l=vec1.length();if(l<.0001)return;
 vec1.normalize();if(abs(vec1.y)>.999995)vec2.set(1,0,0);else vec2.set(vec1.z,0,-vec1.x).normalize();
 vec3.crossVectors(vec2,vec1).normalize();
 centerM.makeBasis(vec2,vec1,vec3).scale(vec1.set(w,l,d)).setPosition((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
 addBox(centerM,m,Math.max(w,d)*l<.6)
}
const surfP=[],surfK=[],surfI=[],surfU=[];
function surface(a,b,c,d,mat){
 const k=materialData(mat),i=surfP.length/3;
 surfP.push(...a,...b,...c);surfK.push(...k,...k,...k);surfU.push(0,0,1,0,1,1);surfI.push(i,i+1,i+2);
 if(d){surfP.push(...d);surfK.push(...k);surfU.push(0,1);surfI.push(i,i+2,i+3)}
 stats.triangles+=d?2:1;
}
function tri(a,b,c,m){surface(a,b,c,null,m)}
function face(a,b,c,d,m){surface(a,b,c,d,m)}
function post(a,b,r,m,n=8,r2=r){
 let u=V(...b).sub(V(...a)).normalize(),d=V().crossVectors(u,abs(u.y)<.99?vecUp:V(0,0,1)).normalize(),v=V().crossVectors(u,d);
 function pt(p,f,s){return [p[0]+s*(d.x*cos(f)+v.x*sin(f)),p[1]+s*(d.y*cos(f)+v.y*sin(f)),p[2]+s*(d.z*cos(f)+v.z*sin(f))]}
 let p=pt(a,0,r),q=pt(b,0,r2);
 for(let i=1;i<=n;i++){let f=ta*i/n,h=pt(a,f,r),k=pt(b,f,r2);face(p,h,k,q,m);if(i>1&&i<n){tri(pt(a,0,r),h,p,m);tri(pt(b,0,r2),q,k,m)}p=h;q=k}
}
function frame(x,z,rot=0){
 const s=sin(rot),c=cos(rot);
 const pt=(a,y,b)=>[x+a*c+b*s,y,z-a*s+b*c];
 const bx=(a,y,b,w,h,d,k,q=0)=>box(...pt(a,y,b),w,h,d,k,rot+q);
 const win=(a,y,b,w,h,style=0)=>windowBay(...pt(a,y,b),w,h,rot,style);
 return {pt,bx,win}
}
function hip(x,y,z,width,depth,rise,overhang=1.2,mat='tile',trim='cream',cap=.16,yaw=0){
 const w=width/2+overhang,d=depth/2+overhang,c=Math.min(w,d)*(1-clamp(cap,.008,.99)),a=w-c,b=d-c;
 const {pt,bx}=frame(x,z,yaw);
 const e=y+.15,h=e+rise;
 const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[pt(w*i,e,d*j),pt(a*i,h,b*j)]);
 bx(0,y-.06,0,w*2,.32,d*2,trim);
 bx(0,y-.29,0,2*w-.43,.16,2*d-.43,'stone');
 bx(0,y+.112,0,w*2+.13,.097,d*2+.13,'#6b6b64');
 bx(0,y+.18,0,w*2+.055,.087,d*2+.055,mat);
 for(let i=0;i<4;i++){
  const [a0,b0]=p[i],[a1,b1]=p[(i+1)%4];
  face(a0,b0,b1,a1,mat);beam(a0,b0,.175,.18,'#788087');beam(b0,b1,.168,.192,'#666e70')
 }
 if(a>.09&&b>.09){bx(0,h-.03,0,a*2,.095,b*2,cap>.22?'roof':mat);if(cap>.23)bx(0,h+.03,0,a*2-.21,.06,b*2-.21,'#b2b1ab')}
 stats.roofs++
}
function windowBay(x,y,z,w,h,yaw=0,style=0){
 if(w<.12||h<.10)return;
 const s=sin(yaw),c=cos(yaw);
 box(x+s*.042,y,z+c*.042,w,h,.115,'window'+style,yaw);
 box(x+s*.085,y-h*.5-.029,z+c*.085,w+.17,.098,.26,'stone',yaw);
 stats.windows++
}
const signMats=new Map();
function sign(text,x,y,z,w,h,yaw=0,ink='#b19054',bg='transparent',font='KaiTi'){
 let id=[text,ink,bg,w/h,font].join(';');let mat=signMats.get(id);
 if(!mat){
  const c=document.createElement('canvas'),s=c.getContext('2d');c.width=Math.min(2048,Math.max(96,Math.round(176*w/h)));c.height=Math.min(1536,Math.round(c.width*h/w));
  s.clearRect(0,0,c.width,c.height);s.fillStyle=bg;s.fillRect(0,0,c.width,c.height);
  const a=String(text);let v=h>w*1.42&&a.length>1;
  let fs=v?Math.min(c.width*.92,c.height*.92/a.length):c.height*.81;
  s.font='bold '+fs+'px "'+font+'","STKaiti","SimSun","Microsoft Yahei",sans-serif';
  s.fillStyle=ink;s.textAlign='center';s.textBaseline='middle';
  s.shadowColor='rgba(16,12,8,.50)';s.shadowOffsetX=fs*.018;s.shadowOffsetY=fs*.024;s.shadowBlur=fs*.02;
  if(v){[...a].forEach((ch,j)=>s.fillText(ch,c.width/2,(j+.51)*c.height/a.length,c.width*.95))}else s.fillText(a,c.width*.5,c.height*.54,c.width*.954);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  mat=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.07,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  signMats.set(id,mat);
 }
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);mesh.position.set(x,y,z);mesh.rotation.y=yaw;mesh.renderOrder=3;scene.add(mesh);stats.signs++;
}
function shadow(x,z,sx,sz,opacity=.25,yaw=0){shadows.push([x,z,sx,sz,opacity,yaw])}
const detailGroups=[];
function finishKit(){
 for(const [key,item] of batch){
  const geo=new T.BoxGeometry(1,1,1);
  geo.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(item.kind),4));
  const obj=new T.InstancedMesh(geo,materialBox,item.kind.length/4);
  obj.instanceMatrix.array.set(item.matrix);obj.name='Masonry '+key;
  obj.castShadow=!item.small;obj.receiveShadow=true;obj.computeBoundingSphere();
  if(item.small)detailGroups.push(obj);
  scene.add(obj);item.matrix.length=item.kind.length=0
 }
 batch.clear();
 if(surfP.length){
  let g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(surfP,3));g.setAttribute('kind',new T.Float32BufferAttribute(surfK,4));g.setAttribute('uv',new T.Float32BufferAttribute(surfU,2));g.setIndex(surfI);g.computeVertexNormals();g.computeBoundingSphere();
  if(!Number.isFinite(g.boundingSphere.radius))throw Error('Non-finite structural surface');
  const o=new T.Mesh(g,materialFace);o.name='Trim, ridges and curved geometry';o.castShadow=o.receiveShadow=true;scene.add(o);surfP.length=surfK.length=surfI.length=surfU.length=0;
 }
 if(shadows.length){
  const c=document.createElement('canvas');c.width=c.height=64;
  let ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);
  g.addColorStop(0,'white');g.addColorStop(.58,'#b0b0b0');g.addColorStop(.96,'#000');g.addColorStop(1,'#000');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  let geom=new T.PlaneGeometry(1,1).rotateX(-pi/2);
  const m=new T.MeshBasicMaterial({color:0x1a140e,depthWrite:false,transparent:true,alphaMap:new T.CanvasTexture(c),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const o=new T.InstancedMesh(geom,m,shadows.length);
  o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(shadows.length*3).fill(1),3);
  geom.setAttribute('aoValue',new T.InstancedBufferAttribute(new Float32Array(shadows.map(v=>v[4])),1));
  m.onBeforeCompile=s=>{
   s.vertexShader='attribute float aoValue; varying float vAO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vAO=aoValue;');
   s.fragmentShader='varying float vAO;\n'+s.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\n diffuseColor.a *= vAO;')
  };
  shadows.forEach(([x,z,w,h,a,q],i)=>{centerM.makeRotationY(q).scale(vec1.set(w,1,h)).setPosition(x,.047,z);o.setMatrixAt(i,centerM)});
  o.renderOrder=1;scene.add(o)
 }
}
const G={THREE,scene,box,beam,post,face,tri,sign,hip,windowBay,shadow,assets};



function asBuffer(b64,view=Uint8Array){
 if(b64 instanceof view)return b64;
 const a=atob(b64),n=a.length,b=new Uint8Array(n);
 for(let i=0;i<n;i++)b[i]=a.charCodeAt(i);
 return new view(b.buffer)
}
const groundGrid=asBuffer(site.walk,Int8Array);
function ground(x,z){
 let u=clamp(x*.25+192,0,382.999),v=clamp(z*.25+168,0,334.999);
 let i=Math.floor(u),j=Math.floor(v),idx=i+384*j;
 return Math.max(.0,.1*mix(mix(groundGrid[idx],groundGrid[idx+1],u-i),mix(groundGrid[idx+384],groundGrid[idx+385],u-i),v-j));
}
const landTex=mapTex('site.jpg',false,true,false,8),classes=mapTex('classes.png',false,false,false,4);
const landGeom=new T.BufferGeometry();
function surveyTerrain(){
 let pos=asBuffer(site.points,Int16Array),idx=asBuffer(site.faces,Uint32Array);
 let p=new Float32Array(pos.length),uv=new Float32Array(pos.length/3*2);
 for(let i=0,j=0;i<pos.length;i+=3,j+=2){
  p[i]=pos[i];p[i+1]=pos[i+1]*.01;p[i+2]=pos[i+2];
  uv[j]=.5+p[i]/1536;uv[j+1]=.5+p[i+2]/1344;
 }
 landGeom.setAttribute('position',new T.BufferAttribute(p,3));landGeom.setAttribute('uv',new T.BufferAttribute(uv,2));
 landGeom.setIndex(new T.BufferAttribute(idx,1));landGeom.computeVertexNormals();
 site.points=site.faces=site.walk=null;
 const m=new T.MeshLambertMaterial({map:landTex});
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,worldU,{tMask:{value:classes}});
  s.vertexShader='varying vec3 land;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nland=position;');
  s.fragmentShader=`uniform sampler2D tMicro,tMask,tStruct,tLightMap;uniform float uDusk;
   varying vec3 land;
  `+s.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 cls=texture2D(tMask,vMapUv).rgb;
   vec2 pl=land.xz;
   vec3 grain=texture2D(tMicro,pl/vec2(4.5,4.7)).rgb;
   vec2 pr=mat2(.763,-.647,.647,.763)*pl;
   vec3 grain2=texture2D(tMicro,pr/vec2(11.6,12.3)).rgb;
   float t1=texture2D(tMicro,pl/vec2(4.05,4.05)).b;
   float t2=texture2D(tMicro,pl/vec2(28.6,29.3)).r;
   float grass=.54*grain.r+.32*grain2.r+.14*t2;
   float asphalt=.6*grain.g+.4*grain2.g;
   float paving=clamp(t1+.18*(grain2.g-.5)+.095*(grain.r-.5),.23,.8);
   float path=clamp(1.-cls.r-cls.g,0.,1.);
   if(path>.2){
     vec2 gridUV=pl/1.76;
     vec2 fw=max(fwidth(gridUV)*.72,vec2(.0001));
     vec2 grid=1.-smoothstep(vec2(.003)-fw,vec2(.003)+fw,abs(gridUV-round(gridUV)));
     paving-=path*.0465*max(grid.x,grid.y)*(1.-smoothstep(.085,.58,max(fw.x,fw.y)));
   }
   float micro=mix(paving,mix(asphalt,grass,cls.r),max(cls.r,cls.g));
   diffuseColor.rgb*=max(.15,1.+3.45*(micro-.502));
   diffuseColor.rgb*=mix(vec3(1.),vec3(.89,.99,.825),cls.r);
   vec2 patchcoord=mat2(.834,-.55,.55,.834)*pl;
   float large=texture2D(tMicro,patchcoord/67.).g;
   float sod=texture2D(tMicro,pl/3.2).r;
   float sunGrass=smoothstep(.36,.65,t2*.58+.42*large);
   diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.88,.9,.81),vec3(1.15,1.065,.97),sunGrass),cls.r);
   diffuseColor.rgb*=.90+.19*large;
   if(cls.r>.45)diffuseColor.rgb*=.76+.49*sod;
   diffuseColor.rgb*=.78+.22*smoothstep(-1.3,-.03,land.y);
  `)
 };
 const prep=m.onBeforeCompile;m.onBeforeCompile=s=>{prep(s);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   if(uDusk>.05){
    float gold=texture2D(tLightMap,vMapUv).r;
    outgoingLight+=gold*vec3(1.,.55,.22)*(.03+diffuseColor.rgb*.93);
    outgoingLight+=gold*vec3(.034,.016,.005);
   }
   #include <opaque_fragment>`)
 };
 const o=new T.Mesh(landGeom,m);o.receiveShadow=true;o.name='Jinghai • survey ground';scene.add(o)
}
surveyTerrain();
function makeContext(){
 const g=new T.PlaneGeometry(11200,11200).rotateX(-pi/2),m=new T.MeshLambertMaterial({color:0xbab9a1});
 if(assets['region.jpg']){
  m.map=mapTex('region.jpg',false,true,true,6);m.color.set(0xffffff)
 }
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,worldU);
  s.vertexShader='varying vec3 land;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nland=position;');
  s.fragmentShader='uniform sampler2D tMicro;varying vec3 land;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec3 fine=texture2D(tMicro,land.xz/105.).rgb, coarse=texture2D(tMicro,land.xz/501.).rgb;
  diffuseColor.rgb*=(.73+.26*fine.r+.28*coarse.r);
  `)
 };
 let o=new T.Mesh(g,m);o.position.y=-1.85;o.receiveShadow=true;scene.add(o)
}
makeContext();
const waterLevel=-1.35;
const mirrorCam=new T.PerspectiveCamera();
const reflectionRT=new T.WebGLRenderTarget(1024,640,{type:T.UnsignedByteType,depthBuffer:true});
reflectionRT.texture.minFilter=T.LinearFilter;
const waterU=Object.assign({},worldU,{tLake:{value:reflectionRT.texture},tWave:{value:mapTex('wave.jpg')},tMask:{value:classes},uMirror:{value:new T.Matrix4()},uTime:{value:0},uReflect:{value:0},uDensity:{value:.00045}});
const lakeM=new T.ShaderMaterial({
 uniforms:waterU,
 vertexShader:`
 varying vec3 surface;
 varying vec4 coord;
 uniform mat4 uMirror;
 void main(){
  surface=(modelMatrix*vec4(position,1.)).xyz;
  coord=uMirror*vec4(surface,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(surface,1.);
 }
 `,fragmentShader:SKY+`
 varying vec3 surface;
 varying vec4 coord;
 uniform sampler2D tWave,tLake,tMask;
 uniform float uTime,uReflect,uDensity;
 void main(){
  vec2 p=surface.xz;
  vec3 v=normalize(cameraPosition-surface);
  float dist=length(cameraPosition-surface);
  vec2 rip=texture2D(tWave,p*.056+vec2(.0023,-.0085)*uTime).rg-.5;
  vec2 r2=texture2D(tWave,p.yx*.036+vec2(-.008,.004)*uTime).rg-.5;
  vec2 swell=texture2D(tWave,p*.014+vec2(.005,.0027)*uTime).rg-.5;
  vec2 off=(rip*.53+r2*.44+swell*.23);
  vec3 norm=normalize(vec3(off.x*.34,1.,off.y*.26));
  vec3 r=reflect(-v,norm);
  vec3 env=skyAt(r);
  vec2 tc=(coord.xy/coord.w)*.5+.5;
  float border=smoothstep(.0,.054,min(min(tc.x,1.-tc.x),min(tc.y,1.-tc.y)));
  vec2 coords=clamp(tc+off*vec2(.021,.036),.001,.999);
  vec3 reflectCol=mix(env,texture2D(tLake,coords).rgb,border*uReflect);
  vec3 mask=texture2D(tMask,p/vec2(1536.,1344.)+.5).rgb;
  float edge=smoothstep(.01,.56,mask.b);
  float f=.119+.79*pow(1.-clamp(dot(norm,v),0.,1.),3.8);
  vec3 bed=mix(vec3(.042,.119,.099),vec3(.083,.117,.077),edge)*(1.-uDusk*.68);
  f=mix(f,max(f,.28),uDusk);
  bed+=.011*swell.y+.010*rip.y;
  vec3 col=mix(bed*(1.-edge*.47),reflectCol*vec3(.94,.994,.97),f);
  vec3 h=normalize(v+uSun);
  float hl=pow(max(0.,dot(norm,h)),720.);
  col+=vec3(1.0,.875,.67)*hl*2.35;
  col=mix(col,uHaze,1.-exp(-dist*dist*uDensity*uDensity));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }
 `});
const lake=new T.Mesh(new T.PlaneGeometry(750,812).rotateX(-pi/2),lakeM);
lake.name='Lake • reflected water';lake.position.set(13,waterLevel,94);lake.renderOrder=1;scene.add(lake);
const mirrorVec=V(),clip3=new T.Plane(),cv4=new T.Vector4(),q4=new T.Vector4();
function bakeReflection(){
 if(camera.position.y<.85)return;
 waterU.uDensity.value=scene.fog.density;lake.visible=false;
 mirrorCam.copy(camera);
 mirrorCam.position.y=2*waterLevel-camera.position.y;
 camera.getWorldDirection(mirrorVec);mirrorVec.y*=-1;
 mirrorCam.up.set(0,1,0).applyQuaternion(camera.quaternion);mirrorCam.up.y*=-1;
 mirrorCam.lookAt(mirrorVec.add(mirrorCam.position));mirrorCam.updateMatrixWorld();
 const pr=mirrorCam.projectionMatrix,e=pr.elements;
 waterU.uMirror.value.multiplyMatrices(pr,mirrorCam.matrixWorldInverse);
 clip3.setComponents(0,1,0,-waterLevel-.032).applyMatrix4(mirrorCam.matrixWorldInverse);
 cv4.set(clip3.normal.x,clip3.normal.y,clip3.normal.z,clip3.constant);
 q4.set((Math.sign(cv4.x)+e[8])/e[0],(Math.sign(cv4.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
 cv4.multiplyScalar(2/cv4.dot(q4));e[2]=cv4.x;e[6]=cv4.y;e[10]=cv4.z+1;e[14]=cv4.w;
 const rt=renderer.getRenderTarget();
 renderer.setRenderTarget(reflectionRT);renderer.render(scene,mirrorCam);renderer.setRenderTarget(rt);
 lake.visible=true;waterU.uReflect.value=1;
}


// A 50 cm grid for walking and surface picking, built from the same structural shapes.
const stride=2688,rows=2368,baseX=stride/4,baseZ=rows/4;
const levelsGrid=new Uint8Array(stride*rows),walkGrid=new Uint8Array(stride*rows);
const xyIndex=(x,z)=>Math.floor((z+baseZ)*2)*stride+Math.floor((x+baseX)*2);
const highAt=(x,z)=>Math.abs(x)<baseX&&Math.abs(z)<baseZ?levelsGrid[xyIndex(x,z)]*.25:0;
const areaAt=(x,z)=>Math.abs(x)<baseX&&Math.abs(z)<baseZ?walkGrid[xyIndex(x,z)]*.05:0;
function gridBox(x,y,z,w,h,d,q){
 if(w*d<2.1||y+h*.5<.06||abs(x)>657||abs(z)>586||w>350||d>350)return;
 const sx=Math.abs(sin(q)),cx=Math.abs(cos(q));
 if(sx*cx>.08&&Math.max(w,d)>Math.min(w,d)*3)return;
 const width=cx*w+sx*d,depth=cx*d+sx*w;
 const x0=clamp(Math.round(2*(x+baseX)-width),0,stride-1),x1=clamp(Math.round(2*(x+baseX)+width),0,stride-1);
 const z0=clamp(Math.round(2*(z+baseZ)-depth),0,rows-1),z1=clamp(Math.round(2*(z+baseZ)+depth),0,rows-1);
 const hh=Math.min(254,Math.round((y+h*.5)*4)),ss=Math.min(254,Math.round((y+h*.5)*20));
 for(let j=z0;j<z1;j++)for(let r=j*stride+x0;r<j*stride+x1;r++){
  if(hh>levelsGrid[r])levelsGrid[r]=hh;
  if(y-h*.5<3.02&&ss>walkGrid[r])walkGrid[r]=ss
 }
}
function gridOutline(p,h,solid=true){
 const X=p.map(t=>t[0]),Z=p.map(t=>t[1]),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Z),d=Math.max(...Z);
 for(let z=c;z<=d;z+=.5)for(let x=a;x<=b;x+=.5){
  const k=xyIndex(x,z);let inn=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++)if((Z[i]>z)!=(Z[j]>z)&&x<(X[j]-X[i])*(z-Z[i])/(Z[j]-Z[i])+X[i])inn=!inn;
  if(inn){
   levelsGrid[k]=Math.max(levelsGrid[k],Math.round(h*4));
   if(solid)walkGrid[k]=254
  }
 }
}
function fixNav(){
 gridOutline(site.b[0],26);
 for(let id of [3,4,7,15,45,...Array.from({length:17},(_,j)=>j+62)])gridOutline(site.b[id],id===78?24:15.7);
 for(let [x,z,r,h] of [[7.82,-.6,6.6,10.56],[8.65,154.6,4.32,11.93],[229,-143,28,8.64],[-238,474,20,12.41]])gridOutline(Array.from({length:24},(_,j)=>[x+r*cos(ta*j/24),z+r*sin(ta*j/24)]),h)
}
const spanData=site.bridges.map(([id,path])=>{
 const [x,z]=path[0],[a,b]=path.at(-1),d=Math.hypot(a-x,b-z);
 return {id,x,z,ux:(a-x)/d,uz:(b-z)/d,d}
});
function walkingSurface(x,z){
 if(abs(x)>656||abs(z)>578)return -99;
 for(const {id,x:X,z:Z,ux,uz,d} of spanData){
  const u=(x-X)*ux+(z-Z)*uz,v=(z-Z)*ux-(x-X)*uz;
  if(u>=-2.2&&u<=d+2.2&&abs(v)<(id===999?7.34:4.59))return .22+(id===999?1.12:.17)*Math.max(0,1-(u*2/d-1)**2)
 }
 const obstacle=areaAt(x,z);if(obstacle>7.90)return -99;
 if(x>-94&&x<104&&z<-238&&z>-359&&highAt(x,z)>9)return -99;
 if(Math.abs(x-4.1)<22.0&&z<-205.7&&z>-239.5){
  const step=Math.max(0,Math.min(4.43,(-205.7-z)*.150));
  return Math.max(.25,step)
 }
 if(obstacle<.05&&groundGrid[clamp(Math.round(x/4)+192,0,383)+384*clamp(Math.round(z/4)+168,0,335)]<-8)return -99;
 return Math.max(ground(x,z),obstacle)
}
function landing(x,z,yaw){
 let i0=0;
 for(let r=0;r<147;r+=1.46){
  const n=Math.max(1,Math.floor(r*3.0));
  for(let i=0;i<n;i++){
   let f=ta*i/n+yaw,xx=x+sin(f)*r,zz=z+cos(f)*r,h=walkingSurface(xx,zz);
   if(h>=0&&h<2.2&&walkingSurface(xx+1.6,zz)>-.6&&walkingSurface(xx,zz+1.6)>-.6&&walkingSurface(xx-1.6,zz)>-.6&&walkingSurface(xx,zz-1.6)>-.6&&walkingSurface(xx-4.1*sin(yaw),zz-4.1*cos(yaw))>=0)return [xx,zz,h]
  }
 }
 return [8,42,0]
}


const assignment=new Map(),survey=site.b;
function take(ids,label){for(let i of (Array.isArray(ids)?ids:[ids])){if(assignment.has(i))console.warn('duplicate footprint '+i);assignment.set(i,label)}}
function ext(i){const a=survey[i];let x0=1e6,z0=1e6,x1=-1e6,z1=-1e6;for(let [x,z] of a){x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z,z0);z1=Math.max(z,z1)}
 return [(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,x0,z0,x1,z1]}
function roofline(x,z,w,d,y,k='cream',t=.16){
 for(let f of [-1,1]){
  box(x,y,z+f*d*.5,w+t,t*2,t,k);box(x+f*w*.5,y,z,t,t*2,d+t,k)
 }
}
function terrace(x,z,w,d,y,n=4,dir=0){
 const {bx}=frame(x,z,dir);
 for(let i=0;i<n;i++)bx(0,(i+1)*y/n*.5,d*(.5-(i+.5)/n),w,(i+1)*y/n,.035+d/n,'cream');
}
function course(x,z,w,d,y,h,k='cream',out=.14,rot=0){box(x,y,z,w+2*out,h,d+2*out,k,rot)}
function portal(x,z,q,w,h,top=0,signage='',large=false){
 const {pt,bx,win}=frame(x,z,q);
 // Painted steel and glazed entrance screen, stone reveals and cantilever canopy.
 bx(0,h/2+top,.1,w,h,.22,'metal');
 const n=Math.max(2,Math.round((w-.25)/1.04));
 for(let i=0;i<n;i++){
  const a=(i-(n-1)/2)*(w-.18)/n;
  bx(a,top+h/2,.27,(w-.18)/n-.08,h-.23,.11,'glassDark');
  bx(a,top+h*.8,.34,(w-.18)/n,.054,.072,'silver');
  bx(a,top+h*.12,.34,(w-.18)/n,.12,.038,'silver');
  if(i>n/2-2&&i<n/2+1)bx(a+((n/2-i)>.2?.24:-.24),top+1.12,.39,.036,.69,.041,'brass')
 }
 for(let s of [-1,1]){
  bx(s*(w*.5+.2),top+h*.48,.18,.4,h+.14,.45,'cream');
  bx(s*(w*.5+.2),top+.26,.25,.6,.54,.56,'stone')
 }
 const b=large?2.45:1.04;
 bx(0,top+h+.12,b*.5,w+1.2,.36,b+.28,'stone');
 bx(0,top+h+.36,b*.5,w+1.38,.14,b+.4,'cream');
 if(signage)sign(signage,...pt(0,top+h+.75,.32),w*.88,.75,q,'#e1bd76','#50302a')
}
function vent(x,z,y,w=2,d=1.6){
 box(x,y+.13,z,w+.14,.26,d+.14,'concrete');
 box(x,y+.60,z,w,.91,d,'#9b9b93');
 box(x,y+1.09,z,w+.14,.10,d+.12,'#dad9d1');
 for(let s of [-1,1])box(x,y+.60,z+s*d*.5,w*.84,.55,.12,'#474d4d');
 box(x,y+1.16,z,w*.63,.075,d*.66,'metal')
}
function extrude(pts,y0,y1,k,cap=k,factor=1){
 const n=pts.length;
 if(n<3)return;
 const p0=pts.reduce((a,[x,z])=>[a[0]+x/n,a[1]+z/n],[0,0]);
 const p=pts.map(([x,z])=>[p0[0]+(x-p0[0])*factor,p0[1]+(z-p0[1])*factor]);
 const idx=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]);
 for(let i=0;i<n;i++){
  let [x,z]=p[i],[a,b]=p[(i+1)%n];
  if(Math.hypot(x-a,z-b)<.015)continue;
  face([x,y0,z],[x,y1,z],[a,y1,b],[a,y0,b],k)
 }
 for(let [a,b,c] of idx)tri([p[a][0],y1,p[a][1]],[p[c][0],y1,p[c][1]],[p[b][0],y1,p[b][1]],cap)
}
function onRim(pts,fn){
 let area=0,n=pts.length;
 for(let i=0;i<n;i++){let p=pts[i],a=pts[(i+1)%n];area+=p[0]*a[1]-p[1]*a[0]}
 for(let i=0;i<n;i++){
  let [x,z]=pts[i],[a,b]=pts[(i+1)%n],len=Math.hypot(x-a,z-b);if(len<.1)continue;
  const yaw=Math.atan2(z-b,a-x)+(area>0?pi:0);
  fn(frame((x+a)*.5,(z+b)*.5,yaw),len,yaw,i)
 }
}
function patio(x,z,w,d,top,color='stone'){
 box(x,top-.24,z,w,.48,d,'paving');roofline(x,z,w-.19,d-.19,top+.05,color,.15)
}
function roofUnits(x,z,w,d,h,count){
 let n=Math.max(1,count||Math.floor(w/11));
 box(x,h+.24,z,w*.68,.48,Math.min(d*.55,6),'#878981');
 for(let j=0;j<n;j++)vent(x+((j+.5)/n-.5)*w*.68,z,h+.45,Math.min(3,w*.5/n),Math.min(2.4,d*.24))
}
function arcadeSpan(x,z,q,span,top,depth,opt={}){
 const {pt,bx}=frame(x,z,q);
 const bottom=opt.bottom??.04;
 const rim=opt.rim??.28,shin=opt.base??.6,wall=opt.wall||'cream',trim=opt.trim||'stone';
 const r=(span-(opt.pier??.87))*.5,v=(opt.rise??r),head=opt.head??.54;
 const spring=top-v-rim-head;
 const blocks=opt.steps??14;
 for(let s of [-1,1]){
  bx(s*(span/2+r)*.5,(spring+bottom)/2,0,(span/2-r),spring-bottom,depth,wall);
  bx(s*(r+rim*.5),(spring+bottom)/2,0,rim,spring-bottom+.02,depth+.26,trim);
  bx(s*(span/2+r)*.5,bottom+shin*.5,0,span/2-r+.20,shin,depth+.36,trim);
  bx(s*(span/2+r)*.5,spring-.08,0,span/2-r+.19,.166,depth+.34,trim)
 }
 for(let j=0;j<blocks;j++){
  const a=pi*j/blocks,b=pi*(j+1)/blocks;
  const arc=(f,k,l)=>pt((r+k)*cos(f),spring+(v+k)*sin(f),l);
  for(let s of [-1,1]){
   const f=s*depth/2,u=f+s*.12;
   face(arc(a,0,u),arc(b,0,u),arc(b,rim,u),arc(a,rim,u),trim);
   face(arc(a,rim,u),arc(b,rim,u),arc(b,rim,f),arc(a,rim,f),wall);
   const p=(ang)=>pt((span*.5)*cos(ang),top,f);
   face(arc(a,rim,f),arc(b,rim,f),p(b),p(a),wall)
  }
  face(arc(a,0,depth/2+.12),arc(b,0,depth/2+.12),arc(b,0,-depth/2-.12),arc(a,0,-depth/2-.12),'#b2a38e');
 }
 for(let s of [-1,1]){
  let f=s*depth/2;
  for(let j of [-1,1]){
   face(pt(j*(r+rim),spring,f),pt(j*span/2,spring,f),pt(j*span/2,top,f),pt(j*(r+rim),top,f),wall)
  }
 }
 bx(0,top+.09,0,span+.11,.23,depth+.14,trim)
}
function grandPortal(x,z,q,w,label,number=3,variant=0){
 const {pt,bx}=frame(x,z,q);let core=Math.min(w,number===3?18:10.3),d=variant===1?10:6.4,top=variant===1?8.6:7.45;
 let span=core/number;
 for(let i=0;i<number;i++){
  const a=(i+.5-number/2)*span;
  let p=pt(a,0,0);arcadeSpan(p[0],p[2],q,span,top,d,{rim:.37,rise:Math.min(span/2,2.52),wall:variant===2?'cream':'brick',trim:'cream',head:1.7,pier:1.52,steps:18})
 }
 if(w-core>1){
  for(let s of [-1,1]){
   let a=(w+core)*.25*s,sw=(w-core)*.5;
   if(sw>3.1){let p=pt(a,0,0);arcadeSpan(p[0],p[2],q,sw,4.7,3.8,{head:.4,rise:1.46,wall:'cream',trim:'stone'})}
   else bx(a,3,0,sw,6,d*.75,'cream')
  }
 }
 for(let s of [-1,1]){
  bx(s*(core*.5-.32),top*.50,0,.62,top,d+.52,'cream');
  bx(s*(core*.5-.4),.74,0,1.04,1.46,d+.75,'stone')
 }
 bx(0,top+.23,0,core+.85,.26,d+.75,'stone');bx(0,top+.52,0,core+1.23,.32,d+.97,'cream');
 bx(0,top+.7,0,core+.18,.15,d+.2,'roof');
 if(label){
  sign(label.split('').join(' '),...pt(0,top-.77,d*.5+.14),Math.min(7.7,core-.45),1.46,q,'#e8c783','transparent','KaiTi');
  sign(label,...pt(0,top-.77,-d*.5-.14),5.2,1.17,q+pi,'#dabb80');
 }
 for(let i=1;i<number;i++){
  let a=(i-number/2)*span;bx(a,top/2,d*.5+.13,.77,top,.26,'cream');
  bx(a,3.26,d*.5+.33,.44,3.2,.11,'#82332d')
 }
 shadow(x,z,w*1.25,d*1.42,.51,q)
}
function campusWing(x,z,w,d,floors=4,option={}){
 const q=option.yaw||0;const {bx,pt}=frame(x,z,q);
 const y=option.y??0,fh=option.fh??4.18,top=y+fh*floors+.32;
 const mode=option.mode||'',brick=option.brick||'brick',cap=option.cap??.22;
 bx(0,(y+top)/2-.09,0,w,top-y+.18,d,brick);
 bx(0,y+.34,0,w+.46,1.11,d+.46,'granite');
 bx(0,y+.86,0,w+.32,.31,d+.32,'stone');
 bx(0,y+fh*.58,0,w+.11,fh-.45,d+.11,option.solid?brick:'cream');
 bx(0,y+fh+.09,0,w+.56,.30,d+.56,'cream');
 bx(0,y+fh+.35,0,w+.35,.17,d+.35,'stone');
 bx(0,top-fh*.46,0,w+.24,fh-.12,d+.24,'cream');
 for(let [bottom,ww,hh,tt] of [[top-fh,.62,.27,'cream'],[top-fh+.38,.43,.20,'stone'],[top-.64,.51,.22,'stone'],[top-.23,.80,.32,'cream']])bx(0,bottom,0,w+ww,hh,d+ww,tt);
 for(let side=0;side<4;side++){
  if(option.skip?.includes(side))continue;
  const a=q+side*pi/2,L=side%2?d:w,F=(side%2?w:d)/2;
  const f=frame(x+F*sin(a),z+F*cos(a),a);
  let num=Math.max(2,Math.round((L-1.6)/(option.spacing||3.76))),step=(L-1.6)/num;
  if(side%2&&option.ends!==false){
   let span=L*.52,coverW=Math.min(5.2,L*.32),h=(floors-1)*fh;
   f.bx(0,y+h*.51,.17,span,h-.45,.48,brick);
   f.bx(0,y+1.43,.345,L-.05,2.91,.37,'cream');
   f.bx(0,y+3.03,.257,L+.12,.194,.66,'stone');
   f.bx(0,y+h*.51,.428,coverW+.57,h-.96,.25,'stone');
   f.bx(0,y+h*.51,.564,coverW,h-1.04,.21,'curtain');
   for(let j of [-1,1]){
    if(L>13)f.bx(j*L*.344,y+h*.5,.17,L*.073,h-.39,.39,brick);
    f.bx(j*(coverW/2+.12),y+h*.5,.68,.23,h-.84,.19,'cream');
    f.bx(j*(L*.5-.35),y+h*.5,.19,.61,h-.31,.36,brick)
   }
   f.bx(0,y+fh-.14,.75,coverW+1.05,.40,1.21,'cream');
   f.bx(0,y+.48,.53,coverW+.62,.72,.74,'stone');
   for(let s of [-1,1]){f.bx(s*(coverW/2+.63),y+h*.657,.31,.16,h*.605,.22,'#ac8270')}
   if(!option.noEndDoor)portal(...f.pt(0,y,1.02).filter((_,j)=>j!==1),a,Math.min(3.2,L*.31),fh-.82,y)
  }
  for(let j=0;j<num;j++){
   let xx=(j+.5-num/2)*step,width=Math.min(2.71,step*.68);
   const trim=j===0||j===num-1;
   let end=side%2&&option.ends!==false;
   if(!end){
    if(j==Math.floor(num*.5)&&side===0&&option.entry)portal(...f.pt(xx,0,.11).filter((_,k)=>k!==1),a,step*.91,fh-.67,y,option.entry);
    else f.win(xx,y+fh*.56,.109,width*.92,fh*.53,0);
    if(floors>2)f.bx(xx,y+(floors*.5)*fh,.047,width+.34,fh*(floors-2)-.48,.168,option.lightPiers?'cream':'brickDark');
    for(let i=1;i<floors-1;i++){
     f.win(xx,y+fh*(i+.54),.157,width*.96,fh*(option.narrow?.53:.608),0);
     if(i>1){
      f.bx(xx,y+i*fh+.07,.175,width*.97,fh*.245,.13,'cream');
      f.bx(xx,y+i*fh+.05,.262,width*.82,fh*.156,.072,'#c7b59d')
     }
    }
    if(floors>2&&(!trim||L<15))f.bx(xx+step/2,y+fh*floors/2,.13,.29,fh*(floors-2)-.32,.37,brick);
   }
   f.win(xx,top-fh*.52,.158,width*.968,fh*.51,0);
   f.bx(xx-step*.49,top-fh*.51,.166,.18,fh-.53,.28,'stone');
   if(option.accent&&j%3===0)f.bx(xx,top-fh+.19,.26,width+.19,.22,.35,'cream')
  }
  for(let s of [-1,1]){
    f.bx(s*(L/2-.48),top-fh*.485,.17,.67,fh-.26,.35,'cream');
    if(!(side%2)&&L>28){
      f.bx(s*(L/2-.56),y+(top-y)/2,.338,.144,top-y-.54,.133,'#a49d90');
      for(let j=1;j<floors;j++)f.bx(s*(L/2-.56),y+fh*j,.345,.208,.113,.199,'silver');
    }
  }
 }
 if(option.flat){
  bx(0,top,.0,w+.6,.35,d+.6,'roof');
  if(!q){roofline(x,z,w,d,top+.34);roofUnits(x,z,w,d,top+.18)}
 }else{
  let rise=option.rise??Math.min(4.5,Math.min(w,d)*.154+.16);
  hip(x,top,z,w+.4,d+.4,rise,option.over??1.25,option.roof||'tile','cream',cap,q);
  if(option.crown){
   bx(0,top+rise+.12,0,w*.51,.28,Math.max(1,(d+2.9)*cap),'#b1afa5')
  }
 }
 return top
}
function generalBuilding(i,levels,opt={}){
 const p=survey[i], [x,z,w,d]=ext(i),h=opt.fh||3.92,y0=opt.y??0,y=y0+levels*h,modern=opt.style==='modern',lab=opt.style==='lab',solid=opt.solid;
 const cl=opt.wall||(lab?'brick':modern?'concrete':'brick');
 take(i,opt.title||'university');
 extrude(p,y0-.22,y,cl,'roof');
 let minLen=999,roofseg;
 onRim(p,({bx,pt,win},L,q,side)=>{
  if(L<.66)return;
  const N=Math.max(1,Math.round(L/(opt.pitch||3.95))),bay=L/N;
  bx(0,y0+.38,.05,L,.8,.24,'granite');
  for(let [level,th,dy,co] of [[y-.13,.27,.54,'cream'],[y-.54,.13,.28,'stone'],[y0+h,.27,.38,'stone'],[y+.22,.47,.29,'concrete']]){
   bx(0,level,.08,L+.21,th,dy,co)
  }
  if(modern||lab){
   for(let t=2;t<levels;t++)bx(0,y0+t*h,.18,L,.27,.46,modern?'white':'stone')
  }else if(levels>2){
   bx(0,y-h*.51,.012,L,h-.12,.175,'cream');
   bx(0,y-h,.09,L+.2,.26,.38,'stone')
  }
  if(L>minLen||!roofseg)roofseg=pt(0,0,0);
  if(L<2.8||solid)return;
  for(let j=0;j<N;j++){
   const a=(j+.5-N/2)*bay;
   if(modern&&j%4===0)bx(a+bay*.5,y0+levels*h*.5,.09,.37,h*levels,.55,'stone');
   for(let k=0;k<levels;k++){
    const hh=(k+.54)*h+y0;
    if(k===0&&(side%3===0||L>48)&&j===Math.floor(N/2)&&L>12){
     let p0=pt(a,y0,.20);portal(p0[0],p0[2],q,Math.min(3.44,bay-.26),h-.82,y0);
    }else{
     let ww=bay*(lab?.78:modern?.835:.626);
     if(k==0&&opt.shop)bx(a,hh,.196,ww+.1,h*.84,.17,'curtain');
     else win(a,hh,.156,ww,h*(modern?.60:.53),modern?1:0)
    }
   }
   if(!modern&&!lab&&levels>2)bx(a+bay*.49,y0+h*(levels*.5),.09,.24,(levels-2)*h-.22,.32,'brickDark')
  }
 });
 if(!opt.noRoof&&w>12&&d>9){
  let x0=opt.hvac?.[0]??x,z0=opt.hvac?.[1]??z;
  roofUnits(x0,z0,Math.min(w*.53,23),Math.min(d*.43,9),y,Math.max(1,Math.floor(w/23)))
 }
 return y
}
function buildCampus(G){
 take([0,1,2],'Athletics');take(37,'Library');academic();housing();specialBuildings();siteDetail();
 if(typeof district==='function')district();
 const missing=site.b.map((_,i)=>i).filter(i=>!assignment.has(i));
 if(missing.length)throw Error('Missing footprint IDs '+missing.join(','));

}


function clockTower(x,z){
 const w=8.45,y=33.12;
 box(x,y/2,z,w,y,w,'brick');
 box(x,2.52,z,w+.69,5.04,w+.69,'cream');
 for(let [a,W,h,m] of [[.28,9.76,.56,'granite'],[.82,9.52,.46,'cream'],[4.97,9.5,.4,'stone'],[5.38,9.87,.42,'cream'],[5.75,9.25,.25,'stone'],[26.8,8.75,.28,'stone'],[31.91,9.36,.3,'cream'],[32.33,9.83,.43,'stone'],[32.68,10.1,.38,'cream'],[34.79,10.36,.38,'stone'],[35.06,10.89,.23,'cream']])box(x,a,z,W,h,W,m);
 box(x,33.69,z,8.5,2.36,8.5,'cream');
 for(let j=0;j<4;j++){
  const q=j*pi/2,{pt,bx}=frame(x,z,q),f=w/2;
  for(let a of [-1,0,1])bx(a*2.15,2.92,f+.42,.41,2.92,.17,'glassDark');
  bx(0,16.18,f+.055,2.42,20.04,.21,'cream');
  bx(0,16.19,f+.165,1.96,19.74,.116,'curtain');
  bx(0,16.19,f+.253,.092,19.88,.18,'metal');
  for(let m=0;m<14;m++)bx(0,6.41+m*1.50,f+.26,2.05,.052,.09,'metal');
  for(let a of [-1,1]){
   bx(a*3.43,18.86,f+.05,.68,25.89,.33,'brickDark');
   bx(a*3.44,18.86,f+.24,.49,25.89,.22,'brick');
   bx(a*1.33,16.32,f+.078,.24,20.26,.32,'brickDark');
  }
  for(let i=-3;i<=3;i++)bx(i*1.03,33.64,f+.12,.26,1.78,.19,'stone');
  bx(0,29.24,f+.35,4.35,4.44,.55,'stone');
  bx(0,29.24,f+.63,4.12,4.19,.15,'cream');
  bx(0,29.24,f+.74,3.8,3.85,.10,'#fbf8eb');
  for(let i=0;i<60;i++){
   let a=i*ta/60;
   const P=r=>pt(sin(a)*r,29.24+cos(a)*r,f+.822);
   beam(P(1.69),P(i%5===0?1.39:1.55),i%5==0?.096:.03,.053,'metal')
  }
  for(let i of [3,6,9,12]){
   const a=i/12*ta;sign(String(i),...pt(sin(a)*1.12,29.24+cos(a)*1.12,f+.864),.51,.49,q,'#26262a','transparent','Georgia')
  }
  for(let [a,r,t] of [[-1.024,1.04,.13],[.94,1.43,.10]])beam(pt(0,29.24,f+.90),pt(r*sin(a),29.24+r*cos(a),f+.91),t,.10,'metal');
  post(pt(0,29.24,f+.93),pt(0,29.24,f+1.02),.135,'bronze',12)
 }
 hip(x,35.27,z,9.85,9.85,2.34,1.22,'tile','cream',.28);
 post([x,37.58,z],[x,38.52,z],.085,'brass');
 shadow(x,z,17,17,.4);
}
function wallGate(x,z,q,width,label,style=0){
 const {pt,bx}=frame(x,z,q);let w=Math.min(width*.62,14.4),h=7.1,core=style===1?10:style===2?9.8:4.7;
 function opening(a,b,tw,th,d,column,topcol){
  for(let s of [-1,1]){
   let xx=a+s*(tw*.5-column*.5);
   bx(xx,th/2,b,column,th,d,'cream');
   bx(xx,.47,b,column+.18,.91,d+.33,'stone');
   bx(xx,th-2.34,b,column+.20,.27,d+.28,'stone')
  }
  bx(a,th-1.05,b,tw,2.1,d,topcol);
  bx(a,th-.25,b,tw+.55,.27,d+.45,'stone');
  bx(a,th+.10,b,tw+.79,.22,d+.63,'cream');
  bx(a,th+.276,b,tw+.13,.167,d+.1,'roof');
 }
 opening(0,0,w,h,core,1.72,'cream');
 for(let s of [-1,1]){
  let f=(w+width)*.25*s;
  opening(f,0,(width-w)/2+.12,5.68,2.59,.77,'cream');
  for(let u of [-1,1]){
   bx(s*(w/2-.91),2.98,u*(core/2+.065),.86,3.69,.13,'#883c32');
   for(let j=-1;j<2;j++)bx(s*(w/2-.91)+j*.16,3.08,u*(core/2+.146),.062,2.17,.026,'brass')
  }
  sign(label.split('').join(' '),...pt(0,h-1.13,s*(core/2+.035)),5.33,1.17,q+(s<0?pi:0),'#51332b');
 }
 if(style===1){bx(0,h+1.26,0,w,2.37,core,'brick');bx(0,h+2.55,0,w+.54,.31,core+.45,'cream')}
 shadow(x,z,width+4,core*1.7,.45,q)
}
function arcBuilding(x,z,r,start,end,h,cap=0,steps=25,w=0){
 const p=(a,d,y)=>[x+sin(a)*d,y,z+cos(a)*d];
 gridOutline([[x,z],...Array.from({length:steps+1},(_,j)=>[x+r*sin(start+(end-start)*j/steps),z+r*cos(start+(end-start)*j/steps)])],h+cap);
 const s=(end-start)/steps;
 for(let j=0;j<steps;j++){
  let a=start+j*s,b=a+s,c=(a+b)*.5;
  for(let [y,v,d,k] of [[-.08,.54,r+.18,'granite'],[.54,1.1,r+.18,'cream'],[1.1,h-.8,r,'brick'],[h-.8,h-.46,r+.32,'stone'],[h-.46,h,r+.62,'cream'],[h,h+.19,r+.7,'#e1ddc6'],[h+.19,h+.43,r+.38,'tile']]){
   face(p(a,d,y),p(b,d,y),p(b,d,v),p(a,d,v),k)
  }
  let p1=p(a,r,.99),p2=p(b,r,.99);
  const bay=2*Math.sin(s/2)*r,L=r*Math.cos(s/2);
  if(w>0){
   face(p(a,r-.07,h+.08),p(b,r-.07,h+.08),p(b,r-w,h+cap),p(a,r-w,h+cap),'tile');
   face(p(a,r-w,h+cap),p(b,r-w,h+cap),p(b,r-w-1,h+.16),p(a,r-w-1,h+.16),'stone')
  }
  tri(p(a,r+.08,h-.016),p(b,r+.08,h-.016),p(c,0,h-.016),'roof');
  if(j%6!==5){
   const {bx}=frame(x,z,c);
   bx(0,(h+.39)*.50,L+.07,bay*.71,h-2.5,.21,'curtain');
   if(j%4===0)bx(bay*.5,h*.48,L+.21,.33,h-.9,.53,'cream')
  }
 }
}
function academic(){
 function wing(x0,z0,x1,z1,t=4,opts={}){
  const d=x1-x0,w=z1-z0,a=d>w;
  return campusWing((x1+x0)*.5,(z1+z0)*.5,a?d:w,a?w:d,t,{yaw:a?0:pi/2,...opts})
 }
 function link(x0,z0,x1,z1,h=7.18,k='cream'){
  const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
  box(x,h/2,z,w,h,d,k);box(x,h,z,w+.49,.28,d+.46,'cream');box(x,h+.23,z,w,.24,d,'roof');
  for(let s of [-1,1]){
   const {bx}=frame(x,z,w>d?s>0?0:pi:s*pi/2),n=Math.floor(Math.max(w,d)/3.2);
   for(let j=0;j<n;j++)bx((j+.5-n/2)*(Math.max(w,d)-1)/n,h*.54,Math.min(w,d)*.5+.09,1.68,h*.69,.21,'curtain')
  }
 }
 // The central paired courts facing the east–west promenade.
 take(31,'知行园');
 wing(-99.7,-87.5,-35.26,-70.3,4,{entry:'',skip:[]});
 wing(-105,-43.74,-42,-25.1);
 wing(-124.3,-52.1,-106.5,-26.6,4,{cap:.42,fh:4.23,ends:false});
 link(-108.5,-73.8,-101.67,-43.2,7.85);
 grandPortal(-45.77,-56.92,pi/2,27.78,'知行园',3);
 wing(-53.11,-65.6,-40.3,-47.6,2,{fh:3.88,y:7.8,flat:true,ends:false});
 take(32,'明堂园');
 wing(-105.4,20.82,-42.86,38.7);wing(-109.1,67.47,-33.95,86.56);
 wing(-124.08,23.12,-106.34,46.14,4,{cap:.34,fh:4.23,ends:false});
 link(-117.9,45.6,-111.1,71.25,8.5);link(-121.4,49.05,-108.3,59.04,11.3,'brick');
 grandPortal(-48.72,53.35,pi/2,28.76,'明堂园',3,2);
 wing(-51.5,46.16,-43.91,63.31,1,{fh:3.13,y:7.7,flat:true,ends:false});
 link(-35,71.6,-25,81,11.69,'brick');
 clockTower(-24.83,75.03);
 take(85,'敏讷园');
 wing(54.0,-45.67,130.3,-24.38,4,{spacing:3.94,cap:.18});
 wing(42.89,-90.16,94.14,-71.95);
 wing(111.75,-89.98,146.58,-56.92,4,{cap:.46,ends:false,spacing:4.02,fh:4.27});
 link(92.1,-85.13,112.3,-73.54,9.31,'brick');
 link(116.41,-59.13,126.24,-43,10.4,'brick');
 grandPortal(61.72,-58.56,-pi/2,26.86,'敏讷园',3,1);
 take(30,'勤拙园');
 wing(54.39,19.09,130.0,39.46,4,{cap:.22});
 wing(50.34,67.23,124.17,84.6,4,{});
 wing(127.1,67.13,145.21,84.8,4,{fh:4.27,cap:.49,ends:false});
 link(122,73.43,128.8,78.5,11.64,'brick');
 grandPortal(60.13,53.35,-pi/2,27.6,'勤拙园',3,1);
 // laboratory and teaching quadrangles framing the square
 take(83,'槿勤园');
 wing(-194.2,119.6,-147.55,137.63,4,{cap:.21});wing(-198.43,168.89,-147.6,190.06,4,{cap:.22});
 wing(-133.59,117.28,-81,137.61,4,{cap:.23});wing(-133.15,169.27,-80.97,188.11,4,{cap:.25});
 wing(-150.39,141.81,-129.77,165.32,4,{ends:false,cap:.4});
 link(-143.21,119.58,-137.12,188.01,8.39,'cream');
 link(-150,122.97,-132,130.83,9.47,'brick');link(-148,173.95,-131,183.32,9.17,'brick');
 grandPortal(-88.61,153.3,pi/2,32.01,'槿勤园',1,2);
 take(84,'丁馨园');
 wing(94.01,117.73,151,137.71);wing(93.42,168.22,150.19,187.66);
 wing(157.71,119.57,206.78,135.73,4,{cap:.21});wing(157.86,169.64,208.26,186.45,4,{cap:.21});
 link(148.74,116.03,158.17,182.74,11.95,'brick');
 link(149,122.3,164,132.13,12.53,'brick');link(147,171.51,159.55,183.6,11.55,'brick');
 post([154.29,.19,153.65],[154.29,11.8,153.65],11.23,'brick',32);
 arcBuilding(154.29,153.65,11.25,0,ta,12.1,1,26,6);
 post([154.29,12.2,153.65],[154.29,14.95,153.65],11.74,'tile',32,5.34);
 wallGate(103.3,153.18,-pi/2,31.12,'丁馨园');
 take([33,34],'远志园');
 wing(-128.2,208.16,-15.92,225.78,4,{});
 wing(-128.25,225.5,-109.09,260.17,4,{});
 wing(-68.74,250.9,-15.36,267.88,4);
 link(-80.5,223.5,-67.6,266.4,12.75,'brick');
 wing(-88.3,232.3,-67.8,253.4,4,{ends:false,cap:.54});
 arcBuilding(-77.45,260.26,17.92,-pi*.48,.18,7.47,2.26,14,9);
 wallGate(-23.56,238.4,pi/2,25.93,'远志园',1);
 take([35,36],'文华园');
 wing(29.48,208.27,101.49,224.86,4);wing(30.21,249.63,102.42,266.03,4);
 link(95.66,224.55,110.95,250.94,11.81,'brick');
 arcBuilding(109.13,238.44,26.25,.12,pi-.11,11.45,3.12,30,11.8);
 box(108.33,6.03,238.33,7.16,12.06,48.38,'brick');
 roofUnits(110.61,238.44,12,16,12.19,2);
 wallGate(38.26,237.18,-pi/2,25.28,'文华园',2);
 // Delicate balustrades, sunshades and stone planters in the study courts
 for(const [x,z,w,d] of [[-76,-56,31,9],[-82,53.33,31,10],[89,-57,30,8],[94,54.1,37,8],[-111.38,153.1,19,10],[-170.52,153.4,20,11],[124.9,153.24,21,10],[186,153.24,24,10],[63,237.56,26,7],[-48,238.64,25,7]]){
  for(let s of [-1,1]){
   box(x,.31,z+s*d/2,w,.59,.65,'stone');
   box(x,.61,z+s*d/2,w+.14,.12,.79,'cream');
   box(x,.59,z+s*(d/2-1.13),w-.19,.9,1.57,'green');
   const count=Math.floor(w/6);
   for(let j=0;j<count;j++)site.trees.push([x+(j+.5-count/2)*5.82,.02,z+s*(d/2-1.31),2.75+rnd()*1.08,'shrub',Math.round(rnd()*999999)])
  }
 }
}


function residence(x,z,W,D,number,western=false,yaw=0,config={}){
 const fh=western?3.29:3.37,levels=config.levels||6,H=levels*fh+.68;
 const front=D*.5,edge=W*.5;
 const {pt,bx}=frame(x,z,yaw);
 const k=western?'masonry':'redBrick';
 const depth=western?1.12:1.55;
 bx(0,H/2-.06,0,W,H+.12,D-depth*2,k);
 bx(0,.71,0,W+.18,1.48,D-.08,'cream');
 bx(0,2.38,0,W,2.21,D-.10,western?'cream':'brick');
 bx(0,3.54,0,W+.41,.47,D+.25,'cream');
 bx(0,3.97,0,W+.12,.31,D+.12,'stone');
 bx(0,H-fh*.5,0,W+.11,fh,D-depth*1.35,'cream');
 bx(0,H-fh,0,W+.31,.28,D+.33,'cream');
 bx(0,H-.23,0,W+.66,.43,D+.59,'stone');
 bx(0,H+.05,0,W+1.4,.24,D+1.3,'cream');
 const count=Math.max(5,Math.round((W-1.42)/(western?3.92:4.01))),w=(W-1.42)/count;
 // Shared vertical stair cores interrupt the open loggias.
 for(let side of [-1,1]){
  const dir=yaw+(side===1?0:pi),{bx,pt,win}=frame(x,z,dir);
  const a=front;
  const towers=W>45?[Math.round(count*.18),count-1-Math.round(count*.18)]:[Math.floor(count*.49)];
  for(let n=0;n<count;n++){
   const xx=(n+.5-count/2)*w;
   const lift=towers.includes(n),small=!western&&(n===towers[0]+1||n===towers[1]-1||n===towers[1]-2);
   if(lift){
    bx(xx,H/2+.63,a-.11,w+.15,H+1.22,1.68,k);
    bx(xx,H/2+1.89,a+.74,w*.56,H-3.1,.23,'cream');
    for(let i=1;i<levels;i++){
     win(xx,fh*(i+.58)+.49,a+.88,w*.395,fh*.54,3);
     if(i!==levels-1)bx(xx,fh*(i+1.09)+.53,a+.856,w*.42,.61,.09,'#c7b9a5');
    }
    bx(xx,H+1.41,a-.22,w+.62,.36,2.48,'stone');
    bx(xx,H+1.64,a-.18,w+.85,.20,2.74,'cream');
    bx(xx,H+1.77,a-.17,w+.31,.128,2.29,'roof');
    if(side===1){
     let p=pt(xx,0,a+.86);portal(p[0],p[2],dir,2.25,2.87,.17);
     bx(xx,.104,a+1.52,4.14,.21,1.42,'stone')
    }else win(xx,2.05,a+.83,1.67,1.85,3)
   }else{
    if(n===0||n===count-1){
     const u=n===0?-1:1;
     bx(u*(edge-.29),H/2,u*0+a-.58,.65,H,1.71,k);
    }
    win(xx,2.17,a+.074,w*.7,1.81,1);
    if(small){
     bx(xx,H*.5+1.74,a-.75,w-.015,H-3.6,1.51,k);
     bx(xx,H-fh*.5,a+.08,w,fh-.31,.19,'cream');
     for(let i=1;i<levels;i++)win(xx,fh*(i+.54)+.43,a+.172,w*.432,fh*.58,3)
    }else{
     const pw=western?.65:n%3===0?.37:1.02;
     bx(xx-w*.5+pw*.5-.27,(H+3.89)/2,a-depth/2+.063,pw,H-3.76,depth+.36,n%4===2||western&&n%4===1?'cream':k);
     if(pw>.74&&!western){
      for(let j=1;j<levels-1;j++)bx(xx-w*.5+pw*.5-.27,(j+.62)*fh+.22,a+.277,.52,fh*.75,.11,'#492d2d')
     }
     for(let j=1;j<levels;j++){
      const y=j*fh+.46;
      // Wall, open shadow recess, aluminum balcony door and cast stone parapet
      bx(xx,y+fh*.46,a-depth+.068,w-.03,fh-.17,.178,j===levels-1?'#8f8779':'#492e2d');
      bx(xx,y+1.47,a-depth+.175,w*.705,2.59,.094,'window1');
      bx(xx,y+.04,a-depth*.46,w+.01,.19,depth+.14,'stone');
      bx(xx+.12,y+.47,a-.084,w-.34,.80,.24,western?'cream':j===levels-1?'cream':'brick');
      bx(xx+.12,y+.92,a-.065,w-.31,.14,.29,'cream');
      bx(xx+.1,y+1.20,a+.012,w-.34,.048,.062,western?'#ded6bb':'metal');
      if((j+2*n)%4===1||n%7===0){
       const color=pick(['#b5a490','#c1ccca','#656a7a','#484749','#a7b3b3','#e5e3d8','#59637a']);
       bx(xx+.15,y+1.73,a-.69,w*.64,.045,.045,'silver');
       bx(xx+.41,y+1.42,a-.67,.38+rnd()*.41,.61+rnd()*.44,.054,color)
      }
     }
    }
   }
  }
  bx(0,H-1.63,a-.39,W-.01,3.18,.79,'cream');
  for(let n=0;n<count;n++){
   if(towers.includes(n))continue;
   const xx=(n+.5-count/2)*w;
   bx(xx,H-1.7,a+.047,w*.69,1.91,.132,'window0')
  }
 }
 for(let s of [-1,1]){
  const q=yaw+s*pi*.5,{bx,pt,win}=frame(x,z,q),a=edge;
  bx(0,H*.50,a-.11,D,H,.32,k);
  bx(0,.83,a+.11,D+.16,1.74,.34,'cream');
  bx(0,H-1.73,a+.12,D+.16,3.45,.42,'cream');
  bx(0,H-fh-.06,a+.19,D+.29,.25,.49,'stone');
  bx(0,H-1.61,a+.34,1.34,.9,.13,'window3');
  bx(0,(H-fh+.38)*.5,a+.193,3.48,H-fh-.72,.52,k);
  for(let i=0;i<levels-1;i++)win(0,fh*(i+.59)+.38,a+.48,1.66,1.48,3);
  if(!western){
   for(let j of [-1,1]){
    let u=j*D*.218;
    bx(u,H*.44,a+.21,2.6,H-fh-1.26,.41,'brickDark');
    bx(u,H*.44,a+.47,2.13,H-fh-1.51,.19,'#44353b');
    for(let n=0;n<26;n++)bx(u,1.86+n*.58,a+.572,2.12,.071,.074,'#695359')
   }
  }
  if(number){
   sign(String(number),...pt(-D*.387,H-5.31,a+.147),2.7,2.0,q,'#e5c695','transparent','Georgia');
   if(!western)bx(-D*.379,H-6.31,a+.14,1.95,.065,.09,'#d7bc83')
  }
 }
 hip(x,H+.38,z,W+.23,D+.2,D*.173,1.15,'darkSlate','cream',western?.13:.26,yaw);
 if(W>28&&D>13.4){
  const n=Math.floor((W-16)/2.12);
  for(let j=0;j<n;j++){
   let xx=(j-(n-1)*.5)*2.1,h=H+.65+D*.173;
   bx(xx,h,0,2.062,.129,4.09,'pv');
   if(j%2===0)bx(xx,h+.10,0,.068,.115,4.23,'silver');
  }
  for(let k of [-1,0,1])bx(0,H+.73+D*.173,k*2.013,2.1*n,.12,.082,'silver')
 }
}
function connectingBlock(i){
 const [x,z,w,d]=ext(i);take(i,'Residence annex');
 const yaw=w>d?pi/2:0,L=Math.max(w,d),b=Math.min(w,d);
 const {bx}=frame(x,z,yaw);
 bx(0,2.25,0,4.72,4.53,L,'cream');
 bx(0,4.56,0,5.27,.32,L,'stone');
 bx(0,4.73,0,4.8,.18,L,'roof');
 const len=Math.min(17,L);
 campusWing(x,z,len,b,2,{fh:3.48,spacing:3.55,yaw:yaw+pi/2,flat:true,ends:false,solid:true});
 for(let s of [-1,1]){
  for(let k of [-1,1])if(L>25)bx(s*2.41,2.31,k*(len+L)*.25,.25,2.19,(L-len)*.5-.56,'curtain');
 }
}
function housing(){
 let known={16:32,17:22,18:31,19:23,20:24,21:29,22:28,23:25,24:21,25:19,26:18,27:17,28:27,29:26};
 for(let i=8;i<30;i++){
  if(i===15)continue;
  take(i,'East residential');let [x,z,w,d]=ext(i);
  residence(x,z,w-.75,d-.55,known[i],false,0)
 }
 for(let i of [38,39,40,42,43,44,48,49,50]){
  take(i,'West residential');let [x,z,w,d]=ext(i);
  residence(x,z,w-.50,d-.22,null,true,0,{levels:6})
 }
 take(41,'Western residence');
 residence(-521.66,-304.93,38.39,18,null,true,0);
 residence(-490.76,-296.6,36.64,17.46,null,true,0);
 take(47,'Northwest residence');
 campusWing(-385.9,-327.97,42.5,17.74,5,{fh:3.66});
 campusWing(-374.43,-294.91,48.55,18.64,5,{fh:3.66,yaw:pi/2});
 take(51,'West services');
 campusWing(-593.37,-63.28,55.48,18.84,4,{flat:true,ends:false,fh:3.83});
 campusWing(-558.81,-47.98,71.88,18.41,4,{flat:true,ends:false,fh:3.89});
 campusWing(-554.54,-72.19,31.25,23.72,3,{flat:true,ends:false,yaw:pi/2});
 campusWing(-588.5,-41.43,23.13,13.07,2,{flat:true,ends:false});
 portal(-591,-34.9,0,5.4,3.25,.12);
 for(let i of [46,52,53,54,55,56,57,58,59,60,61,79,80,81,82])connectingBlock(i)
}


function archedLight(x,z,q,w,y,h,type=0){
 const {pt,bx}=frame(x,z,q),r=w/2,ring=.27,bot=h-r,pr=type?'stone':'cream';
 bx(0,y+bot/2,.095,w,bot,.235,'curtain');
 for(let s of [-1,1])bx(s*(w+.275)*.5,y+bot/2,.14,.275,bot,.35,pr);
 for(let i=0;i<16;i++){
  function a(j,o,k){let u=j*pi/16;return pt((r+o)*cos(u),y+bot+(r+o)*sin(u),k)}
  tri(pt(0,y+bot,.20),a(i,0,.2),a(i+1,0,.2),'glass');
  face(a(i,0,.285),a(i+1,0,.285),a(i+1,ring,.285),a(i,ring,.285),pr);
  if(i%4===0)beam(a(i,0,.276),pt(0,y+bot,.276),.068,.068,'metal')
 }
 bx(0,y+bot,.29,w,.15,.11,'metal');bx(0,y,.19,w+.56,.22,.46,'cream');
 bx(0,y+h+.13,.34,.32,.49,.21,'cream')
}
function dining(i,direction){
 take(i,i===15?'Activities':'Dining');
 const south=direction===1;const [x,z,w,d]=ext(i),p=survey[i],Y=16.95;
 extrude(p,-.16,Y,'brickDark','roof');
 onRim(p,({bx,pt,win},L,q,side)=>{
  if(L<.2)return;
  const c0=pt(0,0,0);let isArc=c0[0]>471&&abs(c0[2])<46&&L<10;
  bx(0,.68,.018,L+.15,1.37,.54,'stone');
  bx(0,4.14,.11,L+.18,.29,1.05,'stone');bx(0,4.53,.14,L+.21,.33,1.17,'cream');
  bx(0,Y-.42,.13,L+.43,.39,.66,'cream');bx(0,Y-.13,.26,L+.54,.31,1.18,'stone');
  bx(0,Y+.22,.15,L+.37,.37,.77,'cream');
  bx(0,Y+1.18,.08,L+.18,.19,.49,'cream');
  let nr=Math.max(1,Math.floor(L/1.05));
  for(let j=0;j<nr;j++)bx((j+.5-nr/2)*L/nr,Y+.70,.12,.19,.96,.29,'cream');
  if(L<2.1)return;
  const n=Math.max(1,Math.round((L-.54)/4.86)),step=(L-.54)/n;
  for(let j=0;j<n;j++){
   let a=(j+.5-n/2)*step,ww=step*.63;
   if(isArc){
    const P=pt(a,0,.21);
    archedLight(P[0],P[2],q,Math.min(4.5,step*.68),5.31,9.96);
    bx(a-step*.5,10.48,.46,.54,11.67,.88,'cream');
    bx(a-step*.5,2.08,.46,.98,4.14,1.12,'cream');
    bx(a,2.08,.08,step-.38,3.98,.16,'curtain')
   }else{
    bx(a,10.48,.08,ww+.38,10.11,.34,'cream');
    win(a,7.36,.25,ww*.72,3.64,2);win(a,13.07,.25,ww*.72,3.59,2);
    bx(a,10.21,.23,ww*.79,1.28,.17,'#cfbda3');
    bx(a,10.29,.34,ww*.60,.79,.103,'cream');
    if(L>20){
     bx(a,2.12,.076,Math.max(1,step-.59),3.91,.198,'curtain');
     let k=pt(a,0,1.17);arcadeSpan(k[0],k[2],q,step,4.18,1.6,{rim:.17,rise:1.26,pier:.82,head:.20,steps:7});
    }else win(a,2.27,.17,ww,2.75,2)
   }
  }
 });
 const xa=south?485.18:484.47,za=south?-31.8:28.34,q=south?pi*.245:pi*.76;
 const xyz=south?[484.45,-33.16]:[483.53,29.24];
 const Hq=frame(xyz[0],xyz[1],q);
 Hq.bx(0,5.33,1.24,13.3,1.5,.18,'#64372b');
 sign(south?'五 味 食 府':'大学生活动中心',...Hq.pt(0,5.29,1.36),11.65,1.31,q,'#efc680');
 box(x-11,Y+1.65,z-3,32,3.35,d*.72,'cream');
 box(x-11,Y+3.26,z-3,33,.54,d*.72+1.2,'stone');
 if(south){
  for(let j=0;j<4;j++)box(x-11,Y+3.74,z-20+j*11.3,25,.73,10,'glassLight');
  for(let j=-2;j<=2;j++)box(x-11+j*5,Y+4.18,z-3,.23,.26,44,'silver');
  roofUnits(x+21,z-12,22,10,Y+.28,3)
 }else{
  hip(x-11,Y+3.65,z-3,31.8,d*.72,2.5,.9,'tile','cream',.65);
  roofUnits(x+18,z+12,27,10,Y+.28,4)
 }
}
function cafeteria(i,label){
 const [x,z,w,d]=ext(i);
 take(i,'Dining services');
 const p=survey[i],h=16.58;
 extrude(p,-.23,h,'brickDark','roof');
 onRim(p,({bx,pt,win},L,q)=>{
  for(let [H,ht,dep,mat] of [[.42,.84,.42,'granite'],[2.62,3.84,.17,'cream'],[4.82,.5,.75,'stone'],[h-1.09,2.31,.27,'cream'],[h,.31,1.04,'stone'],[h+.31,.22,.66,'cream']])bx(0,H,.044,L+.18,ht,dep,mat);
  if(L<3.1)return;
  let n=Math.max(1,Math.round(L/4.67)),bay=L/n;
  for(let j=0;j<n;j++){
   let xx=(j+.5-n/2)*bay;
   if(j===Math.floor(n/2)&&L>28){
    let r=pt(xx,0,.14);portal(r[0],r[2],q,Math.min(3.66,bay-.51),3.58,.16);
   }else win(xx,2.68,.22,bay*.71,2.64,1);
   if(j>0&&j<n-1){
    const k=pt(xx,0,.035);
    archedLight(k[0],k[2],q,bay*.54,5.36,8.48);
    bx(xx,9.06,.36,bay*.57,1.91,.36,'cream');
    bx(xx,9.19,.57,bay*.44,1.14,.21,'stone')
   }else{
    win(xx,7.21,.09,bay*.56,3.22,2);win(xx,11.64,.09,bay*.56,3.21,2);
   }
   bx(xx-bay*.5,9.67,.17,.41,9.9,.45,'cream')
  }
 });
 const a=i===4?pi:0;
 {const f=frame(x,z,a);sign(label,...f.pt(0,5.58,d/2+.63),11.32,1.61,a,'#e1bb77','#624331');}
 box(x,h+.99,z,w*.77,1.94,d*.59,'cream');box(x,h+1.93,z,w*.79,.28,d*.62,'roof');
 roofUnits(x,z-5,w*.81,13,h+2.1,4);
 for(let r of [-1,1])roofUnits(x,z+r*d*.40,w*.55,9,h,3)
}
function crescent(){
 // Lake promontory with round gallery facing north
 campusWing(256.82,-126.09,54.15,21.78,3,{fh:4.71,cap:.19,ends:false,spacing:4.06});
 campusWing(207.57,-127.91,28.26,30.42,2,{fh:4.73,cap:.52,spacing:4.2,ends:false});
 box(228.3,4.7,-131.25,34,9.4,11.4,'brick');box(228.3,9.47,-131.25,34.4,.41,11.75,'cream');
 for(let j=-2;j<=2;j++)box(228.7+3.64*j,4.44,-125.34,2.81,6.52,.47,'curtain');
 const x=228.78,z=-141.04;
 arcBuilding(x,z,29.3,pi*.5,1.5*pi,8.5,1.64,33,8.15);
 for(let j=0;j<20;j++){
  const q=(j/20+.5)*pi,{bx}=frame(x,z,q);
  bx(0,8.91,17.92,3.04,.84,.21,'cream');
  bx(0,9.42,17.92,3.05,.20,.33,'white');
 }
 roofUnits(232,-149,13,7,8.59,2);
 for(let j=0;j<=18;j++){
  const q=(j/18+.5)*pi,{bx}=frame(x,z,q);
  bx(0,3.61,29.66,.86,6.8,.78,'cream');
  bx(0,.62,29.69,1.08,1.21,.92,'stone');
  bx(0,6.93,29.89,.96,.52,.79,'stone');
  if(j>0&&j!==9&&j!==18){bx(0,2.18,29.72,5.23,1.94,.34,'brickDark');bx(0,3.17,29.78,5.44,.24,.52,'cream')}
 }
 for(let j=1;j<=6;j++){
  const q=Math.PI+(j-3.5)*.043,{bx}=frame(x,z,q);bx(0,3.35,30.24,1.325,4.74,.22,'window2')
 }
 portal(228.82,-171.58,pi,5.22,4.2,.12);
 box(228.75,.17,-176.89,6.72,.38,13.77,'paving');
 box(228.75,.53,-188.74,16.75,1.23,12.2,'wood');roofline(228.75,-188.74,16.75,12.20,1.19,'wood',.15);
 for(let i=0;i<8;i++)box(228.75,.064+i*.069,-179.63-i*.43,6.69,.13+.138*i,.45,'wood');
 for(let [a,b] of [[220.49,-188.91],[237.04,-188.91],[228.75,-194.81]]){
  const q=a===228.75?0:pi/2,{bx}=frame(a,b,q),w=q?12:16.55;
  bx(0,2.02,0,w,.14,.13,'wood');
  for(let j=0;j<=13;j++)bx(w*(j/13-.5),1.58,0,.072,1,.072,'metal')
 }
 // Shallow steps to the shore
 for(let j=0;j<9;j++){
  const a=26-j*.77;
  for(let k=0;k<12;k++){
   let q=-2.49+.10*k;
   let {bx}=frame(184,-145,q);
   bx(0,.075+j*.11,a,a*.103,.135+j*.19,1.1,'stone')
  }
 }
}
function westAcademy(){
 take(86,'West administration');
 campusWing(-391.5,-45.14,100.63,21.53,4,{fh:4.63,entry:'',cap:.16});
 campusWing(-450.69,-83.58,62.66,19.74,4,{fh:4.35,cap:.17});
 campusWing(-414.21,-69.84,49.19,28.45,3,{fh:4.6,flat:true,ends:false});
 campusWing(-430.14,-66.98,33.71,22.83,3,{fh:4.65,yaw:pi/2,flat:true});
 box(-450.06,5.84,-72.78,26.36,11.76,8.46,'brick');box(-450.06,11.76,-72.78,27.28,.51,8.62,'cream');
 portal(-391.8,-34.24,0,7.05,3.92,.17,'',true);
 for(let i=5;i<=6;i++){
  if(i===5){
   take(i,'West research');
   campusWing(-414.52,49.24,40.46,28.2,4,{fh:4.26,flat:true,ends:false});
   campusWing(-431.23,75.47,74.62,25.04,4,{fh:4.20,cap:.23});
   roofUnits(-413.78,46.32,24,17,17.74);
  }else{
   take(i,'West research');
   campusWing(-357,58.56,53.01,40.37,4,{fh:4.19,yaw:pi/2,cap:.53,ends:false});
   roofUnits(-356.86,55.41,23.2,13,21.66,3)
  }
 }
}
function researchCampus(){
 // The southwest labs have a common palette but different elevations and roof equipment
 for(let [i,h] of [[62,3],[63,2],[64,3],[65,3],[66,4],[67,4],[68,2],[69,4],[70,2],[71,4],[72,2],[73,2],[74,2],[75,4],[76,2],[77,5],[78,6]]){
  const [x,z,w,d]=ext(i);
  if([66,67,69,71].includes(i)){
   take(i,'Laboratories');campusWing(x,z,w,d,h,{fh:4.33,spacing:4.26,cap:.27,ends:false});
   const n=Math.floor(w/9);
   for(let j=0;j<n;j++)box(x+(j-.5*n+.5)*5,21.92,z,4.73,.125,3.45,'pv')
  }else{
   generalBuilding(i,h,{style:i>=77?'modern':i<=64?'lab':i>71?'lab':'modern',pitch:i>=77?3.5:4.26,fh:i>=77?4.4:3.98,hvac:i===78?[-305,499]:i===75?[-597,521]:i===65?[-539,412]:null,noRoof:[63,68,70,72,73,74,76].includes(i)})
  }
 }
 // elliptical conference hall by Haihe Laboratory
 const cx=-238.67,cz=475.55,a=-.584;
 let f=frame(cx,cz,a);
 function ep(j,dr,y){return f.pt((28.9+dr)*cos(j*ta/48),y,(16.87+dr)*sin(j*ta/48))}
 for(let j=0;j<48;j++){
  for(let [y,h,r,k] of [[.08,1.09,0,'stone'],[1.09,10.71,-.13,'curtain'],[10.71,11.86,.37,'white'],[11.86,12.38,.67,'silver']])face(ep(j,r,y),ep(j+1,r,y),ep(j+1,r,h),ep(j,r,h),k);
  beam(ep(j,.26,.38),ep(j,.26,11.65),.37,.37,'white');
  tri(ep(j,.67,12.36),ep(j+1,.67,12.36),[cx,15.46,cz],'glassLight')
 }
 for(let j=-4;j<=4;j++)f.bx(j*3.59,13.9,0,.24,.32,28,'white');
 box(-241.9,3.38,501,13.75,6.76,18.86,'curtain');
 box(-241.9,6.94,501,14.55,.47,19.39,'cream');
 box(-273.11,4.15,518.7,21.9,8.3,12.84,'concrete');
 box(-273.11,8.45,518.7,22.13,.37,13.21,'white');
 // Research platform with stepped grey envelope, rooftop solar panels and gold entry canopy
 const x=-134.82,z=528.06,w=65.33,d=25.77,H=37.91;
 box(x,H/2,z,w,H,d,'concrete');
 for(let k=0;k<4;k++){
  const q=k*pi/2,L=k%2?d:w,F=(k%2?w:d)*.5,{bx,win}=frame(x,z,q);
  const n=Math.round(L/2.63),step=(L-1)/n;
  bx(0,36.03,F+.04,L,3.9,.53,'white');
  bx(0,34.25,F+.17,L+.53,.34,.88,'stone');
  for(let i=0;i<n;i++){
   let a=(i+.5-n/2)*step;
   for(let j=0;j<9;j++){
    const y=2.05+j*4.18;
    const inset=k===2&&Math.abs(a)<9&&j<7;
    bx(a,y,F+.06,step-.03,4.17,.23,j===8?'white':pick(['#b9baba','#949999','#c1c3c0','#a0a4a4']));
    if(j===0&&inset)continue;
    win(a,y,F+.23,step*(inset?.96:.63),j===8?2.45:2.7,2)
   }
   if(i%4===0||i===n-1)bx(a+step/2,H*.45,F+.51,.45,34.14,.83,'#b1b0ac');
  }
 }
 hip(x,H+.29,z,w,d,4.03,1.31,'tile','white',.39);
 for(let i=0;i<16;i++)box(x+2.49*(i-7.5),H+4.62,z,2.44,.23,8.14,'pv');
 for(let side of [-1,1]){
  const X=x+side*38.86;
  campusWing(X,510.42,30.9,17.84,3,{yaw:pi/2,fh:4.45,ends:false,brick:'granite',cap:.52});
 }
 box(x,5.1,514.49,23.5,10.14,1.91,'curtain');
 hip(x,5.27,508.88,24.5,10.23,3.84,.92,'#bc913f','brass',.06);
 for(let s of [-1,1])box(x+s*10,2.75,504.92,.48,5.50,.48,'brass');
 portal(x,513.35,pi,9,4.29,.22,'',true);
 box(x,.082,499.12,35,.18,25,'paving');box(x,.051,464.46,57,.16,39,'green');
 for(let j of [-1,1])for(let i=0;i<7;i++)site.trees.push([x+j*32,.05,445+i*6.4,5+rnd()*3,'broad',31450+i+j*50]);
}
function utility(x,z,w,d,h=4.63,rot=0,tone='concrete',roof='#939797',simple=false){
 const {bx,pt}=frame(x,z,rot);
 bx(0,h/2,0,w,h,d,tone);bx(0,.22,0,w+.34,.44,d+.34,'granite');
 bx(0,h,0,w+.59,.35,d+.54,roof);
 if(!simple){
  for(let s of [-1,1]){
   let a=pt(-w*.5-.3,h,s*d*.5),b=pt(w*.5+.3,h,s*d*.5),c=pt(w*.5+.3,h+.8,0),e=pt(-w*.5-.3,h+.8,0);face(a,b,c,e,roof);
   tri(pt(w*.5*s,h,-d/2),pt(w*.5*s,h,d/2),pt(w*.5*s,h+.8,0),tone)
  }
 }
 for(let s of [-1,1]){
  let f=frame(x,z,rot+(s>0?0:pi)),n=Math.max(2,Math.floor(w/4.8));
  for(let i=0;i<n;i++)f.bx(w*((i+.5)/n-.5),h*.49,d/2+.065,w/n*.62,h*(i===0?.85:.46),.139,i===0?'#687074':'window1')
 }
}
function glassHouse(x,z){
 const w=48.25,d=28.74,h=7.68;
 box(x,h/2,z,w,h,d,'glassLight');box(x,.5,z,w+.49,1,d+.46,'concrete');
 for(let s of [-1,1]){
  for(let i=0;i<=26;i++)box(x+w*(i/26-.5),h*.5,z+s*d*.5,.13,h,.33,'silver');
  for(let i=0;i<=16;i++)box(x+s*w/2,h*.5,z+d*(i/16-.5),.33,h,.13,'silver')
 }
 for(let u=0;u<8;u++){
  let a=x+w*(u/8-.5),b=a+w/8,c=(a+b)/2;
  for(let s of [-1,1]){
   let p=s>0?a:b;
   face([p,h,z-d/2],[c,h+2.61,z-d/2],[c,h+2.61,z+d/2],[p,h,z+d/2],'glassLight');
   tri([a,h,z+s*d/2],[b,h,z+s*d/2],[c,h+2.61,z+s*d/2],'glassLight');
   for(let i=0;i<=10;i++)beam([p,h+.04,z+d*(i/10-.5)],[c,h+2.69,z+d*(i/10-.5)],.126,.105,'silver')
  }
  box(c,h+2.69,z,.18,.22,d+.25,'silver')
 }
 portal(x,z+d/2,0,5,4)
}
function extraCampus(){
 // north service and teaching compound
 generalBuilding(45,4,{style:'modern',wall:'concrete',fh:3.85});
 for(let [x,z,w,d] of [[-32.44,-488.25,24.69,14.53],[40.25,-484.67,19.62,14.5],[-210,-310.67,38.72,11.19],[-202.63,-298.65,38.26,7.43],[-192.18,-288.7,39.14,8.64],[-262.63,-347.92,16.22,11.84],[-234.03,-340.42,17.6,10.22]])utility(x,z,w,d,4.38,z>-355?-.124:0,'concrete','#87949f');
 glassHouse(-178.9,-396.42);
 for(let a of [[-606,110,12,53],[-566,89,38,12],[-610,138,26,26],[-570,133,36,23],[-598,163,23,9],[-413,302,15,34],[-428,293,17,16],[-371,353,18,14],[-532,269,8,11],[-380,310,9,14],[-435,314,8,12],[-366,492,20,61],[-48,493,29,10],[-42,523,48,9],[-53,461,18,7],[606,282,13,30],[606,318,13,34]])utility(...a,4.13);
 for(let x of [57.35,97.92])for(let z of [445.71,469.98,493.2,514.47])utility(x,z,34.21,11.14,5.94,0,'#c7c7b9','#91a3a6');
}
function specialBuildings(){
 dining(3,1);dining(15,-1);
 cafeteria(7,'');cafeteria(4,'清 真 食 堂');
 crescent();westAcademy();researchCampus();extraCampus()
}


function rail(a,b,y=0,mode='stone',wall=false){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.3)return;
 const q=Math.atan2(-dz,dx),{bx,pt}=frame((a[0]+b[0])/2,(a[1]+b[1])/2,q);
 let n=Math.max(1,Math.round(L/(mode==='metal'?3.26:3.34))),gap=L/n;
 if(wall){
  bx(0,y-1.42,0,L+.19,2.95,.68,mode==='metal'?'granite':'stone');
  bx(0,y-.123,0,L+.27,.31,.89,'cream')
 }
 if(mode==='stone'){
  bx(0,y+.147,0,L+.13,.274,.39,'cream');
  bx(0,y+1.052,0,L+.13,.105,.214,'cream');
  bx(0,y+.956,0,L,.102,.164,'stone');
  for(let i=0;i<=n;i++){
   let x=(i-n/2)*gap;
   bx(x,y+.625,0,.24,1.25,.25,'cream');
   bx(x,y+.226,0,.36,.38,.36,'stone');
   bx(x,y+1.24,0,.32,.085,.32,'white');
   if(i<n){
    let nn=Math.max(2,Math.round(gap/.34));
    for(let v=1;v<nn;v++)bx(x+v*gap/nn,y+.609,0,.087,.69,.095,'cream')
   }
  }
 }else{
  for(let k=0;k<5;k++)bx(0,y+.32+k*.195,0,L+.13,k===4?.082:.034,k===4?.11:.045,'silver');
  for(let i=0;i<=n;i++)bx((i/n-.5)*L,y+.57,0,.089,1.14,.095,'silver')
 }
}
function bridge(sid,line){
 let isMain=sid===999,south=[1436913404,1436913406,1436913408,1436913417].includes(sid);
 let a=line[0],b=line.at(-1),w=isMain?15.7:south?10.64:sid===1441753348?13.5:9.66;
 let length=Math.hypot(b[0]-a[0],b[1]-a[1]),L=length+(isMain?.6:4.7);
 let q=Math.atan2(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
 const {pt,bx}=frame(x,z,q),rise=isMain?1.12:.17;
 const up=v=>rise*(1-(v*2/L)**2);
 const n=isMain?12:4;
 for(let j=0;j<n;j++){
  const u=(j/n-.5)*L,v=((j+1)/n-.5)*L,f=up(u)+.14,h=up(v)+.14;
  face(pt(-w/2,f,u),pt(-w/2,h,v),pt(w/2,h,v),pt(w/2,f,u),'asphalt');
  for(let s of [-1,1]){
   const A=w*.5*s,B=A-s*(isMain?2.16:1.04);
   face(pt(A,f-.61,u),pt(A,h-.61,v),pt(A,h+.13,v),pt(A,f+.13,u),'cream');
   face(pt(A,f+.13,u),pt(A,h+.13,v),pt(B,h+.13,v),pt(B,f+.13,u),'paving');
   face(pt(B,f,u),pt(B,h,v),pt(B,h+.13,v),pt(B,f+.13,u),'stone');
   beam(pt(A,f+.27,u),pt(A,h+.27,v),.52,.32,'stone');
   beam(pt(A,f+1.18,u),pt(A,h+1.18,v),.23,.158,'white');
   beam(pt(A,f+.99,u),pt(A,h+.99,v),.16,.122,'cream');
   let rails=Math.ceil((v-u)/.44);
   for(let i=0;i<rails;i++){
    let t=i/rails,a=up(mix(u,v,t))+.14;
    if(i===0||i===Math.floor(rails/2)){
     bx(A,a+.74,mix(u,v,t),.32,1.36,.32,'cream');
     bx(A,a+1.41,mix(u,v,t),.41,.15,.41,'white');
    }else bx(A,a+.685,mix(u,v,t),.128,.72,.112,'cream')
   }
   if(isMain&&(j===2||j===9)){
    const pos=j===2?u:v,at=up(pos)+.14;
    bx(A,at*.5-1.62,pos,1.72,at+3.26,2.14,'stone');
    bx(A,at+1.45,pos,1.59,2.89,1.43,'cream');
    for(let r of [.22,.44,2.49,2.89])bx(A,at+r,pos,1.79,.155,1.63,'white');
    bx(A,at+3.37,pos,.22,.93,.22,'metal');
    bx(A,at+3.96,pos,.64,.78,.62,'silver');
    bx(A,at+4.4,pos,.84,.15,.85,'metal')
   }
  }
  face(pt(-w/2,f-.56,u),pt(w/2,f-.56,u),pt(w/2,h-.56,v),pt(-w/2,h-.56,v),'concrete');
 }
 for(let s of [-1,1]){
  bx(0,-1.34,s*(L/2-1.29),w+.82,2.72,3.8,'stone');
  bx(0,.044,s*(L/2+.92),w+.42,.127,2.1,'paving');
  bx(0,-.96,s*L*.23,w-.6,2.8,1.25,'granite');
  for(let t of [-1,1])bx(w*t/2,.845,s*L/2,.52,1.53,.54,'cream')
 }
}
function lakeshore(){
 for(let [id,line] of site.bridges)bridge(id,line);
 const bank=x=>-176.62-.00408*(x-6.5)**2;
 // Terraced limestone quay, curving with the library plaza
 for(let s of [-1,1]){
  let half=s<0?109:105;
  for(let i=0;i<28;i++){
   let x=6.5+s*(8.5+(half-8.5)*(i/28)),b=6.5+s*(8.5+(half-8.5)*((i+1)/28));
   let a=bank(x),d=bank(b);
   rail([x,a],[b,d],.17,'stone',true);
   face([x,.124,a],[b,.124,d],[b,.124,d-8],[x,.124,a-8],'paving');
   face([x,.101,a-7.9],[b,.101,d-7.9],[b,.101,-229],[x,.101,-229],'cream');
   if(i%5===3)site.lives.push(['walkLamp',x,a-1.39,0,811+i])
  }
 }
 for(let s of [-1,1]){
  box(6.5+s*34,.11,-205,6.45,.07,36,'#c4c0af');
  box(6.5+s*11.87,.42,-181.5,8.52,.92,3.77,'cream');
  box(6.5+s*11.87,1.07,-181.5,8.09,.55,3.46,'green');
  for(let j=0;j<4;j++){
   let x=6.5+s*(56+8*j),z=bank(x)-8.1;
   let a=Math.atan(.0081*(x-6.5));
   box(x,.365,z,8.74,.71,2.69,'cream',a);
   box(x,.763,z,8.31,.27,2.26,'#747d43',a)
  }
  for(let k=0;k<4;k++){
   let X=6.5+s*(64+k*9.38);
   site.lives.push(['bench',X,bank(X)-5,0,1421+k]);
  }
 }
 // The central garden placed within the southern lake, linked by paired bridges.
 const A=-24.22,B=41.72;
 for(let x of [A,B])rail([x,314.44],[x,379.51],.146,'metal',true);
 for(let z of [314.51,379.46]){
  for(let [a,b] of [[A,-15.24],[-4.82,21.8],[33.34,B]])rail([a,z],[b,z],.146,'metal',true)
 }
 for(let [a,b] of [[-89.26,-15.4],[-4.47,21.28],[32,86.8]]){
  rail([a,294.61],[b,294.25],.14,'metal',true)
 }
 for(let [a,b] of [[-43.9,-15.51],[-4.6,22],[33.35,53.03]])rail([a,398.69],[b,398.32],.15,'metal',true);
 for(let x of [-21.2,38.67])for(let z=325;z<373;z+=12){
  box(x,.21,z,2.9,.45,10.25,'stone');box(x,.62,z,2.5,.51,9.92,'green');
  site.lives.push(['walkLamp',x+Math.sign(9-x)*1.61,z,0,z*7])
 }
 for(let x of [-4.3,22.07])for(let i=0;i<4;i++)site.lives.push(['walkLamp',x,324+i*14.25,0,15423+i]);
 for(let [x,z] of [[-299,7.63],[318,7.34],[-299,-9.41],[318,-10.59]]){
  for(let s of [-1,1])box(x+s*15.3,.069,z,3.1,.15,9.84,'paving')
 }
 for(let x of [-313.03,-284.84,304.5,331.1]){
  for(let [z,z1] of [[-14.4,-29.4],[-4.3,2.1],[12.35,27.3]])rail([x,z],[x,z1],.12,'metal',true)
 }
 // Native grasses & emergent marsh reeds at the water's edge
 for(let [x,y,z,h] of site.reeds){
  for(let j=0;j<25;j++){
   const a=x+(rnd()-.5)*3.2,b=z+(rnd()-.5)*2.65,r=rnd()*ta;
   const H=h*(.68+rnd()*.62),w=.028+rnd()*.071;
   const X=a+cos(r)*H*.39,Z=b+sin(r)*H*.32,bot=Math.max(y-.43,-1.8);
   tri([a-w,y-.42,b],[a+w,y-.4,b+w],[X,bot+H,Z],pick(['#b9aa6a','#8e8d43','#a08f52','#727935','#748040']));
   if(j%6===0&&H>.79)tri([X-w,bot+H-.19,Z],[X+w,bot+H-.28,Z],[X+w*1.1,bot+H+.14,Z+.07],'#af9b65')
  }
 }
}
function sportsCourt(x,z,w,d,tennis=false,rot=0){
 const {bx,pt}=frame(x,z,rot);
 let l=tennis?23.77:28,f=tennis?10.97:15;
 const white='#d8d8ca';
 bx(0,.052,0,w,.093,d,'#526e60');
 for(let s of [-1,1]){
  bx(s*l/2,.114,0,.105,.023,f,white);
  bx(0,.114,s*f/2,l,.023,.104,white)
 }
 if(!tennis){
  bx(0,.114,0,.108,.023,f,white);
  for(let s of [-1,1]){
   bx(s*11.2,.11,0,5.5,.035,4.84,'#965e4c');
   for(let f of [-1,1])bx(s*11.1,.137,f*2.44,5.96,.024,.094,white);
   bx(8.15*s,.137,0,.094,.024,4.8,white);
   for(let j=0;j<24;j++){
    const a=pi*(j/24-.5),b=pi*((j+1)/24-.5);
    const B=(u,r,y=.15)=>pt(s*(12.42-r*cos(u)),y,r*sin(u));
    beam(B(a,6.71),B(b,6.71),.087,.012,white);
    beam(B(a,.25,3.03),B(b,.25,3.03),.039,.044,'#c95437');
    beam(pt(s*1.82*cos(a),.149,1.82*sin(a)),pt(s*1.82*cos(b),.149,1.82*sin(b)),.086,.024,white)
   }
   bx(15.1*s,1.63,0,.21,3.01,.22,'#24534a');bx(14.03*s,3.12,0,2.28,.22,.19,'#2f6559');
   bx(12.81*s,3.42,0,.14,1.07,1.76,'#c6cfd0');
   bx(12.71*s,3.39,0,.091,.57,.79,'#6e746c');
  }
 }else{
  for(let s of [-1,1]){
   bx(s*6.41,.116,0,.096,.028,8.27,white);bx(0,.116,4.19*s,l,.028,.095,white);
   bx(0,.60,6.19*s,.122,1.12,.13,'metal')
  }
  bx(0,.121,0,12.83,.031,.13,white);bx(0,.65,0,.056,1,12.31,'#454e48');bx(0,1.126,0,.10,.079,12.32,white)
 }
}
function courtFences(x0,z0,x1,z1){
 for(let q=0;q<4;q++){
  const w=(q%2?z1-z0:x1-x0),d=(q%2?x1-x0:z1-z0),n=Math.ceil(w/4.7);
  const {bx}=frame((x0+x1)/2,(z0+z1)/2,q*pi/2);
  bx(0,3.12,d/2,w,.078,.084,'#34564d');
  for(let j=0;j<=n;j++)bx((j/n-.5)*w,1.63,d/2,.098,3.21,.098,'#34564d');
  for(let i=0;i<6;i++)bx(0,.35+.44*i,d/2,w,.025,.025,'#69827a');
 }
}
function courtGroups(){
 for(let [x,c] of [[390.42,4],[472.5,3],[551.93,4]]){
  for(let i=0;i<c;i++)sportsCourt(x+(i-(c-1)*.5)*16.42,375.95,32,16.29,false,pi/2);
  courtFences(x-c*8.21,357.4,x+c*8.21,394.39)
 }
 for(let x of [-605.35,-583.78])for(let z of [265.85,301.73])sportsCourt(x,z,33.63,20.86,true,pi/2);
 courtFences(-617.05,247.37,-571.46,321.06);
 for(let a of [544.4,561.4])sportsCourt(a,-60.5,30.42,16.74,false,pi/2);
 sportsCourt(528,-61.03,29.52,14,true,pi/2);courtFences(519.32,-77,570.86,-44.16)
}
function siteWall(){
 function span(a,b,solid=false){
  let dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
  if(d<1)return;
  const {bx,pt}=frame((a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.atan2(-dz,dx));
  const n=Math.ceil(d/6.5);
  bx(0,.20,0,d,.51,.39,'granite');
  bx(0,.54,0,d,.21,.45,'stone');
  if(solid){bx(0,1.27,0,d,1.39,.33,'brickDark');bx(0,1.99,0,d,.14,.45,'granite')}
  else for(let h of [.73,1.45,1.83])bx(0,h,0,d,.083,.086,'metal');
  for(let i=0;i<=n;i++){
   let x=d*(i/n-.5);
   bx(x,1.02,0,.48,2.11,.52,'brickDark');bx(x,2.11,0,.62,.16,.66,'cream');
   if(i<n&&!solid){
    for(let k=1;k<11;k++)bx(x+k*d/(11*n),1.31,0,.031,1.41,.037,'metal')
   }
  }
 }
 for(let [a,b] of [[[-628,33],[-628,549]],[[-629,-38],[-629,-549]],[[628,-221],[627,-34]],[[627,-280],[626,-508]],[[630,32],[630,219]],[[630,263],[630,541]],[[630,541],[615,553]],[[615,553],[47,553]],[[-628,550],[-30,553]]])span(a,b);
 for(let j=0;j<site.border.length-1;j++){
  let a=site.border[j],b=site.border[j+1];
  if(a[1]<-495&&b[1]<-495)span(a,b,true)
 }
 for(let [x,z,w,ang] of [[627,-250,24,pi/2],[628,242.5,26,pi/2]]){
  const {bx}=frame(x,z,ang);
  bx(-9.85,1.58,0,5.64,3.2,4.57,'cream');
  bx(-9.85,2.13,0,5.79,1.46,4.71,'curtain');
  bx(-9.85,3.25,0,6.7,.32,5.64,'granite');
  bx(-9.85,3.5,0,7.1,.22,6.13,'white');
  for(let s of [-1,1]){
   bx(10.34*s,2.39,0,1.36,4.84,1.38,'brick');bx(10.34*s,4.76,0,1.61,.36,1.67,'cream');
   bx(8.1*s,1,0,1.5,2,.56,'metal')
  }
 }
}
function markings(){
 // Two-colour unit pavers, kerbs, zebra crossings, and planted gaps in the avenue
 for(let [x,z,w,d,q] of [[-476,0,6,9,0],[-332,-.5,6,8,pi/2],[344,0,5,11,0],[437,89,6,8,pi/2],[506,90,6,8,pi/2],[7,410,7,10,pi/2],[8,101,6,10,pi/2],[367,-251,6,10,pi/2],[600,-.5,6,9,pi/2],[-380,101,6,7,0]]){
  let f=frame(x,z,q);for(let n=-4;n<=4;n++)f.bx(n*.86,.062,0,.46,.046,d,'#dcd7bf')
 }
 for(let [a,b] of [[-468,-371],[-263,-150],[-124,-41],[58,137],[166,299]]){
  const w=b-a;
  for(let z of [-4.11,3.06]){
   box((a+b)*.5,.12,z,w,.24,.31,'concrete');
   box((a+b)*.5,.371,z+(z<0?.65:-.65),w-.2,.59,1.07,'green');
  }
 }
 for(let z of [-17,16]){
  for(let [x0,x1] of [[-464,-335],[-269,-143],[-118,-42],[57,139],[177,274]]){
   for(let x=x0;x<x1-4;x+=8.7){
    box(x,.071,z,2.54,.18,2.56,'granite');box(x,.17,z,2.14,.10,2.16,'#645644')
   }
  }
 }
}
function siteDetail(){lakeshore();courtGroups();siteWall();markings()}
function district(){
 for(let [x,z,w,d,h,yaw,ty] of region.b){
  if(abs(x)<634&&abs(z)<560)continue;
  if(ty===3){
   box(x,h*.5-1.34,z,w,h+1.6,d,pick(['#9b9180','#b8a993','#a6a090','#ada194']),yaw);box(x,h-.41,z,w+.33,.37,d+.31,pick(['#8d8275','#897562','#959587','#8e8c82']),yaw);continue
  }
  let col=ty===2?pick(['#c1c3ba','#c5c6c1','#b6b9b4']):pick(['#b3a28c','#b2ac9c','#baa48d','#baa997','#ad9885','#b2aba0']);
  box(x,h/2-1.38,z,w,h+1.68,d,col,yaw);
  box(x,h-.42,z,w+.88,.51,d+.96,ty===2?'#bcbeb9':'#8c8f89',yaw);
  const {bx}=frame(x,z,yaw);
  if(ty===2){
   bx(0,h*.49,0,w+.18,h*.51,d+.16,'#76878b');
   for(let i=0;i<Math.floor(w/6);i++)bx(w/2-3-6*i,h*.54,0,1.09,h*.69,d+.68,'#bfc4bc');
   bx(0,h-.23,0,w*.91,1.48,d*.67,'#b4b8b8')
  }else{
   const n=Math.max(1,Math.floor(h/3.45));
   for(let i=0;i<n;i++)bx(0,(i+.5)*(h-.91)/n,0,w+.23,1.65,d+.26,'#686d6e');
   let nn=Math.max(2,Math.floor(w/4.65));
   for(let j=0;j<=nn;j++)bx((j/nn-.5)*w,h*.5,0,1.32,h-.22,d+.78,col);
   if(w>12&&d>8)bx(0,h+.66,0,w*.39,1.69,Math.min(11,d*.69),col);
  }
 }
 // elevated line and station east of the site
 for(let i=-54;i<55;i++){
  const z=i*29.5;let x=675.6;
  box(x,4.36,z,2.88,10.79,2.06,'concrete');
  box(x,9.7,z,9.78,1.68,2.71,'concrete')
 }
 box(675.66,11.02,0,11.49,1.58,3180,'granite');
 for(let s of [-1,1]){
  box(675.66+s*5.56,12.31,0,.26,.88,3180,'concrete');
  box(675.66+s*2.55,11.89,0,2.14,.21,3180,'metal')
 }
 box(675.66,13.3,400,24.02,7.6,142,'glassLight');box(675.66,8.69,400,26.8,2.33,145,'concrete');
 for(let n=-6;n<=6;n++){
  let px=(a,z)=>[675.66+a,20.1-.0187*a*a,z];
  face(px(n*2.2,324),px((n+1)*2.2,324),px((n+1)*2.2,475),px(n*2.2,475),'#d0d0c8')
 }
 for(let i=0;i<2;i++)box(642.65,4.7,341+i*100,10.22,8.28,41.46,'#b8bbb5');
 for(let z of [348,451])box(659.5,8.57,z,34.19,3.47,6.78,'glassLight');
 site.trees.push(...region.trees.filter(([x,y,z])=>Math.abs(x)>755||Math.abs(z)>671))
}


// Film response and horizon-aware ambient occlusion for the finished view.
function photographicRenderer(){
 const quad=new T.PlaneGeometry(2,2),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const depth=new T.DepthTexture(2,2,T.UnsignedIntType);depth.format=T.DepthFormat;
 const half=!!renderer.extensions.has('EXT_color_buffer_float')&&!smallGPU;
 const color=new T.WebGLRenderTarget(2,2,{type:half?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false,depthTexture:depth,samples:Math.min(renderer.capabilities.maxSamples,smallGPU?0:4)});
 const amb=new T.WebGLRenderTarget(2,2,{type:T.UnsignedByteType,depthBuffer:false});
 const uniforms={
  tScene:{value:color.texture},tDepth:{value:depth},tAO:{value:amb.texture},
  uCamera:{value:camera.matrixWorld},uSize:{value:new T.Vector2()},uLens:{value:new T.Vector4()},uWarm:{value:.32},uGain:{value:1.04},uAO:{value:1}
 };
 const vert=`varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}`;
 const base=`
 varying vec2 vUV;
 uniform sampler2D tDepth;
 uniform mat4 uCamera;uniform vec4 uLens;
 uniform vec2 uSize;
 float zlin(vec2 p){
  float d=textureLod(tDepth,p,0.).r;
  return uLens.x/(1.-d*(1.-uLens.x/uLens.y));
 }
 vec3 pView(vec2 uv){
  float z=zlin(uv);
  return vec3((uv*2.-1.)*uLens.zw,-1.)*z;
 }
 float interleaved(vec2 p){return fract(52.982*xorVal(p));}
 `.replace('xorVal(p)','fract(dot(p,vec2(.06711056,.00583715)))');
 const ao=new T.Mesh(quad,new T.ShaderMaterial({vertexShader:vert,uniforms,fragmentShader:base+`
 void main(){
   vec2 uv=(floor(vUV*uSize)+.5)/uSize;
   vec2 step0=1./uSize;
   vec3 p=pView(uv);
   float d=-p.z;
   if(d>2600.||d<=.02){gl_FragColor=vec4(1.);return;}
   vec3 east=pView(uv+vec2(step0.x,0.))-p;
   vec3 west=p-pView(uv-vec2(step0.x,0.));
   vec3 south=pView(uv+vec2(0.,step0.y))-p;
   vec3 north=p-pView(uv-vec2(0.,step0.y));
   vec3 tangent=abs(east.z)<abs(west.z)?east:west;
   vec3 bitan=abs(south.z)<abs(north.z)?south:north;
   vec3 n=normalize(cross(tangent,bitan));
   float px=max(.00001,2.*uLens.w*d*step0.y);
   float radius=clamp(.05*d,1.15,10.7);
   float rs=clamp(radius/px,5.,62.);
   float angle=6.283185*interleaved(gl_FragCoord.xy);
   vec2 dir=vec2(cos(angle),sin(angle));
   float occ=0.;
   for(int i=0;i<20;i++){
     float fi=(float(i)+.51)/20.;
     vec2 suv=uv+round((1.8+(rs-1.6)*fi*fi)*dir)*step0;
     vec3 q=pView(suv)-p;
     float d2=dot(q,q);
     float oc=max(dot(n,q)-max(.014,px*.047),0.)*inversesqrt(d2+.00001);
     float k=1.-smoothstep(.0,radius*radius*2.15,d2);
     occ+=max(oc-.058,0.)*k;
     dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   float atten=clamp(1.-occ*.179,.265,1.);
   atten=mix(atten,1.,smoothstep(560.,2200.,d)*.53);
   // Suppress sub-pixel riser aliasing beyond the sampling limit of the depth buffer.
   vec3 world=(uCamera*vec4(p,1.)).xyz;
   if(world.z>-229.&&world.z<-203.&&world.y<5.12&&abs(world.x-4.1)<26.){
    float width=18.0+3.1*step(-221.45,world.z)+4.0*step(-214.44,world.z);
    float gate=1.-smoothstep(width-.54,width+.52,abs(world.x-4.1));
    float zz=mod(world.z+226.919,7.);
    float stepRange=smoothstep(.04,.31,zz)*(1.-smoothstep(4.26,4.78,zz));
    float amount=gate*smoothstep(14.,74.,d)*.958;
    if(world.z<-226.93||world.z>-205.97)amount=0.;
    atten=mix(atten,mix(.976,.901,stepRange),amount);
   }
   gl_FragColor=vec4(atten,atten,atten,1.);
 }
 `,depthTest:false,depthWrite:false}));
 const sum=new T.Mesh(quad,new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:base+`
 uniform sampler2D tScene,tAO;
 uniform float uWarm,uGain,uAO;
 vec3 reduceLight(vec3 light){
   return min(light,vec3(.62))+max(light-.62,vec3(0.))/(1.+max(light-.62,vec3(0.))*2.36);
 }
 void main(){
   vec2 one=1./uSize;
   vec3 p=texture2D(tScene,vUV).rgb;
   float d=zlin(vUV);
   vec3 spread=vec3(0.);
   float ambient=0.;
   if(uAO>.5&&d<2650.){
    float wgt=0.;
    vec2 k=one*1.46;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 uv=vUV+k*vec2(float(i),float(j));
      float a=textureLod(tAO,uv,0.).r;
      float w=1./(1.+abs(zlin(uv)-d)*57./(1.+d)+.33*float(i*i+j*j));
      ambient+=w*a;wgt+=w;
    }
    ambient=ambient/max(.01,wgt);
   }else ambient=1.;
   vec3 soft=.25*(texture2D(tScene,vUV+vec2(one.x,0.)).rgb+texture2D(tScene,vUV-vec2(one.x,0.)).rgb+texture2D(tScene,vUV+vec2(0.,one.y)).rgb+texture2D(tScene,vUV-vec2(0.,one.y)).rgb);
   p=max(vec3(.0002),p+clamp((p-soft)*.145,vec3(-.016),vec3(.024)));
   // A narrow halation around bright limestone or polished metal
   for(int j=0;j<6;j++){
     float a=1.04719755*float(j);
     vec2 k=vec2(sin(a),cos(a))*one*(5.+2.*float(j));
     vec3 c=texture2D(tScene,vUV+k).rgb;
     spread+=max(c-.60,vec3(0.));
   }
   p+=spread*.0095;
   vec2 z=vUV*2.-1.;
   float vi=1.-.132*smoothstep(.18,1.88,dot(z,z));
   p=p*uGain*vi*pow(max(ambient,.16),1.16);
   float lum=dot(p,vec3(.2126,.7152,.0722));
   float shadow=1.-smoothstep(.014,.22,lum);
   p=mix(vec3(lum),p,1.065);
   p*=mix(vec3(1.),mix(vec3(1.09,1.027,.952),vec3(.89,.97,1.13),shadow),uWarm);
   p=max(vec3(0.),p-vec3(.009,.009,.009)) * 1.125;
   p=pow(max(p,vec3(.0001)),vec3(1.022));
   p=reduceLight(p);
   float noise=(interleaved(gl_FragCoord.xy)-.5)*.0042;
   p+=vec3(.0042,.0053,.0068)+noise;
   gl_FragColor=vec4(p,1.);
   #include <colorspace_fragment>
 }
 `,depthTest:false,depthWrite:false}));
 ao.frustumCulled=sum.frustumCulled=false;
 const moving=new T.WebGLRenderTarget(2,2,{type:T.UnsignedByteType,depthBuffer:true});
 let bytes=0,objectInfo={};
 function paint(quality=true){
  if(!quality){
   const ratio=Math.min(1,Math.sqrt((softGPU?318000:1680000)/(renderer.domElement.width*renderer.domElement.height)));
   let w=Math.max(8,Math.round(renderer.domElement.width*ratio)),h=Math.max(8,Math.round(renderer.domElement.height*ratio));
   if(moving.width!==w||moving.height!==h)moving.setSize(w,h);
   uniforms.tScene.value=moving.texture;uniforms.uAO.value=0;
   uniforms.uSize.value.set(w,h);
   renderer.setRenderTarget(moving);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(sum,ortho);return
  }
  uniforms.tScene.value=color.texture;uniforms.uAO.value=1;uniforms.uSize.value.set(renderer.domElement.width,renderer.domElement.height);
  let w=renderer.domElement.width,h=renderer.domElement.height;
  if(color.width!==w||color.height!==h){
   color.setSize(w,h);amb.setSize(Math.ceil(w*.72),Math.ceil(h*.72));
   uniforms.uSize.value.set(w,h)
  }
  let f=Math.tan(camera.fov*pi/360);
  uniforms.uLens.value.set(camera.near,camera.far,f*camera.aspect,f);
  renderer.setRenderTarget(color);
  renderer.render(scene,camera);objectInfo={...renderer.info.render};
  renderer.setRenderTarget(amb);renderer.render(ao,ortho);
  renderer.setRenderTarget(null);renderer.render(sum,ortho)
 }
 return {paint,uniforms,get info(){return objectInfo}}
}
const photo=photographicRenderer();
const lightSettings=[
 {name:'Morning',sun:[.86,.52,.515],power:3.69,col:0xffe5bf,ground:0xbaa995,sky:0xcbe0ff,skyCol:0xfffaff,haze:0xc6d8df,density:.00061,ind:1.05,gain:1.113,warm:.31},
 {name:'Noon',sun:[.24,.96,.46],power:3.03,col:0xfff4e3,ground:0xb9b2a1,sky:0xd6e9ff,skyCol:0xf4faff,haze:0xcddde5,density:.00052,ind:1.44,gain:1.04,warm:.12},
 {name:'Late sun',sun:[-.84,.46,.54],power:4.03,col:0xffdfb5,ground:0xb8a091,sky:0xcaddfa,skyCol:0xfff2e8,haze:0xecd4b6,density:.00058,ind:1.13,gain:1.135,warm:.495},
 {name:'Dusk',sun:[-.85,.185,.16],power:.61,col:0xffaf81,ground:0xa69e9c,sky:0xbbcdfa,skyCol:0xb6bae9,haze:0x8f98b2,density:.00069,ind:.895,gain:1.12,warm:.13}
];
let sunIndex=0;
function tuneLight(i){
 sunIndex=i;let L=lightSettings[i];
 worldU.uDusk.value=i===3?1:0;worldU.uGold.value=i===2?1:0;
 worldU.tSky.value=cycleSkies[i];
 if(scene.userData.lamps)scene.userData.lamps.visible=i===3;
 sun.color.setHex(L.col);sun.intensity=L.power;
 sun.position.set(...L.sun).normalize().multiplyScalar(1420);worldU.uSun.value.copy(sun.position).normalize();
 hemi.intensity=L.ind;hemi.color.setHex(L.sky);hemi.groundColor.setHex(L.ground);
 scene.fog.color.setHex(L.haze);worldU.uSkyTint.value.setHex(L.skyCol);worldU.uHaze.value.setHex(L.haze);
 photo.uniforms.uWarm.value=L.warm;photo.uniforms.uGain.value=L.gain;
 renderer.shadowMap.needsUpdate=true
}
tuneLight(2);


// Two world-anchored sun projections. The local one resolves rails, trees, and mouldings.
const closeSun=new T.DirectionalLight(0xffffff,0);
closeSun.castShadow=true;scene.add(closeSun,closeSun.target);
const farS=sun.shadow,nearS=closeSun.shadow;
nearS.mapSize.set(smallGPU?1536:3072,smallGPU?1536:3072);
for(let s of [nearS,farS]){s.autoUpdate=false;s.needsUpdate=true}
farS.normalBias=.021;farS.bias=-.000022;
nearS.bias=-.000039;nearS.normalBias=.008;
Object.assign(nearS.camera,{left:-105,right:105,bottom:-105,top:105,near:3,far:475});
nearS.camera.updateProjectionMatrix();
const closeRegion=V(-3000,0,-3000);
let lastSun=-1;
function alignShadows(quality){
 const sunChanged=lastSun!==sunIndex;
 const u=camera.position,dir=V();camera.getWorldDirection(dir);
 let reach=clamp(Math.min(orbit.d,u.y/Math.max(.35,-dir.y)),30,126);
 let x=clamp(u.x+dir.x*reach,-645,645),z=clamp(u.z+dir.z*reach,-560,560);
 const sz=clamp(74+u.y*1.27,84,219);
 const distance=Math.hypot(closeRegion.x-x,closeRegion.z-z);
 const change=(sunChanged||!Number.isFinite(closeRegion.x)||distance>sz*(quality?.27:.65)||Math.abs(nearS.camera.right-sz)>sz*.37);
 if(change&&(u.y<180||sunChanged)){
  closeRegion.set(x,5,z);closeSun.target.position.copy(closeRegion);
  closeSun.position.copy(worldU.uSun.value).multiplyScalar(235).add(closeRegion);
  Object.assign(nearS.camera,{left:-sz,right:sz,top:sz,bottom:-sz});
  nearS.camera.updateProjectionMatrix();nearS.needsUpdate=true;
  nearS.normalBias=.012*sz/100;nearS.bias=-.000077*sz/100;
  renderer.shadowMap.needsUpdate=true;
 }
 if(sunChanged){
  farS.needsUpdate=true;renderer.shadowMap.needsUpdate=true;
  farS.bias=-.000029*6144/sunSize;
  farS.normalBias=.029*6144/sunSize;
  lastSun=sunIndex
 }
}
const planePCF=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS==2
float campusShadow(sampler2D t,vec4 coord,vec2 size,float bias){
 vec3 uvz=coord.xyz/coord.w;
 vec3 dx=dFdx(uvz);
 vec3 dy=dFdy(uvz);
 float det=dx.x*dy.y-dy.x*dx.y;
 vec2 slope=vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z);
 if(abs(det)>0.0000000000001)slope/=det;else slope=vec2(0.);
 slope=clamp(slope,vec2(-3.92),vec2(3.92));
 if(uvz.x<0.||uvz.y<0.||uvz.x>1.||uvz.y>1.||uvz.z>=1.||uvz.z<.0)return 1.;
 vec2 center=uvz.xy*size-.5;
 vec2 base=floor(center+.5);
 vec2 f=center-base;
 float acc=0.,ww=0.;
 for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
  vec2 ij=vec2(float(a),float(b));
  vec2 q=(base+ij+.5)/size;
  vec2 off=(ij-f);
  vec2 w0=max(vec2(0.),1.56-abs(off));
  float w=w0.x*w0.y;
  float dz=dot(slope,off/size);
  acc+=w*step(uvz.z+bias+dz,unpackRGBAToDepth(textureLod(t,q,0.)));
  ww+=w;
 }
 return acc/ww;
}
float filteredSun(){
 vec2 uv=vDirectionalShadowCoord[1].xy-.5;
 float nearAmount=1.-smoothstep(.388,.494,max(abs(uv.x),abs(uv.y)));
 float a=1.;
 if(nearAmount<.99999)a=campusShadow(directionalShadowMap[0],vDirectionalShadowCoord[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias);
 if(nearAmount>.00001){
    float b=campusShadow(directionalShadowMap[1],vDirectionalShadowCoord[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias);
    a=mix(a,b,nearAmount);
 }
 return a;
}
#endif
`;
T.ShaderChunk.shadowmap_pars_fragment+=planePCF;
const lightExpression=/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \].*?1\.0;/;
T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(lightExpression,`
#if NUM_DIR_LIGHT_SHADOWS==2
 #if UNROLLED_LOOP_INDEX==0
 directLight.color *= receiveShadow ? filteredSun() : 1.;
 #endif
#else
 $&
#endif
`);



function distributeLights(){
 const group=new T.Group();scene.userData.lamps=group;scene.add(group);group.visible=sunIndex===3;
 let p=[],a=[],v=[];
 const painter=document.createElement('canvas');painter.width=1536;painter.height=1344;
 const ctx=painter.getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,1536,1344);ctx.globalCompositeOperation='lighter';
 function lum(x,y,z,w=4.4,strength=1,ground=1){
  p.push(x,y,z);a.push(w);v.push(strength);
  if(!ground)return;
  const r=w*1.63,X=x+768,Z=z+672,g=ctx.createRadialGradient(X,Z,0,X,Z,r);
  g.addColorStop(0,'rgba(255,255,255,'+.83*strength+')');g.addColorStop(.51,'rgba(159,159,159,'+.70*strength+')');g.addColorStop(.975,'rgba(0,0,0,0)');ctx.fillStyle=g;
  ctx.fillRect(X-r,Z-r,2*r,2*r)
 }
 for(let [k,x,z,yaw,seed] of site.lives){
  if(k==='lamp')lum(x+sin(yaw)*1.66,7.77,z+cos(yaw)*1.66,6.56,.84+.06*rnd());
  if(k==='walkLamp')lum(x,3.586,z,4.76,.66+rnd()*.15);
  if(k==='car'&&abs(x)>657&&rnd()<.51)for(let s of [-1,1])lum(x+2.18*sin(yaw)+s*.53*cos(yaw),.66,z+2.18*cos(yaw)-s*.53*sin(yaw),1.46,.67,0)
 }
 for(let x of [-1.12,15.14])for(let z of [-175.74,-135.88])lum(x,4.6,z,4.2,.92,0);
 for(let x of [-87,-67,-48,-28,-8,12,32,52,72,92])lum(x,3.02,-235.26,3.96,.68);
 for(let [x,z,r] of [[-25,75,12],[8,0,16],[9,154,15],[508,-3,9],[6,-177,10],[535,-327,19],[-628,0,12],[621,-3,13]]){
  for(let i=0;i<8;i++){let f=i*pi/4;lum(x+r*cos(f),.44,z+r*sin(f),3.7,.45)}
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('glow',new T.Float32BufferAttribute(v,1));geo.setAttribute('width',new T.Float32BufferAttribute(a,1));
 const points=new T.Points(geo,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,
  vertexShader:`attribute float glow;attribute float width;varying float power;
  void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.z+=min(.20,-p.z*.14); gl_Position=projectionMatrix*p;
  float size=clamp(404.*width*projectionMatrix[1][1]/(-p.z),3.7,186.);gl_PointSize=size;power=glow*(.72+.35*smoothstep(1.,13.,size))*(1.-smoothstep(600.,1560.,-p.z));}`,
  fragmentShader:`varying float power;void main(){float r=length(gl_PointCoord-.5)*2.;
   float glow=.24*exp(-r*5.7)+1.4*exp(-r*37.)+.96*(1.-smoothstep(.021,.061,r));
   gl_FragColor=vec4(vec3(1.,.61,.26)*glow,power*max(0.,1.-r*r));
  }`
 }));
 points.renderOrder=2;group.add(points);
 let lightMap=new T.CanvasTexture(painter);lightMap.flipY=false;
 worldU.tLightMap={value:lightMap};
}


function gardenDetail(){
 function bed(x,z,len,w,yaw=0,mode=0){
  const {bx,pt}=frame(x,z,yaw);
  bx(0,.098,0,len+.28,.23,w+.31,'stone');
  bx(0,.18,0,len,.18,w,'#5d503e');
  let n=Math.max(2,Math.round(len/1.26));
  for(let i=0;i<n;i++){
   let x1=(i+.5-n/2)*len/n,hh=w*.47*(.93+.37*rnd()),p=pt(x1,.16,(rnd()-.5)*w*.15);
   site.trees.push([p[0],p[1],p[2],hh,'shrub',Math.round(rnd()*859096)]);
   if(mode){
    for(let j=0;j<2;j++){
     let f=pt(x1+(rnd()-.5)*.8,.29,(rnd()-.5)*w*.53),r=.068+rnd()*.085;
     pips.push([f[0],f[1]+hh*.75,f[2],r,mode])
    }
   }
  }
  shadow(x,z,len+2,w+2,.28,yaw)
 }
 const pips=[];
 for(let [x,z,width,number,direction] of [[-73,-22.3,49,3,1],[91,-21.5,53,4,1],[-74,17.92,48,3,-1],[91,16.45,51,3,-1],[-71,89.43,51,4,1],[87,87.43,51,3,1],[-73,-91.15,41,3,-1],[73,-93.41,40,3,-1],[-103,113.78,34,2,-1],[123,113.82,36,3,-1],[-90,204.65,62,4,-1],[69,205.32,48,3,-1],[-396,-31.32,68,4,1],[-427,91.74,58,4,1],[-457,395.4,46,3,-1]]){
  for(let i=0;i<number;i++){
   let x0=x+width*((i+.5)/number-.5);
   bed(x0,z,width*.84/number,1.39,0,i%3+1);
   if(i%2===0)site.lives.push(['bench',x0,z+direction*2.15,direction===1?0:pi,123*i+300])
  }
 }
 for(let s of [-1,1]){
  for(let z of [-75.2,-48.52,49,77.5,129.36,180,212.4,260]){
   let x=7+22.6*s;
   if(s<0&&z>42&&z<97||z>200)continue;
   bed(x,z,9.8,1.56,pi/2,1)
  }
  for(let x of [-582,-540,-441,-400,-369,-246,-189,186,240,278]){
   bed(x,s*14.75-1,13.12,1.36,0,2)
  }
 }
 for(let i=0;i<36;i++){
  const t=ta*i/36,x=7.8+cos(t)*40.81,z=-.52+sin(t)*40.81;
  if(abs(x-7.8)>24.8&&abs(z+.52)>23.8)bed(x,z,5.51,2.1,pi/2-t,2)
 }
 for(let x of [358.82,513.8,590.2]){
  for(let z of [128,191,240,300])if(highAt(x,z)<.71)bed(x,z,8,1.13,pi/2);
 }
 for(let z of [99,152,205,259,316,-243,-185,-128])for(let x of [391.6,545.5]){
  let xx=x==391.6?361:510;
  if(highAt(xx,z)<.8)bed(xx,z,4.7,1.3,pi/2,2);
 }
 // low planted traffic island
 post([508,.019,-3],[508,.32,-3],8.91,'stone',64);
 post([508,.32,-3],[508,.415,-3],8.48,'green',64);
 post([508,.43,-3],[508,.62,-3],5.26,'stone',48);
 post([508,.64,-3],[508,.75,-3],5.06,'green',48);
 for(let i=0;i<40;i++){let f=ta*i/40,p=V(508+cos(f)*5.97,.41,-3+sin(f)*5.97);
  site.trees.push([p.x,.36,p.z,1.15,'shrub',4016+i]);
  for(let j=0;j<5;j++)pips.push([p.x+cos(f)*1.61,.62+(.34*rnd()),p.z+sin(f)*1.61,.09+rnd()*.06,1+(i%2)])}
 site.trees.push([508,.61,-3,3.8,'pine',1518]);
 // living colours of the beds, small inflorescences
 const flowerMat=new T.MeshLambertMaterial({color:0xffffff});
 let obj=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),flowerMat,pips.length*3);
 let c=new T.Color(),m=new T.Matrix4(),i=0;
 for(let [x,y,z,r,style] of pips){
  for(let k=0;k<3;k++){
   let a=rnd()*ta;
   m.makeScale(r*.71,r*.41,r*.79).setPosition(x+cos(a)*r,y+r*rnd(),z+sin(a)*r);obj.setMatrixAt(i,m);
   c.set(pick(style===1?['#c68247','#d6ae5b','#ffd77f']:style===2?['#a6413c','#e26b59','#b64d46']:['#b3787c','#dcafa1','#e6ce9e']));obj.setColorAt(i++,c)
  }
 }
 obj.receiveShadow=true;scene.add(obj);
 // stained stone frames and red-lettered departmental nameplates
 for(let [x,z,q,cn] of [[-74.4,-22.5,0,'知行园'],[-74.5,18.43,pi,'明堂园'],[90.4,-22.5,0,'敏讷园'],[86.4,17.15,pi,'勤拙园'],[-104,191.2,0,'槿勤园'],[142,190.4,0,'丁馨园'],[-81.86,205.45,pi,'远志园'],[66,205.57,pi,'文华园']]){
  const {bx,pt}=frame(x,z,q);
  bx(0,.83,0,2.42,1.82,.31,'granite');
  bx(0,1.17,.169,2.34,.83,.11,'#664031');bx(0,1.8,0,2.69,.195,.49,'cream');
  sign(cn,...pt(0,1.20,.232),1.69,.56,q,'#f1cc7d')
 }
 for(let [x,z,q] of [[-370,-19.1,0],[53,-15,0],[-60,14.61,pi],[359,-16.3,0],[430,-93,0],[352,126,pi/2],[585,213,pi],[404,98,pi],[140,110,pi],[-133,114,pi],[-121,202,pi],[26,132,pi/2]]){
  let {bx}=frame(x,z,q);for(let i of [-1,1]){
   bx(i*.244,.49,0,.465,.96,.53,i<0?'#344d47':'#555b62');
   bx(i*.244,.82,.22,.33,.15,.13,'#172024');bx(i*.244,1.02,0,.49,.085,.59,'#848b82')
  }
 }
 // stone edge of the four lawns around Ginseng Square
 for(let cx of [-45,60.5])for(let z of [133.5,174]){
  let d=32.82;
  for(let sign of [-1,1]){
   box(cx,.129,z+d*.50*sign,30.23,.275,.27,'stone');
   box(cx+15.07*sign,.129,z,.27,.27,d,'stone');
  }
  for(let j of [-1,1])for(let k of [-1,1]){
   site.trees.push([cx+j*12.23,.01,z+13.18*k,1.74+.61*rnd(),'shrub',Math.floor(rnd()*289621)])
  }
 }
 // cypress hedges and ornamental planting on southern esplanade
 for(let side of [-1,1]){
  for(let i=0;i<8;i++){
   const x=8.42+side*20.55,z=436.72+i*11.88;site.trees.push([x,.06,z,4.8+1.6*rnd(),'pine',18441+300*side+i]);
   bed(x,z,8.4,1.24,pi/2,1)
  }
 }
 // decorative round inlays at the central sculpture
 for(let [r,d,mat] of [[14.75,.34,'granite'],[15.51,.21,'cream'],[19.3,.28,'stone'],[24,.29,'cream'],[24.41,.2,'granite'],[28.9,.26,'#dabb8c'],[32.35,.25,'granite'],[37,.61,'stone']]){
  const p=(a,r)=>[7.81+r*sin(a),.068,-.52+r*cos(a)];
  for(let j=0;j<165;j++){
   let a=ta*j/165,b=ta*(j+1)/165;
   face(p(a,r),p(b,r),p(b,r+d),p(a,r+d),mat)
  }
 }
}
function turf(){
 // Tufts are generated in world-grid cells around the ground camera.
 const data=new T.DataTexture(new Uint8Array(groundGrid.buffer).map((v,i)=>Math.min(255,Math.max(0,Math.round(groundGrid[i]+44)))),384,336,T.RedFormat);
 data.minFilter=data.magFilter=T.LinearFilter;
 data.needsUpdate=true;
 const N=62000,geom=new T.InstancedBufferGeometry();
 let pos=[],ids=[],norm=[];
 for(let i=0;i<3;i++){
  let a=i*2.094,dx=.018*cos(a),dz=.018*sin(a),k=i*3;
  pos.push(-dx,-.024,-dz,dx,-.024,dz,.06*sin(a),.096+.051*rnd(),.06*cos(a));
  for(let g=0;g<3;g++)norm.push(.27*sin(a),.922,.27*cos(a));
  ids.push(k,k+1,k+2)
 }
 geom.instanceCount=N;
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geom.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geom.setIndex(ids);
 let grid=new Float32Array(N*3),count=0;
 for(let a=-125;a<125&&count<N;a++)for(let b=-125;b<125&&count<N;b++){
  grid[3*count]=a;grid[3*count+1]=b;grid[3*count+2]=rnd();count++
 }
 geom.setAttribute('gSeed',new T.InstancedBufferAttribute(grid,3));
 const mat=new T.MeshLambertMaterial({color:'#738449',side:T.DoubleSide});
 const tipPos={value:new T.Vector3()};
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{tLawn:{value:classes},tY:{value:data},uEye:tipPos});
  s.vertexShader=`attribute vec3 gSeed;uniform sampler2D tLawn,tY;uniform vec3 uEye;varying float gTone;
   vec2 rnd2(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
  `+s.vertexShader.replace('#include <begin_vertex>',`
   float scale=.13;
   vec2 cell=floor(uEye.xz/scale)+gSeed.xy;
   vec2 rr=rnd2(cell);
   vec2 p=(cell+rr)*scale;
   vec2 uv=vec2(.5)+p/vec2(1536.,1344.);
   vec3 mask=texture2D(tLawn,uv).rgb;
   float h=texture2D(tY,uv+vec2(.5/384.,.5/336.)).r*25.5-4.4;
   float visible=smoothstep(.70,.89,mask.r)*(1.-smoothstep(8.,16.,distance(uEye,vec3(p.x,h,p.y))));
   vec3 transformed=position*vec3(.68,1.02,.68)*visible*(.45+rr.x*.83);
   transformed.xz+=p;transformed.y+=max(0.,h)-.022;
   gTone=.45+1.7*position.y+.54*rr.x;
  `);
  s.fragmentShader='varying float gTone;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=gTone;')
 };
 const mesh=new T.Mesh(geom,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.receiveShadow=true;mesh.name='Grass';scene.add(mesh);
 return pos=>{mesh.visible=pos.y<ground(pos.x,pos.z)+10&&Math.abs(pos.x)<639&&Math.abs(pos.z)<570;tipPos.value.copy(pos)}
}


const view=$$('view'),loadText=$$('loadText'),progress=$$('progress');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mapsReady=false,loaded=false;
THREE.DefaultLoadingManager.onError=x=>{console.warn('Could not decode a texture');renderError('A campus texture failed to load. Check your connection and try again.');};
THREE.DefaultLoadingManager.onProgress=(_,n,total)=>{progress.style.width=Math.max(45,45+n/Math.max(1,total)*51)+'%'};
THREE.DefaultLoadingManager.onLoad=()=>{mapsReady=true};
function buildAll(){
 buildLibrary(G);buildSports(G);buildArt(G);buildCampus(G);gardenDetail();
 const forest=buildTrees(THREE,scene,site.trees,assets),street=streetKit(G);
 for(let [k,x,z,q,n] of site.lives)street[k]?.(x,z,q,n);
 street.finish();finishKit();fixNav();distributeLights();
 if(stats.invalid)throw Error('Geometry not finite');
 return {forest,street}
}
const {forest,street}=buildAll(),updateGrass=turf();
const places=[
 ['Campus heart',[127,105,237,0,9,-95,45],[-98,-56]],
 ['Whole campus',[92,1308,753,0,0,31,49],[9,345]],
 ['Library',[115,44,-81,1,13,-252,39],[5,-259]],
 ['Tianyuan Plaza',[28,15,51,5,6,-5,42],[8,-1]],
 ['Clock tower',[38,19,119,-26,16.3,72,41],[-36,73]],
 ['Ginseng Square',[-10,15,211,12,4,152,42],[9,155]],
 ['Museum',[166,29,-214,232,5.8,-147,43],[232,-141]],
 ['Sports center',[630,96,-218,437,11,-402,51],[488,-391]],
 ['Residences',[489,66,273,446,12,130,48],[482,205]],
 ['Dining halls',[583,33,12,442,8,-9,45],[471,-29]],
 ['West gate',[-652,5.5,1.1,-598,4.92,1,51],[-607,0]],
 ['East gate',[654,4.7,-.6,616,4.7,-3.3,46],[606,-3]],
 ['Herbal garden',[-295,110,-370,-513,4,-469,47],[-482,-456]],
 ['Research park',[-329,162,210,-375,12,442,49],[-362,491]],
 ['South entrance',[24,7,516,8,2,478,42],[8,505]],
 ['Teaching courts',[14,17,-28,68,6,-58,44],[89,-55]]
];
const walks=[
 [7.6,33,7.8,0,-.074],[26.83,360,26.83,212,-.06],[7.13,-121,4.5,-246,-.107],[16.4,22,8,.35,-.126],[13.12,102.17,-24.83,75,-.343],
 [17.4,181,9,154,-.118],[213.2,-183,229,-146,-.071],[587.3,-292,537,-393,-.115],[462.8,134.37,403,109,-.081],[526,-16,480,-31,-.105],
 [-649,3.4,-552,-3,-.03],[648,-2.14,623.35,-3.04,-.144],[-412,-416,-514,-463,-.032],[-512.44,462.56,-504.2,536,-.084],[8.65,504.5,8.6,467,-.003],[35,-57,61,-56,-.1]
];
const orbit={x:0,z:0,y:0,yaw:0,pitch:.6,d:920,fov:44};
let walkMode=false,activePlace=0,flight=null,frameQueued=false,drawDirty=false,lastTs=0,lastPaint=-1e9,lastMirror=-1e9,fullDue=0,holding=0,animZoom=null,resting=true;
let movementTime=0;
const pointers=new Map(),keys=new Set(),holds=new Set();
function fromShot(x,y,z,tx,ty,tz,f=44){
 const h=Math.hypot(x-tx,z-tz);
 return {x:tx,y:ty,z:tz,yaw:Math.atan2(x-tx,z-tz),pitch:Math.atan2(y-ty,h),d:Math.hypot(h,y-ty),fov:f}
}
function normalizeAngle(a){return Math.atan2(sin(a),cos(a))}
function poseFor(k){
 let p=fromShot(...places[k][1]),a=innerWidth/innerHeight;if(k===1&&a>=1.38){p.d*=1.049;p.pitch=1.141;p.z=38}
 if(a<1.38){
  if(k===1){p.yaw=0;p.pitch=1.49;p.z=10}
  else if([0,2,7,9,13].includes(k))p.d*=Math.min(1.70,Math.sqrt(1.4/a));
  p.fov=Math.min(74,p.fov+clamp(1.4-a,0,1.1)*12)
 }
 if(k===1&&a<1.38){
  p.d=Math.max(1430,762/(Math.tan(p.fov*pi/360)*a));
  p.d=Math.min(4870,p.d)
 }
 return p
}
function notice(message){
 let el=$$('tip');el.textContent=message;
 el.style.top='80%';el.classList.add('show');
 clearTimeout(notice.id);notice.id=setTimeout(()=>el.classList.remove('show'),2050)
}
function changed(){
 document.body.classList.add('used');activePlace=-1;
}
function fit(){
 renderer.setPixelRatio(hiDPI());renderer.setSize(Math.max(1,innerWidth),Math.max(1,innerHeight),false);
 camera.aspect=Math.max(.15,innerWidth/innerHeight);
 const len=smallGPU?704:1152;
 reflectionRT.setSize(len,Math.round(len/clamp(camera.aspect,.65,2.4)));
 if(activePlace>=0&&!walkMode&&!flight)Object.assign(orbit,poseFor(activePlace));
 requestPaint(true)
}
function setMode(w){
 walkMode=w;$$('walk').setAttribute('aria-pressed',w?'true':'false');$$('walk').classList.toggle('chosen',w);
 $$('walk').title=w?'Return to orbit (G)':'Walk at eye level (G)';
 document.querySelector('.pad').hidden=!w;document.body.classList.toggle('walking',w);
 view.style.cursor=w?'crosshair':'grab';
}
function syncCamera(){
 let o=orbit;
 o.d=clamp(o.d,1.6,5200);o.y=clamp(o.y,0,920);
 o.x=clamp(o.x,-657,657);o.z=clamp(o.z,-579,579);
 o.pitch=clamp(o.pitch,walkMode?-1.42:-.94,1.55);
 if(!walkMode){
  const pitch=o.pitch,cp=cos(pitch),dx=sin(o.yaw),dz=cos(o.yaw);
  const x=o.x+o.d*cp*dx,z=o.z+o.d*cp*dz,y=o.y+o.d*sin(pitch);
  const minH=Math.max(ground(x,z)+1.55,highAt(x,z)+1.63);
  if(minH>1.68&&y<minH&&abs(x)<650&&abs(z)<569){
    const floor=highAt(x,z);
    if(floor>o.y+o.d-.05&&floor>2)o.y=Math.max(o.y,floor+.82);
  }
  if(y<minH)o.pitch=Math.max(o.pitch,Math.asin(clamp((minH-o.y)/o.d,-.999,.999)));
  const gx=o.x+o.d*cos(o.pitch)*dx,gz=o.z+o.d*cos(o.pitch)*dz;
  camera.position.set(gx,Math.max(minH,highAt(gx,gz)+1.45,o.y+o.d*sin(o.pitch)),gz);
  cameraTarget.set(o.x,o.y,o.z)
 }else{
  camera.position.set(o.x,o.y+1.69,o.z);
  cameraTarget.set(o.x-sin(o.yaw)*cos(o.pitch)*15,camera.position.y-15*sin(o.pitch),o.z-cos(o.yaw)*cos(o.pitch)*15)
 }
 camera.fov=o.fov;
 const alt=camera.position.y;
 camera.near=clamp(alt*.012,.16,18.3);
 camera.far=Math.max(5270,alt+4550);
 camera.lookAt(cameraTarget);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 scene.fog.density=lightSettings[sunIndex].density/(1+Math.max(0,alt-75)*.00235);
 waterU.uDensity.value=scene.fog.density;
 $$('rotor').style.transform='rotate('+o.yaw+'rad)';
 if(!$$('places').hidden)renderMap()
}
function visibleLights(quality){
 const cam=camera.position;
 for(let o of detailGroups){
  const sphere=o.boundingSphere;o.visible=cam.distanceTo(sphere.center)<sphere.radius+(quality?640:236)
 }
 updateGrass(cam);street.update?.(camera);forest.userData.update?.(cam);
}
function display(quality=true,stamp=performance.now()){
 syncCamera();visibleLights(quality);alignShadows(quality);
 let changedShadow=renderer.shadowMap.needsUpdate;
 if(quality||changedShadow||stamp-lastMirror>=(smallGPU?290:134)){
  bakeReflection();lastMirror=stamp
 }
 photo.paint(quality);lastPaint=stamp;drawDirty=false;
}
function requestPaint(immediate=false){
 drawDirty=true;
 if(immediate)fullDue=1;
 else{fullDue=performance.now()+153;resting=false}
 if(loaded&&!frameQueued){frameQueued=true;requestAnimationFrame(step)}
}
function running(){return flight||animZoom||keys.size||holds.size||holding}
function tickFlight(t){
 const f=flight;if(!f)return;
 let u=clamp((t-f.t0)/f.time,0,1),v=u*u*(3-2*u);
 for(let k of ['x','y','z','yaw','pitch','d','fov'])orbit[k]=mix(f.from[k],f.to[k],v);
 if(f.lift)orbit.y+=4*v*(1-v)*f.lift;
 if(u>=1){flight=null;fullDue=t+80;}
 drawDirty=true
}
function step(t){
 frameQueued=false;
 let dt=lastTs?clamp((t-lastTs)*.001,.001,.083):.017;lastTs=t;
 if(flight)tickFlight(t);
 if(animZoom){
  let s=animZoom,t0=clamp((t-s.t)/155,0,1),q=1-(1-t0)**3;
  for(let k of ['d','x','y','z','fov'])orbit[k]=mix(s.a[k],s.b[k],q);
  if(t0>=1)animZoom=null;
  drawDirty=true
 }
 if(keys.size||holds.size)moveKeys(dt);
 if(holding)zoomInto(holding*1.14*dt,innerWidth/2,innerHeight/2,true);
 if(running())fullDue=t+110;
 let finished=fullDue&&t>=fullDue&&!running();
 if(drawDirty||finished){
  if(finished){display(true,t);fullDue=0;resting=true}
  else {display(false,t);if(!fullDue)fullDue=t+125}
 }
 if(running()||fullDue||drawDirty){frameQueued=true;requestAnimationFrame(step)}else lastTs=0
}
function travel(to,time=840,lift=0){
 keys.clear();holds.clear();animZoom=null;
 let now=performance.now(),from={...orbit};to={...to,yaw:orbit.yaw+normalizeAngle(to.yaw-orbit.yaw)};
 if(reduced||time<=0){flight=null;Object.assign(orbit,to);requestPaint(true);return}
 flight={t0:now,time,from,to,lift};requestPaint()
}
function normalFromWalk(){
 let p=camera.position.clone();
 let d=15.3,minPitch=clamp(orbit.pitch,-.22,.091);
 let n={x:p.x-d*cos(minPitch)*sin(orbit.yaw),z:p.z-d*cos(minPitch)*cos(orbit.yaw),y:Math.max(.32,p.y-d*sin(minPitch)),d,pitch:minPitch,yaw:orbit.yaw,fov:orbit.fov};
 setMode(false);Object.assign(orbit,n)
}
function go(k,animate=true){
 if(walkMode)normalFromWalk();
 const p=poseFor(k);
 const delta=Math.hypot(orbit.x-p.x,orbit.z-p.z);
 activePlace=k;closeSheets();document.body.classList.add('used');
 travel(p,animate?clamp(640+delta*.54,640,1230):0,Math.min(147,delta*.178));
}
function changeWalk(){
 closeSheets();flight=null;animZoom=null;
 if(walkMode){
  normalFromWalk();
  let q=orbit.yaw;
  travel({...orbit,pitch:.47,y:3,d:118,fov:45,x:clamp(orbit.x-16*sin(q),-635,635),z:clamp(orbit.z-16*cos(q),-550,550)},540,6);
 }else{
  const landingX=orbit.x,landingZ=orbit.z;
  let yaw=orbit.yaw,pitch=.014;
  let px=landingX+sin(yaw)*Math.min(31,orbit.d*.16),pz=landingZ+cos(yaw)*Math.min(31,orbit.d*.16);
  if(activePlace>=0){let a=walks[activePlace];px=a[0];pz=a[1];yaw=Math.atan2(px-a[2],pz-a[3]);pitch=a[4]}
  let [x,z,y]=landing(px,pz,yaw);
  setMode(true);Object.assign(orbit,{x,y,z,pitch,yaw,d:12,fov:61});
  requestPaint(true);notice('Walk  ·  Drag to look around  ·  Esc to exit')
 }
 changed()
}
function stopFlight(){flight=null;animZoom=null}
function surfaceUnder(clientX,clientY,planeHeight=0,hitBuildings=false){
 const v=V(clientX/innerWidth*2-1,1-clientY/innerHeight*2,.4).unproject(camera).sub(camera.position).normalize();
 const p=camera.position;
 if(v.y>-.0002&&p.y>planeHeight)return null;
 let dist=(planeHeight-p.y)/v.y;
 if(!Number.isFinite(dist)||dist<1||dist>6500)return null;
 if(hitBuildings){
  const lo=Math.max(1,(p.y-55)/Math.max(.0001,-v.y)),hi=Math.min(dist,5010);
  for(let j=lo;j<hi;j+=1.51){
   let a=p.x+v.x*j,b=p.z+v.z*j,y=highAt(a,b);
   if(y!==0&&p.y+v.y*j<=y) return V(a,y,b)
  }
 }
 return V(p.x+v.x*dist,planeHeight,p.z+v.z*dist)
}
function zoomInto(logFactor,cx=innerWidth/2,cy=innerHeight/2,snap=false){
 flight=null;changed();let old=animZoom?.b||orbit,b={...old};
 if(walkMode)b.fov=clamp(old.fov*Math.exp(logFactor*.71),21,83);
 else{
  let next=clamp(old.d*Math.exp(logFactor),1.75,Math.max(3200,poseFor(1).d*1.1)),r=next/old.d;
  const anchor=surfaceUnder(cx,cy,old.y,false);
  if(anchor&&orbit.pitch>.062){
   let k=Math.min(1,old.d*1.55/Math.max(.2,Math.hypot(anchor.x-old.x,anchor.z-old.z)));
   b.x=clamp(old.x+(anchor.x-old.x)*(1-r)*k,-655,655);
   b.z=clamp(old.z+(anchor.z-old.z)*(1-r)*k,-574,574);
  }
  b.d=next;
 }
 if(snap||reduced){animZoom=null;Object.assign(orbit,b);drawDirty=true}
 else animZoom={a:{...orbit},b,t:performance.now()};
 if(!snap||!holding)requestPaint();
}
function pan(dx,dy){
 const o=orbit;
 const unit=2*(walkMode?6.6:o.d)*Math.tan(o.fov*pi/360)/innerHeight;
 const f=-dy*unit/Math.max(.42,sin(o.pitch)),r=-dx*unit;
 translate(r*cos(o.yaw)+f*sin(o.yaw),-r*sin(o.yaw)+f*cos(o.yaw));
}
function translate(dx,dz){
 if(walkMode){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.36));
  for(let j=0;j<n;j++){
   let x=orbit.x+dx/n,z=orbit.z+dz/n;
   const tryMove=(x,z)=>{
    let y=walkingSurface(x,z);if(y<0||y-orbit.y>.55)return false;
    orbit.x=x;orbit.z=z;orbit.y=mix(orbit.y,y,.68);return true
   };
   if(!tryMove(x,z)&&!tryMove(x,orbit.z))tryMove(orbit.x,z);
  }
 }else{orbit.x=clamp(orbit.x+dx,-654,654);orbit.z=clamp(orbit.z+dz,-576,576)}
 drawDirty=true
}
function moveKeys(dt){
 const key=k=>keys.has(k)||holds.has(k)?1:0;
 const r=(key('KeyD')||key('ArrowRight'))-(key('KeyA')||key('ArrowLeft'));
 const f=(key('KeyW')||key('ArrowUp'))-(key('KeyS')||key('ArrowDown'));
 const rise=key('KeyE')-key('KeyQ');
 const speed=walkMode?5.8:clamp(orbit.d*.49,7.8,266);
 const k=dt*speed*(key('ShiftLeft')||key('ShiftRight')?2.45:1)/Math.max(1,Math.hypot(r,f));
 if((f||r)){
  const a=orbit.yaw;translate(k*(r*cos(a)-f*sin(a)),k*(-r*sin(a)-f*cos(a)));
 }
 if(rise){
  if(walkMode)normalFromWalk();
  const inc=rise*dt*Math.max(4,speed*.65);
  let y=orbit.y+inc;
  if(y<0){orbit.pitch=clamp(orbit.pitch+y/Math.max(orbit.d,1),.002,1.544);y=0}
  orbit.y=clamp(y,0,823);drawDirty=true
 }
 if(key('Equal')||key('NumpadAdd'))zoomInto(-dt*1.31,innerWidth/2,innerHeight/2,true);
 if(key('Minus')||key('NumpadSubtract'))zoomInto(dt*1.31,innerWidth/2,innerHeight/2,true)
}
function groupTouch(){
 let [one,two]=Array.from(pointers.values());
 if(!one||!two)return null;
 return {cx:(one.x+two.x)/2,cy:(one.y+two.y)/2,d:Math.max(7,Math.hypot(one.x-two.x,one.y-two.y))}
}
view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointerdown',e=>{
 if(!loaded)return;
 e.preventDefault();closeSheets();stopFlight();view.focus({preventScroll:true});view.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,button:e.button,pan:e.shiftKey||e.button!==0});
 view.classList.add('held');view.style.cursor='grabbing'
});
view.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;if(dx===0&&dy===0)return;
 const before=groupTouch();p.x=e.clientX;p.y=e.clientY;
 if(pointers.size>=2){
  let a=groupTouch();pan(a.cx-before.cx,a.cy-before.cy);
  zoomInto(Math.log(before.d/a.d),a.cx,a.cy,true)
 }else if(p.pan||e.shiftKey)pan(dx,dy);
 else{
  const k=walkMode?.0039:Math.min(.008,4.6/innerWidth);
  orbit.yaw-=dx*k;
  orbit.pitch=clamp(orbit.pitch+dy*k,walkMode?-1.46:Math.max(-1.32,-orbit.y/orbit.d+.003),1.54)
 }
 changed();requestPaint()
});
function release(e){
 pointers.delete(e.pointerId);view.classList.remove('held');
 view.style.cursor=walkMode?'crosshair':'grab';if(!pointers.size&&!running())requestPaint(true)
}
for(let t of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(t,release);
view.addEventListener('wheel',e=>{
 e.preventDefault();if(!loaded)return;
 const delta=e.deltaY*(e.deltaMode===1?23:e.deltaMode===2?innerHeight:1);
 zoomInto(clamp(delta*(e.ctrlKey?.008:.00158),-.62,.62),e.clientX,e.clientY)
},{passive:false});
view.addEventListener('dblclick',e=>{
 if(walkMode){zoomInto(-.34,e.clientX,e.clientY);return}
 let p=surfaceUnder(e.clientX,e.clientY,0,true);if(!p||abs(p.x)>670||abs(p.z)>590)return;
 changed();travel({...orbit,x:p.x,z:p.z,y:Math.max(1.9,p.y*.57),d:clamp(orbit.d*.38,19,198),pitch:clamp(orbit.pitch,.225,1.1)},610)
});
function zoomButton(id,dir){
 let el=$$(id);
 el.addEventListener('pointerdown',e=>{
  if(!loaded)return;
  e.preventDefault();el.setPointerCapture(e.pointerId);holding=dir;zoomInto(dir*.137,innerWidth*.5,innerHeight*.5,true);requestPaint()
 });
 el.addEventListener('click',e=>{if(e.detail===0)zoomInto(dir*.21)});
 for(let t of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,()=>{holding=0;requestPaint()})
}
zoomButton('in',-1);zoomButton('out',1);
for(const el of document.querySelectorAll('.pad button')){
 let k=el.dataset.dir;
 el.addEventListener('pointerdown',e=>{e.preventDefault();stopFlight();el.setPointerCapture(e.pointerId);holds.add(k);moveKeys(.040);requestPaint()});
 for(let t of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,()=>{holds.delete(k);requestPaint(true)})
}
function closeSheets(){
 for(let [b,id] of [['placesBtn','places'],['sunBtn','sunSheet'],['helpBtn','help']]){$$(id).hidden=true;$$(b).setAttribute('aria-expanded','false');$$(b).classList.remove('chosen')}
}
function openSheet(id,btn){
 $$(id).scrollTop=0;
 let state=$$(id).hidden;closeSheets();if(!state)return;
 $$(id).hidden=false;$$(btn).setAttribute('aria-expanded','true');$$(btn).classList.add('chosen');
 document.body.classList.add('used');
 if(id==='places'){renderMap();document.querySelectorAll('#stops button').forEach((b,j)=>b.classList.toggle('selected',j===activePlace))}
}
function toggleUI(){closeSheets();document.body.classList.toggle('hiddenui')}
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch(e){notice('Use your browser’s full-screen control')}
}
for(let [b,id] of [['placesBtn','places'],['sunBtn','sunSheet'],['helpBtn','help']])$$(b).onclick=()=>openSheet(id,b);
for(let ch of document.querySelectorAll('.close'))ch.onclick=closeSheets;
$$('full').onclick=full;$$('walk').onclick=changeWalk;$$('home').onclick=()=>go(0);
$$('compass').onclick=()=>{changed();travel({...orbit,yaw:0},560)};
function setSun(k){
 tuneLight(k);$$('timeLabel').textContent=lightSettings[k].name;
 document.querySelectorAll('#sunChoices button').forEach((b,i)=>b.classList.toggle('selected',i===k));
 requestPaint(true);
}
lightSettings.forEach((s,i)=>{
 const b=document.createElement('button');b.innerHTML='<i id="sky'+i+'"></i>'+s.name;b.onclick=()=>setSun(i);b.classList.toggle('selected',i===sunIndex);$$('sunChoices').appendChild(b)
});
const navMap=$$('campmap'),mcx=navMap.getContext('2d');


const toMap=(x,z)=>[336+x*.497,252+z*.425];
const markers=[];
function renderMap(){
 const mapImg=landTex.image;let c=mcx;if(!mapImg||!mapImg.naturalWidth)return;
 c.clearRect(0,0,672,504);const ratio=mapImg.naturalWidth/6144;c.drawImage(mapImg,183*ratio,312*ratio,5408*ratio,4744*ratio,0,0,672,504);
 c.fillStyle='#fffbec63';c.fillRect(0,0,672,504);
 for(const p of [...site.b,...site.extras]){
  c.beginPath();for(let [x,z] of p)c.lineTo(...toMap(x,z));
  c.closePath();c.fillStyle='#958576';c.fill();c.strokeStyle='#fff9ea';c.lineWidth=1.25;c.stroke()
 }
 let [x,z]=toMap(orbit.x,orbit.z),q=orbit.yaw;
 c.fillStyle='#215c58aa';c.beginPath();c.moveTo(x,z);
 for(let a of [-.54,.54])c.lineTo(x-60*sin(q+a),z-60*cos(q+a));c.closePath();c.fill();
 c.fillStyle='#fff';c.beginPath();c.arc(x,z,7,0,ta);c.fill();
 c.fillStyle='#235b57';c.beginPath();c.arc(x,z,5.25,0,ta);c.fill();
 markers.length=0;
 places.forEach(([label,v,p],k)=>{
  let [x,z]=toMap(...p);markers.push([x,z]);let active=k===activePlace;
  c.lineWidth=2.4;c.strokeStyle='#fff';c.fillStyle=active?'#a4472b':'#163c34';c.beginPath();c.arc(x,z,active?16.45:14.5,0,ta);c.fill();c.stroke();
  c.fillStyle='#fff';c.font='600 15.8px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k+1,x,z)
 });
}
places.forEach(([label],k)=>{
 let b=document.createElement('button');b.innerHTML='<b>'+(k+1)+'</b><span>'+label+'</span>';b.onclick=()=>go(k);$$('stops').appendChild(b)
});
navMap.onclick=e=>{
 const b=navMap.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*672,z=(e.clientY-b.top)/b.height*504;
 let k=-1,near=25;markers.forEach(([a,b],j)=>{let r=Math.hypot(a-x,b-z);if(r<near){k=j;near=r}});
 if(k>=0){go(k);return}
 if(walkMode)normalFromWalk();
 changed();closeSheets();
 travel({...orbit,x:clamp((x-336)/.497,-631,630),z:clamp((z-252)/.425,-548,548),d:186,pitch:.79,y:4,fov:46},772,53)
};
const moveCodes=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD','ShiftLeft','ShiftRight','KeyE','KeyQ','Minus','Equal','NumpadAdd','NumpadSubtract']);
function clearAll(){keys.clear();holds.clear();holding=0;pointers.clear();if(loaded)requestPaint(true)}
window.addEventListener('blur',clearAll);
window.addEventListener('keydown',e=>{
 if(!loaded||e.altKey||e.metaKey||e.ctrlKey)return;
 const k=e.code;
 if(moveCodes.has(k)){
  if(e.target.tagName==='BUTTON'&&k.startsWith('Arrow'))view.focus({preventScroll:true});
  e.preventDefault();if(e.repeat)return;
  if(!k.startsWith('Shift')){stopFlight();changed();closeSheets()}
  keys.add(k);if(!k.startsWith('Shift'))moveKeys(.010);requestPaint();return
 }
 if(e.repeat)return;
 if(k==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&document.querySelector('.sheet:not([hidden])'))return;
 const actions={KeyH:()=>openSheet('help','helpBtn'),KeyM:()=>openSheet('places','placesBtn'),KeyL:()=>setSun((sunIndex+1)%lightSettings.length),KeyG:changeWalk,KeyN:()=>$$('compass').click(),KeyF:full,KeyR:()=>go(0),Home:()=>go(0),Space:toggleUI,Escape:()=>{
  if(document.body.classList.contains('hiddenui'))toggleUI();else if(document.querySelector('.sheet:not([hidden])'))closeSheets();else if(walkMode)changeWalk();else stopFlight()
 }};
 if(actions[k]){e.preventDefault();actions[k]()}
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(!keys.size&&loaded&&moveCodes.has(e.code))requestPaint()});
window.addEventListener('resize',fit);
view.addEventListener('webglcontextlost',e=>{e.preventDefault();renderError('The graphics device stopped responding. Reload the page to restore the campus view.')});
view.addEventListener('webglcontextrestored',()=>location.reload());
Object.assign(orbit,poseFor(0));fit();
progress.style.width='45%';
function start(){
 if(document.getElementById('loading').classList.contains('failed'))return;if(!mapsReady){setTimeout(start,35);return}
 loadText.textContent='Preparing the first view…';progress.style.width='98%';
 requestAnimationFrame(()=>{
  display(true);
  loaded=true;
  document.body.classList.add('live');
  setTimeout(restoreDetails,480);
  progress.style.width='100%';
  setTimeout(()=>{if(!$$('loading').classList.contains('failed'))$$('loading').style.display='none'},430);
 })
}
setTimeout(start,16);

