/* Frame-driven film master. Coordinates are authored at 1280 × 720 and rendered at 1080p. */
const canvas=document.querySelector('canvas'), g=canvas.getContext('2d',{alpha:false});
const W=1280,H=720, paper='#eeeae2', ink='#252128', purple='#792c86', lavender='#d9afe8';
const sans='"Noto Sans CJK SC","Microsoft YaHei",sans-serif', serif='"Noto Serif CJK SC","Songti SC",serif', mono='"DejaVu Sans Mono",monospace';
const images={}, projectAssets='crowd president students moment reactor chip nature bio sat satlab school art garden reading sport classroom museum gate avenue hall'.split(' ');
const range=(n,a,b)=>Math.max(0,Math.min(1,(n-a)/(b-a)));
const smooth=x=>x*x*(3-2*x);
const ease=x=>1-Math.pow(1-x,3);
const mix=(a,b,p)=>a+(b-a)*p;
const loadImage=(path)=>new Promise((resolve,reject)=>{let img=new Image;img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Missing '+path));img.src=path});
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function rounded(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function circle(x,y,r,c){if(r<=0)return;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function lines(coords,c,width=1){if(!coords.length)return;g.beginPath();g.moveTo(...coords[0]);for(let i=1;i<coords.length;i++)g.lineTo(...coords[i]);g.strokeStyle=c;g.lineWidth=width;g.stroke()}
function txt(text,x,y,size,color=ink,weight=400,family=sans,align='left'){g.fillStyle=color;g.font=(Math.round(weight/100)*100)+' '+size+'px '+family;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(text,x,y)}
function type(text,x,y,size,color,align='left'){txt(text,x,y,size,color,500,mono,align)}
function cover(image,x,y,w,h,zoom=1,px=.5,py=.5){
 if(typeof image==='string') image=images[image];
 const scale=Math.max(w/image.width,h/image.height)*zoom, sw=w/scale,sh=h/scale;
 g.drawImage(image,(image.width-sw)*px,(image.height-sh)*py,sw,sh,x,y,w,h);
}
function fit(key,x,y,w,h){const im=images[key],s=Math.min(w/im.width,h/im.height);g.drawImage(im,x+(w-im.width*s)/2,y+(h-im.height*s)/2,im.width*s,im.height*s)}
function grad(x,y,x2,y2,stops){const gr=g.createLinearGradient(x,y,x2,y2);stops.forEach(([p,c])=>gr.addColorStop(p,c));return gr}
function withAlpha(alpha,fun){g.save();g.globalAlpha*=Math.max(0,Math.min(1,alpha));fun();g.restore()}
function frameBox(x,y,w,h,c,weight=1){g.strokeStyle=c;g.lineWidth=weight;g.strokeRect(x,y,w,h)}
function mapped(x,y,s,fn){g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()}
function tracked(s,x,y,size,gap,color){g.font='600 '+size+'px '+sans;const letters=[...s], widths=letters.map(c=>g.measureText(c).width);let at=x-(widths.reduce((a,b)=>a+b,0)+gap*(letters.length-1))/2;for(let i=0;i<letters.length;i++){txt(letters[i],at,y,size,color,600);at+=widths[i]+gap}}
function emblem(cx,cy,width){
 const seal=images.seal;
 // The independent plate includes twelve transparent pixels around its printed diameter.
 const side=width*seal.width/(seal.width-24);
 g.drawImage(seal,cx-side/2,cy-side/2,side,side);
}
function wordmark(cx,cy,width){const im=images.logo,hh=width*im.height/im.width;g.drawImage(im,cx-width/2,cy-hh/2,width,hh)}
let seed=19991120;function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const dots=Array.from({length:1600},()=>[random()*6.283,Math.sqrt(random()),(random()-.5)*.22,.2+random()*.78]);
const stars=Array.from({length:275},()=>[random()*W,random()*H,random()]);
const grain=document.createElement('canvas');grain.width=grain.height=140;let gg=grain.getContext('2d'),gd=gg.createImageData(140,140);
for(let i=0;i<gd.data.length;i+=4){const v=random()>.5?255:0;gd.data[i]=gd.data[i+1]=gd.data[i+2]=v;gd.data[i+3]=Math.floor(16*random())}gg.putImageData(gd,0,0);
const texture=g.createPattern(grain,'repeat');
function sheet(){rect(0,0,W,H,paper);rect(0,0,W,H,texture)}
// Absolute, zero-based master frames. Key poses share the reference edit's 15-frame pulse.
function keys(f, points) {
  if (f<=points[0][0]) return points[0][1];
  for (let i=1;i<points.length;i++){
    const [end,val]=points[i],[start,prev]=points[i-1];
    if(f<=end) return mix(prev,val,smooth(range(f,start,end)));
  }
  return points[points.length-1][1];
}
function tap(f,start,duration=6){const t=range(f,start,start+duration);return Math.sin(Math.PI*t)*(1-t)}
function camera(x,y,z,fn,tx=640,ty=360){
  g.save();g.translate(tx,ty);g.scale(z,z);g.translate(-x,-y);fn();g.restore();
}
function ring(x,y,r,c,w=1){
  if(r<=0)return;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function ellipseLine(x,y,rx,ry,rot,c,w=1,lo=0,hi=Math.PI*2){
  if(rx<.1||ry<.1||hi<=lo)return;
  g.beginPath();g.ellipse(x,y,rx,ry,rot,lo,hi);g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function vignette(power=.24){
 const v=g.createRadialGradient(625,340,205,640,350,790);
 v.addColorStop(0,'rgba(35,27,33,0)');v.addColorStop(.7,'rgba(46,34,42,'+power*.23+')');v.addColorStop(1,'rgba(38,26,37,'+power+')');rect(0,0,W,H,v);
}
function borderGlow(x,y,r,color){
 const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'rgba(202,136,255,0)');circle(x,y,r,a);
}
function burst(f,seq) {return seq.reduce((s,v)=>s+tap(f,v,6),0)}
function widthOf(t,size,weight,face){g.font=weight+' '+size+'px '+face;return g.measureText(t).width}
function opener(f){
 const shots=[['crowd',0,1.07,.49,.54],['president',23,1.85,.49,.39],['gate',38,1.09,.5,.57],['hall',53,1.06,.51,.42]];
 const [im,start,z,px,py]=shots.filter(s=>f>=s[1]).pop();
 const age=f-start,shock=[12,-6,3,-1,0][Math.min(age,4)],late=tap(f,73,7),j=1+(.045+.022*(start>0))*Math.exp(-age/2.3)+.07*late;
 cover(im,-18+shock*1.05,-12+shock*.65,W+36,H+24,z*j+(start===53?range(f,73,82)*.19:0),px,py);
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#17102228'],[.55,'#1a102532'],[1,'#16112059']]));
 const s=keys(f,[[0,0],[7,0],[10,38],[21,38],[24,79],[35,79],[39,132],[50,132],[54,198],[65,198],[68,238],[72,238],[76,318],[82,318]]);
 if(s>0){
   g.save();g.translate(640,352);g.rotate(keys(f,[[0,-.17],[21,-.17],[24,.18],[36,.18],[39,-.20],[51,-.20],[55,.11],[66,.11],[69,-.065],[73,-.065],[76,0]]));
   g.shadowColor='#291032';g.shadowBlur=4;withAlpha(.88,()=>emblem(0,0,s));g.restore();
 }
}
const flashCards=[
 ['news','#ece5d8','#241b17','#824d85',54,'研究简报','由','领衔的联合团队','观测到量子反常霍尔效应。'],
 ['wire','#121117','#f0be65','#dcae63',61,'SCIENCE WIRE','来自','的科学卫星','从酒泉升空。'],
 ['rank','#f6f5ef','#221e23','#a8719c',56,'大学排名','全球高校中，','位列第 11','泰晤士高等教育世界大学排名 · 2027'],
 ['code','#1a1b24','#c9d9f2','#a591d4',48,'RESEARCH INDEX','机构（','）','学科：视觉感知与智能计算'],
 ['frame','#141317','#f8f0e7','#c79496',57,'结构生物学','在','生命学院，','研究者解析人源剪接体。'],
 ['search','#f4f3ef','#27232a','#ac78ab',52,'馆藏搜索','','藏战国竹简','算表'],
 ['wire','#17151a','#ecc373','#dbb56a',55,'能源 / 工程','由','牵头研发的','高温气冷堆示范工程投入商运。'],
 ['letter','#eee9df','#201f24','#a975aa',55,'学术论文 · 作者单位','作者单位：','精密仪器系',''],
 ['news','#f8f5ee','#212027','#977e9a',56,'工程笔记','火星探测中，','团队参与','测控与数传编译码技术研发。'],
 ['social','#192734','#eaf3ef','#80b6c9',56,'今日科研','','团队研制天眸芯','让机器在极端光照下感知世界。'],
 ['badge','#dfe2e5','#26252a','#a57aa3',51,'学术交流','','','艺术博物馆'],
 ['news','#f0e8d7','#302321','#a77786',53,'清华校史','','美术学院成立','原中央工艺美术学院并入 · 1999'],
 ['red','#f3f0eb','#232128','#ba6a69',52,'学科排名','','能源科学与工程','世界第 1 · 软科 2026'],
 ['social','#faf8f1','#363044','#8673b8',52,'清华园','#','的这片绿荫',''],
 ['letter','#eae5d8','#272121','#ad7e80',53,'成果报道','来自','的研究者，','如何让芯片看见世界？'],
 ['news','#f0ede5','#201f28','#a17bac',54,'航天档案','由','负责研制的','科学卫星随长征二号丁升空。']
];
function flashCard(i){
 const [kind,bg,fg,accent,baseSize,label,before,after,below]=flashCards[i];
 const fs=Math.round(baseSize*([3,7,10].includes(i)?1.16:1.36));
 const dark=[1,3,4,6,9].includes(i),muted=dark?'#ffffff32':'#554b543d',x=408,y=351;
 const face=['news','rank','letter','frame'].includes(kind)?serif:sans;
 rect(0,0,W,H,bg);rect(0,0,W,H,texture);
 for(let j=0;j<18;j++)rect(50,208+j*13,111+(j*37+i*23)%151,2,muted);
 if(kind==='wire'||kind==='code'){
   for(let j=0;j<90;j++)rect(0,j*9,W,1,'#ffffff06');
   type(kind==='code'?'01   QUERY  /  INSTITUTION':'SCIENCE   /   TSINGHUA WIRE',x,247,15,accent);
 }else if(kind==='badge'){
   rect(620,-40,40,205,'#86547e');rounded(355,153,590,386,26,'#faf9f5');rect(356,170,588,47,'#917397');rounded(606,166,68,11,5,'#f8f2eb');txt(label,x,279,25,'#7d6c79',500);
 }else if(kind==='search'){
   rounded(260,276,790,108,54,'#ffffff');ring(329,324,13,'#9e9da1',4);lines([[339,335],[351,347]],'#9e9da1',4);type('CATALOGUE   /   清华简',x,425,17,'#75727b');
 }else if(kind==='red'){
   rect(x,205,697,49,'#ac363f');txt(label,x+12,241,25,'#fff7ee',700);
 }else if(kind==='social'){
   circle(x+10,226,11,dark?'#6d9bb2':'#947bb3');rect(x+34,218,94,5,muted);rect(x+34,229,148,3,muted);
 }else{
   if(kind==='letter')frameBox(199,68,907,562,muted,2);
   rect(300,193,800,2,muted);txt(label,x,234,18,dark?'#bfb2bd':'#7e7074',600);
   for(let j=0;j<4;j++)rect(313,503+j*14,193+(j*73)%320,3,muted);
 }
 const word='清华大学',ww=widthOf(word,fs,800,face);
 const singular=['search','code','letter'].includes(kind)||i===13;
 const showBefore=before;
 const tail=kind==='badge'?'':after;
 if(i!==13)rect(x-2,y-10,ww+5,i%3===0?13:9,accent+'bc');
 if(kind==='badge'){txt(word,x,y,fs,fg,800,face);txt(below,x,y+64,53,fg,750,face)}
 else{
   txt(showBefore,x-3,y,fs,fg,600,face,'right');txt(word,x,y,fs,fg,800,face);txt(tail,x+ww+4,y,fs,fg,600,face);
   if(!singular&&below)txt(below,x,y+67,i===2||i===12?30:46,fg,600,face);
   if(kind==='code')txt(below,x,414,24,'#a8bc99',500,mono);
   if(i===7)type('DEPARTMENT OF PRECISION INSTRUMENT',x,418,17,'#736963');
 }
 // A single signal trace is present in every clipping. The last rise belongs to the wipe.
 let trace=[];for(let j=0;j<106;j++){const u=j/105;let y=664-23*u-9*Math.sin(u*4)-22*(u>.48)-10*(u>.67)+3*Math.sin(j*1.77);trace.push([j*12.3,y])}
 drawPath(trace,1,'#5e957c',2);vignette(.24);
}
function flash(f){
 const i=FLASH_STARTS.findIndex((v,j)=>j<16&&f>=v&&f<FLASH_STARTS[j+1]);
 if(f<138){flashCard(i);return}
 const lift=keys(f,[[138,0],[139,3],[140,48],[141,154],[142,345],[143,720]]);
 rect(0,0,W,H,'#201c26');
 g.save();g.translate(0,lift);flashCard(i);g.restore();
 const tip=keys(f,[[138,620],[139,398],[140,170],[141,-40]]);g.save();g.shadowColor='#70eebc';g.shadowBlur=15;
 rect(635,tip,9,H-tip,'#80d7ac');rect(638,tip,3,H-tip,'#dcfee1');g.restore();
}
function identity(f){
 sheet();
 if(f<158){
  const p=ease(range(f,143,158));
  for(let j=0;j<19;j++){
   const a=j*2.399, r=(220+Math.sin(j*8.85)*150)*(1+1.95*p);
   const x=640+Math.cos(a)*r*1.4,y=360+Math.sin(a)*r*.7;
   g.save();g.translate(x,y);g.rotate(a*.6);g.beginPath();g.moveTo(-95,-33);g.lineTo(83,-26);g.lineTo(112,51);g.lineTo(-102,45);g.closePath();g.fillStyle=j%2?'#e8e4dd':'#f5f2e8';g.fill();g.restore();
  }
  withAlpha(1-range(f,143,155),()=>{const beam=grad(261,0,1019,0,[[0,'#fff0'],[.35,'#fffb'],[.5,'#fff'],[.65,'#fffb'],[1,'#fff0']]);rect(0,0,W,H,beam)});
 }
 const focus=ease(range(f,148,157)),spread=range(f,170,185);
 if(f<175){
   const op=1-range(f,170,175);withAlpha(op*focus,()=>{g.save();const blur=(1-focus)*10;if(blur>0.3)g.filter='blur('+blur.toFixed(2)+'px)';txt('THU',640,423,151,ink,800,sans,'center');g.restore()});
 }
 if(f>=171){const s=ease(spread);withAlpha(range(f,171,176),()=>{
   const name='TSINGHUA';const w=widthOf(name,91,800,sans),left=640-w/2;
   g.save();g.beginPath();g.rect(left,252,w*range(f,171,185)+1,216);g.clip();txt(name,left,404,91,ink,800);g.restore();
   if(f<184){const edge=left+w*s;lines([[edge+14,329],[edge+44,403]],purple,12)}
 });}
 vignette(.13);
}
function landmarks(f){
 sheet();const words=['二校门','大礼堂','水木清华','荷塘月色'],active=f<196?0:f<203?1:f<211?2:3;
 const at=[188,196,203,211][active],y0=220,row=80;
 for(let i=0;i<4;i++){
  const y=y0+i*row,w=widthOf(words[i],57,700,serif);
  if(i===active){const expand=.83+.17*ease(range(f,at,at+2));rect(522,y-45,(w+14)*expand,52,'#bd8cbf')}
  txt(words[i],527,y,57,i===active?'#251f25':'#afa59e',i===active?700:500,serif);
 }
 vignette(.18);
}
function brand(f){
 rect(0,0,W,H,'#753181');
 // Two accelerations cross the same reference beats. A wider initial seal keeps its lettering visible.
 const scale=52+8*smooth(range(f,218,258))+49*smooth(range(f,227,236))+50*smooth(range(f,242,251));
 const reveal=ease(range(f,259,268)),cx=640-scale*reveal;
 // The same emblem moves left as the official wordmark uncovers to its right.
 emblem(cx,359,scale);
 if(reveal){const im=images.logo,cut=im.height+4,hh=scale,ww=(im.width-cut)/im.height*hh;
  g.save();g.beginPath();g.rect(cx+hh*.53,359-hh/2,ww*reveal+1,hh);g.clip();g.drawImage(im,cut,0,im.width-cut,im.height,cx+hh*.53,359-hh/2,ww,hh);g.restore();}
 const ghost=range(f,265,271);
 if(ghost){withAlpha(ghost*.64,()=>{let sc=mix(1.44,1,ghost);camera(640,360,sc,()=>{frameBox(437,225,406,270,'#4a1d57',6);frameBox(486,262,308,193,'#4a1d57',3);for(let j=0;j<10;j++){const x=461+j*39;lines([[x,200],[x,225]],'#4a1d57',5);lines([[x,495],[x,520]],'#4a1d57',5)}})})}
}
function terminalFrame(f){
 const settle=ease(range(f,272,279));rect(0,0,W,H,'#100f14');
 if(f<280){
   withAlpha(1-settle,()=>{camera(640,360,1+3.2*settle,()=>brand(271))});
 }
 const hit=f>=305?[0,8,-4,2,0][Math.min(4,f-305)]:0;
 const zoom=keys(f,[[272,2.75],[274,1.43],[278,1],[304,1],[306,1.028],[307,1.015],[309,1]]);
 withAlpha(Math.max(.09,settle),()=>camera(640,360,zoom,()=>mapped(107,96,1,()=>{
   rounded(0,0,1066,529,11,'#19171d');rect(1,1,1064,42,'#27232b');
   ['#ed8b8a','#e8c685','#83c69c'].forEach((c,i)=>circle(22+i*17,21,4,c));type('THU RESEARCH   /   CATALOGUE',89,27,13,'#b8adbd');
   frameBox(32,65,552,80,'#9666a1',1.5);rect(48,84,43,42,'#bb8dcc');frameBox(56,92,27,26,'#3e2445',2);
   txt('科研检索',106,115,31,'#f4eaf6',700);type('RESEARCH INDEX',277,114,15,'#bc9cca');
   const q='› 检索  天眸芯',n=Math.ceil(range(f,276,287)*q.length),text=q.slice(0,n);txt(text,37,204,28,'#fbf6fa',650);
   if(f<289)rect(42+widthOf(text,28,600,sans),180,11,29,'#dbc7e1');
   [['研究方向','类脑互补视觉',287],['高速感知','10,000 帧/秒',291],['发表期刊','Nature · 2024',296]].forEach(([a,b,k],i)=>{
    if(f<k)return;const t=ease(range(f,k,k+2));withAlpha(.5+.5*t,()=>{txt(a,39,269+i*55,19,'#aa99b4');txt(b,177+9*(1-t),269+i*55,27,i===1?'#94dcad':'#f2eaf4',650)})});
   if(f>=288){const reveal=ease(range(f,288,293));g.save();g.beginPath();g.rect(640,69,390*reveal,352);g.clip();cover('chip',640,69,390,330,1.04);g.restore();if(f>=293)type('TIANMOUC  /  VISION SENSOR',640,427,14,'#bfabca')}
   if(f>=298){circle(44,469,5,'#8ee5aa');type('RECORD FOUND',61,474,15,'#97e5b2')}
 }),640+hit,360-hit*.43));
}

function coverPose(f){
 // The center of the printed diamond is the camera pivot through the cut.
 const x=keys(f,[[298,1470],[301,1100],[305,761],[306,726],[307,716],[309,726],[313,726],[317,663],[320,641]]);
 const y=keys(f,[[298,-245],[301,8],[305,320],[306,362],[307,369],[309,357],[313,357],[320,356]]);
 const height=keys(f,[[298,314],[301,360],[305,451],[306,464],[307,453],[309,463],[313,463],[315,570],[317,960],[320,1950]]);
 const angle=keys(f,[[298,-.55],[301,-.34],[305,-.11],[306,-.058],[307,-.02],[309,-.057],[313,-.057],[320,.002]]);
 return {x,y,height,angle};
}
function drawMagazine(f){
 const {x,y,height,angle}=coverPose(f);
 const im=images.nature,w=height*im.width/im.height,l=-w*.497,t=-height*.49;
 g.save();g.translate(x,y);g.rotate(angle);
 // The flying book casts a long shadow. It contracts on contact and the spine rebounds.
 const lift=1-range(f,298,306);
 g.fillStyle='#0b0912';g.shadowColor='rgba(1,0,8,.65)';g.shadowBlur=11+24*lift;
 g.shadowOffsetX=7+22*lift;g.shadowOffsetY=8+25*lift;g.fillRect(l,t,w,height);
 g.shadowBlur=g.shadowOffsetX=g.shadowOffsetY=0;
 rect(l+3,t+3,w,height,'#5d555e');rect(l+1,t+2,w,height,'#cdc5bb');
 g.drawImage(im,l,t,w,height);g.restore();
}
function terminal(f){
 terminalFrame(f);
 if(f>=298){
  const dim=.30*ease(range(f,298,306));rect(0,0,W,H,'rgba(12,9,17,'+dim+')');drawMagazine(f);
  if(f>=315){const fade=smooth(range(f,314,321));rect(0,0,W,H,'rgba(18,18,26,'+fade+')')}
 }
}

function drawPath(points,progress,color,width=2){
 let lengths=[],total=0;for(let i=1;i<points.length;i++){let d=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(d);total+=d}
 let left=total*progress,draw=[points[0]];
 for(let i=1;i<points.length;i++){const t=Math.min(1,left/(lengths[i-1]||1));draw.push([mix(points[i-1][0],points[i][0],t),mix(points[i-1][1],points[i][1],t)]);left-=lengths[i-1];if(left<=0)break}
 lines(draw,color,width);
}
const galaxyDust=Array.from({length:2590},(_,i)=>{
 const radius=Math.sqrt(random()), arm=i%4,angle=arm*Math.PI/2+radius*5.1+(random()-.5)*(i%5===0?5:1.2);
 return {radius,angle,height:(random()-.5)*(.27-radius*.15),light:random(),warm:i%11===0};
});
function galaxy(f){
 const bg='#12121a';rect(0,0,W,H,bg);
 // The cover is out before the attack. The field starts from its own light, in the same place.
 const grow=keys(f,[[321,.17],[323,.35],[326,.60],[330,.84],[336,.98],[352,1.10],[365,1.22],[382,1.40]]);
 const pan=range(f,330,382),tilt=mix(.48,.29,smooth(pan)),rot=-.46+.46*ease(pan),cx=mix(641,553,pan),cy=mix(356,389,pan);
 function project(r,a,h){let u=Math.cos(a+rot)*r,v=Math.sin(a+rot)*r;const perspective=1/(1-v*.26);return [cx+u*646*grow*perspective,cy+(v*558*tilt-h*490)*grow*perspective,perspective]}
 const reach=keys(f,[[321,.15],[323,.32],[326,.56],[330,.86],[336,1.02]]);
 const ignition=Math.exp(-Math.max(0,f-321)/4),nextHit=f<336?0:Math.exp(-(f-336)/3);
 g.save();
 borderGlow(cx,cy,32+163*grow,'rgba(196,148,230,'+(.12+.22*ignition+.09*nextHit)+')');
 for(const s of galaxyDust){
   if(s.radius>reach)continue;
   const [x,y,d]=project(s.radius,s.angle,s.height),a=Math.min(1,(.16+.83*s.light+.27*Math.exp(-Math.abs(reach-s.radius-.06)*15))*Math.min(1,(reach-s.radius)*28+.20));
   const r=(.54+s.light*s.light*1.29)*Math.min(1,grow*2.5+.08)*d;
   circle(x,y,r,(s.warm?'rgba(223,173,225,':'rgba(228,225,246,')+a+')');
 }
 g.restore();
 const labels=[['新雅书院',.43,2.51,331],['致理书院',.50,3.16,336],['日新书院',.65,4.52,341],['未央书院',.65,5.36,346],['探微书院',.61,.18,351],['行健书院',.60,1.34,358],['求真书院',.81,1.98,365]];
 labels.forEach(([name,r,a,k],i)=>{if(f<k)return;
   const [x,y]=project(r,a,.024),lit=ease(range(f,k,k+4)),glint=tap(f,k,8);
   withAlpha(lit,()=>{ring(x,y,5+13*glint,'rgba(217,180,235,'+(.32+.4*glint)+')',1.2);circle(x,y,2.5+glint*2,'#f4daff');const side=[0,2,6].includes(i)?-1:1,dy=i===6?16:-12;
    lines([[x+5*side,y-1],[x+14*side,y+dy],[x+25*side,y+dy]],'#ceb2d9',1.25);
    g.save();g.shadowColor='#0c0913';g.shadowBlur=4;txt(name,x+29*side,y+dy+6,21,'#f5eef7',600,sans,side===1?'left':'right');g.restore()});
 });
 circle(cx,cy,3.4+3.5*ignition+1.4*nextHit,'#f7dbe7');
 if(f>329)withAlpha(range(f,329,334),()=>txt('清华大学',cx+9,cy-8,24,'#edb8dc',750));
}

function pointer(x,y,label,color,side=1){
 g.save();g.translate(x,y);g.beginPath();g.moveTo(0,0);g.lineTo(2,20);g.lineTo(7,14);g.lineTo(14,22);g.lineTo(17,19);g.lineTo(11,11);g.lineTo(20,10);g.closePath();g.fillStyle=color;g.fill();g.strokeStyle='#24192a';g.lineWidth=1;g.stroke();
 g.font='500 13px '+mono;const w=g.measureText(label).width+16;
 const xx=side===1?14:-w+1;rounded(xx,20,w,21,3,color);type(label,xx+7,35,13,'#2a2330');g.restore();
}
function screenChrome(title){
 rounded(0,0,1184,636,8,'#1c1a22');rect(0,0,1184,42,'#27252c');
 ['#e67a7e','#e6c385','#82bf9b'].forEach((v,i)=>circle(20+18*i,20,5,v));
 rounded(92,9,510,24,10,'#141219');type(title,108,26,13,'#a79eae');
}
const cursorColors=['#edabd1','#9ce6c5','#eac48b','#a6c4ec','#cbb0e9','#8ee2e5','#e99f94','#adc893'];
function constructLayer(f,job,draw,interactive,handles){
 const {box:[x,y,w,h],at,d=5,id,tag,corner=0}=job;
 if(!interactive){draw();return}
 if(f<at-4)return;
 const p=ease(range(f,at,at+d)),x0=(corner&1)?x+w:x,y0=(corner&2)?y+h:y,dx=(corner&1)?-w:w,dy=(corner&2)?-h:h;
 const t=ease(range(f,at-4,at));let px=x0+dx*p,py=y0+dy*p;
 if(f<at){px+=Math.sin(id*4.13+.4)*125*(1-t);py+=(id%2?90:-97)*(1-t)}
 const color=cursorColors[id%cursorColors.length];
 if(p>0){
  g.save();g.beginPath();g.rect(Math.min(x0,x0+dx*p)-2,Math.min(y0,y0+dy*p)-2,Math.abs(dx*p)+4,Math.abs(dy*p)+4);g.clip();draw();g.restore();
 }
 if(f<at+d+11){
   const opacity=1-range(f,at+d+3,at+d+11);
   handles.push(()=>withAlpha(opacity,()=>{
    if(f>=at){
     frameBox(Math.min(x0,px),Math.min(y0,py),Math.abs(px-x0),Math.abs(py-y0),color,1.25);
     [[x0,y0],[px,y0],[x0,py],[px,py]].forEach(([a,b])=>{rect(a-2,b-2,4,4,color)});
    }
    pointer(px,py,tag,color,px>990?-1:1);
   }));
 }
}
function researchPage(f,interactive=true){
 screenChrome('THU  /  LIFE SCIENCES  /  PUBLICATIONS');
 const cursors=[];
 function add(box,at,d,id,tag,corner,draw){constructLayer(f,{box,at,d,id,tag,corner},draw,interactive,cursors)}
 add([20,57,1143,56],386,7,0,'header',0,()=>{rect(20,57,1143,56,'#332a3a');txt('生命科学学院',41,95,25,'#f8edf7',700);type('RESEARCH      PUBLICATIONS      ARCHIVE',689,94,15,'#cdbfd0')});
 add([44,143,462,38],388,4,1,'section',0,()=>type('STRUCTURAL BIOLOGY',47,171,17,'#cca6df'));
 add([42,183,520,92],390,6,4,'title',2,()=>txt('人源剪接体',40,262,71,'#f6eef1',750,serif));
 add([42,273,520,81],394,5,2,'subtitle',0,()=>txt('三维结构解析',43,342,61,'#d5a6df',700,serif));
 add([581,138,553,334],391,8,1,'structure',0,()=>{rect(581,138,553,334,'#fafafa');fit('bio',583,144,550,322)});
 add([47,370,504,43],398,5,3,'byline',1,()=>txt('施一公研究组  /  清华大学生命学院',47,401,21,'#dbcfdc'));
 add([47,427,184,44],400,5,6,'journal',0,()=>{rounded(47,428,183,40,20,'#dbc7de');type('CELL  ·  2017',72,455,16,'#332737')});
 add([43,504,1092,99],403,6,7,'panel',2,()=>rect(43,504,1092,99,'#29252f'));
 add([60,524,172,63],407,4,5,'metric',2,()=>txt('全球学术机构',62,566,23,'#eae2ed',650));
 add([228,516,239,74],409,4,0,'rank',0,()=>txt('第 3 位',230,572,42,'#d4aedc',750));
 add([505,519,590,40],413,5,3,'index',0,()=>type('NATURE INDEX 2026',507,550,20,'#e5d7e9'));
 add([505,557,600,37],415,5,2,'source',1,()=>txt('按入选期刊论文贡献份额（Share）',506,582,17,'#beafc3'));
 if(interactive && f>=419 && f<444){
  const fixes=[[420,42,184,483,90,'type',0],[422,580,137,554,334,'figure',1],[425,44,428,185,42,'journal',6],[428,505,518,460,40,'index',3],[431,42,504,1092,98,'align',7]];
  fixes.forEach(([k,x,y,w,h,tag,id])=>{
    if(f<k||f>k+11)return;
    const d=ease(range(f,k,k+4)),o=1-range(f,k+6,k+11),px=x+w*(.77+.23*d),py=y+h;
    cursors.push(()=>withAlpha(o,()=>{frameBox(x,y,w*(.77+.23*d),h,cursorColors[id],1);rect(px-2,py-2,5,5,cursorColors[id]);pointer(px,py,tag,cursorColors[id],px>920?-1:1)}));
  });
 }
 cursors.forEach(paint=>paint());
}

function reactorPage(f,interactive=true){
 screenChrome('THU  /  ENGINEERING  /  SHIDAOWAN');
 rect(0,44,69,592,'#28252c');
 for(let i=0;i<8;i++)frameBox(23,71+i*51,19,19,i===2?'#d4a3df':'#716a77',1.5);
 rect(87,57,876,550,'#292a31');
 rect(980,57,190,550,'#302b36');
 type('LAYERS',999,92,15,'#c8bace');
 const handles=[];
 function layer(box,at,d,id,tag,corner,draw){
  constructLayer(f,{box,at,d,id,tag,corner},draw,interactive,handles);
 }
 // The photograph is one continuous plate. Its detail and caption layers are revealed by their own handles.
 layer([98,73,850,519],449,12,1,'全景',0,()=>{
  cover('reactor',98,73,850,519,1,.54,.50);
 });
 layer([98,307,850,285],457,6,3,'底色',2,()=>{
  rect(98,307,850,285,grad(0,307,0,592,[[0,'#00000000'],[1,'#16101fde']]));
 });
 const tags=['工程全景','图版底色','工程名称','研发单位'];
 tags.forEach((name,i)=>{
  const y=114+41*i,k=[449,457,467,475][i];
  layer([990,y,167,31],k,4,4+i,'图层',i%2,()=>{
   rect(990,y,167,31,i===0?'#584364':'#39333f');
   circle(1006,y+16,4,['#aaddbb','#93c3e5','#efc683','#c999dc'][i]);
   txt(name,1021,y+23,15,'#efe7f0');
  });
 });
 layer([121,377,448,39],460,4,5,'分类',0,()=>{
  type('NATIONAL ENGINEERING PROJECT',124,407,15,'white');
 });
 layer([119,408,375,80],464,6,2,'标题',2,()=>{
  txt('石岛湾',121,476,65,'white',700,serif);
 });
 layer([123,479,648,59],469,5,6,'项目名',0,()=>{
  txt('高温气冷堆核电站',125,526,35,'white',600);
 });
 layer([122,537,802,37],474,6,0,'署名',1,()=>{
  txt('清华大学牵头技术研发   /   2023 年投入商业运行',125,563,20,'#f2e9f2');
 });
 layer([990,315,174,95],470,6,4,'排名',0,()=>{
  txt('#1',993,400,72,'#dcb5e7',750);
 });
 layer([994,411,166,76],478,5,1,'学科',3,()=>{
  txt('能源科学与工程',997,440,20,'#f1e7f2',650);
  txt('世界第 1 位',998,472,18,'#dbcade');
 });
 layer([995,500,166,70],483,5,3,'来源',0,()=>{
  txt('软科世界一流学科',998,530,15,'#c1b5c7');type('GRAS  2026',998,559,14,'#c1b5c7');
 });
 handles.forEach(draw=>draw());
}
function editor(f){
 rect(0,0,W,H,'#111015');
 if(f<449){const z=keys(f,[[383,.986],[389,1],[396,1.014],[399,1],[438,1],[442,1.035],[448,1.23]]);
  camera(640,360,z,()=>mapped(48,42,1,()=>researchPage(f)));
  if(f>=442){const p=ease(range(f,442,449));withAlpha(p,()=>camera(640,360,1.22-.22*p,()=>mapped(48,42,1,()=>reactorPage(f,true))))}
 }else{
   const z=1+.012*burst(f,[456,471,486]);
   camera(640,360,z,()=>mapped(48,42,1,()=>reactorPage(f,true)));
 }
}

const tilePics=['chip','school','students','bamboo','sport','reading','satlab','lab','museum','art','moment','classroom'];
const tileNames=['天眸芯','清华学堂','学生生活','清华简《算表》','校园体育','人文社科','卫星实验室','量子物理','艺术博物馆','美术学院','师生','教学现场'];
function tile(kind,p){
 if(kind===0)return reactorPage(502,false);
 if(kind===1)return researchPage(1,false);
 if(kind===2||kind===3){
 const mars=kind===2,color=mars?'#dc936d':'#b2c5df';rect(0,0,1184,636,'#141622');for(let i=0;i<135;i++){let s=stars[i];circle(s[0]*.93,s[1]*.88,.7+s[2]*1.6,'#ced3e0')}
 const x=mars?892:300,y=mars?115:-88;let pl=g.createRadialGradient(x-70,y-76,14,x,y,224);pl.addColorStop(0,mars?'#dfa783':'#d2d2c9');pl.addColorStop(.7,mars?'#ae664f':'#938f92');pl.addColorStop(1,'#352d3c');circle(x,y,220,pl);
 g.beginPath();g.moveTo(71,541);g.bezierCurveTo(387,-30,902,605,1091,175);g.strokeStyle=color;g.lineWidth=3;g.stroke();
 let t=.3+.16*p;circle(90+870*t,265,9,'white');type(mars?'MARS EXPLORATION':'LUNAR EXPLORATION',52,87,23,color);txt(mars?'天问一号':'嫦娥五号',48,451,75,'white',650,serif);txt(mars?'测控与数据传输编译码':'返回器回收中继通信',55,528,33,'#e3dce7',500);return}
 let k=(kind-4)%tilePics.length;
 if(tilePics[k]==='lab'){rect(0,0,1184,636,'#243439');for(let j=0;j<18;j++){let a=[];for(let i=0;i<120;i++)a.push([i*10,312+120*Math.tanh((i-58+j*.5)/6)+j*6]);lines(a,'#86afaa',2)}}
 else if(tilePics[k]==='bamboo'){rect(0,0,1184,636,'#f0e9d2');for(let i=0;i<16;i++){let x=64+i*67;rounded(x,35,56,579,10,i%3===0?'#ccaf70':'#dbc597');for(let j=0;j<6;j++)txt(['一','二','三','四','五','六','七','八','九'][(i+j)%9],x+27,121+j*64,33,'#543e2d',500,serif,'center')}type('DIAGRAM',936,67,16,ink)}
 else cover(tilePics[k],0,0,1184,636);
 rect(0,0,1184,636,grad(0,240,0,636,[[0,'#0000'],[1,'#120f1ac4']]));txt(tileNames[k],39,577,47,'white',650);
}
const cache=[];
function cacheTiles(){
 for(let i=0;i<16;i++){
  // The reactor still fills the screen on the first frames of the pullback.
  const renderScale=i===0?Math.min(canvas.width/W,canvas.height/H):1;
  const thumbScale=i===0?renderScale:.5;
  const cn=document.createElement('canvas');cn.width=Math.round(1184*thumbScale);cn.height=Math.round(636*thumbScale);
  g.save();g.setTransform(renderScale,0,0,renderScale,0,0);tile(i,.5);g.restore();
  cn.getContext('2d').drawImage(canvas,0,0,1184*renderScale,636*renderScale,0,0,cn.width,cn.height);
  cache[i]=cn;
 }
}
function mosaic(f){
 let p=range(f,503,559);const t=keys(f,[[503,0],[509,.09],[515,.10],[519,.37],[529,.38],[534,.63],[543,.64],[549,.82],[553,.83],[558,1]]);
 let scale=Math.exp(-3.12*t)*1.03+.025;
 rect(0,0,W,H,'#101014');g.save();g.translate(640,360);g.scale(scale,scale);const pan=smooth(range(p,.04,.47));g.translate(-592-605*pan,-318-332*pan);
 const hx=Math.ceil(640/(scale*1206))+1,hy=Math.ceil(360/(scale*659))+1;
 for(let j=-hy;j<=hy;j++){for(let i=-hx;i<=hx;i++){let id=((i*5+j*7)%16+16)%16;if(i===0&&j===0)id=0;else if(i===1&&j===0)id=1;else if(i===0&&j===1)id=2;else if(i===1&&j===1)id=3;
 g.drawImage(cache[id],i*1210,j*664,1184,636)}}g.restore();
 if(f>=554){const p=smooth(range(f,554,561));withAlpha(p,()=>gateScene(562));}
}
const gatePaths=[
 [[275,504],[1005,504]],[[307,501],[307,390],[290,389],[290,377],[412,359],[434,345]],
 [[434,500],[434,292],[417,287],[417,273],[446,269],[452,251],[515,246],[535,225],[547,202],[560,224],[638,189],[718,224],[732,202],[747,228],[763,246],[825,251],[831,269],[859,274],[859,287],[842,293],[842,500]],
 [[461,494],[461,302],[470,288],[808,288],[819,303],[819,494]],[[486,499],[486,307],[504,300],[504,499]],[[772,499],[772,300],[790,307],[790,499]],
 [[531,499],[531,413],[537,390],[550,366],[571,347],[597,333],[623,324],[649,323],[675,327],[700,338],[724,356],[742,380],[752,408],[752,500]],
 [[556,245],[638,210],[719,245]],[[557,259],[720,259],[717,281],[558,281],[557,259]],
 [[842,346],[869,360],[988,377],[988,389],[972,390],[972,501]],[[335,499],[335,446],[344,425],[358,412],[376,409],[395,414],[408,428],[413,446],[413,499]],
 [[865,499],[865,446],[871,428],[885,416],[904,410],[921,414],[936,430],[941,447],[941,499]]];
const nodeX=492,nodeY=345;
function gateScene(f){
 sheet();
 if(f<625){
  const hit=burst(f,[562,576,583,591,598,606,613]),jump=keys(f,[[559,.98],[572,1],[596,1],[606,1.035],[611,1.09],[615,1.38],[618,2.4],[621,5.2],[624,17]]);
  const move=ease(range(f,606,623));
  camera(mix(640,nodeX,move),mix(360,nodeY,move),jump,()=>{
    const edges=[[2,1],[4,0],[5,1],[7,2],[8,3],[6,5],[3,5],[3,2]];
    for(let j=0;j<7;j++)for(let i=0;i<13;i++){
     const phase=(j*3+i*2)%7,beat=15,local=((f-561-phase)%beat+beat)%beat;
     const r=2.6+.95*Math.sin((i+j)*.6)**2+4*Math.exp(-local/2.9);
     circle(nodeX+(i-4)*73,nodeY+(j-3)*73,r,'#39323a');
    }
    edges.forEach(([i,j],n)=>{const s=594+n*2;if(f<s)return;const end=[nodeX+(i-4)*73,nodeY+(j-3)*73];drawPath([[nodeX,nodeY],end],ease(range(f,s,s+8)),'#9958a8',1.8);circle(...end,3.1,'#9958a8')});
    if(f>=590){const s=ease(range(f,590,599)),r=4+13*s+hit*4;circle(nodeX,nodeY,r,'#9654a3');ring(nodeX,nodeY,r+8+12*hit,'#b496b76b',1)}
  });
  if(f>=621){const end=range(f,621,625);circle(640,360,85+620*end*end,'#9654a3')}
  return;
 }
 const entry=range(f,625,632);
 const frameZoom=keys(f,[[625,2.22],[628,1.28],[633,.97],[638,1],[650,1],[653,1.04],[657,1],[665,1],[669,1.035],[673,1.03],[677,1.26],[680,2.0],[683,5.2]]);
 const cx=640,cy=keys(f,[[625,324],[634,356],[673,356],[683,277]]);
 camera(cx,cy,frameZoom,()=>{
  const order=[8,7,2,3,6,4,5,1,9,10,11,0],begins=[625,628,630,633,635,637,639,640,642,644,646,648];
  order.forEach((k,i)=>{const t=ease(range(f,begins[i],begins[i]+(i===2?15:9)));if(t>0)drawPath(gatePaths[k],t,ink,k===2?4.6:k===0?3.7:2.8)});
  if(f>=639)withAlpha(range(f,639,645),()=>txt('清 華 園',639,277,17,purple,700,serif,'center'));
  if(f>=651)withAlpha(range(f,651,657),()=>type('ERXIAOMEN   /   TSINGHUA GARDEN',640,558,14,'#796c7c','center'));
 });
 if(f<632){const r=(1-entry)**2*650;circle(640,360,r,'#9654a3')}
 if(f>=678){let r=keys(f,[[678,1],[680,30],[682,250],[683,800]]);circle(640,360,r,'#9654a3')}
}
function cardIllustration(kind){
 const x=-142,y=215,w=284,h=105;
 if(kind==='route'){rect(x,y,w,h,'#e9e4db');const pts=[[-117,235],[-4,256],[100,281]];lines(pts,purple,2);pts.forEach(([a,b],i)=>{circle(a,b,3,purple);txt(['北平','长沙','昆明'][i],a-8,b+22,13,ink)});return}
 if(kind==='books'){rect(x,y,w,h,'#e4dbcd');for(let i=0;i<5;i++){g.save();g.translate(-94+i*38,227+i%2*7);g.rotate(-.075+i*.018);rect(0,0,36,71,['#62536b','#61596a','#85788b','#564b63','#716674'][i]);rect(7,5,6,47,'#e6dbbe');g.restore()}return}
 if(kind==='qahe'){rect(x,y,w,h,'#263736');const pts=[];for(let i=0;i<=100;i++)pts.push([x+21+i*2.42,268-30*Math.tanh((i-50)/5)]);lines(pts,'#acd6c2',2.2);type('QAH',x+17,y+22,14,'#d0e7d9');return}
 if(kind==='sigs'){rect(x,y,w,h,'#e9dcec');txt('SIGS',0,294,65,purple,750,sans,'center');return}
 if(kind==='bio'){rect(x,y,w,h,'#fff');fit('bio',x+8,y,w-16,h);return}
 cover(kind,x,y,w,h,1,.5,kind==='sat'?.42:.5);
}
function missionPanel(f){
 const full=f===-1;
 rounded(0,0,1120,546,9,'#151219');g.save();g.beginPath();g.rect(0,0,1120,546);g.clip();
 const tm=full?814:f;for(let j=-1;j<4;j++)type('◆ TSINGHUA UNIVERSITY   /   SPACE SCIENCE    ',j*499-(tm-814)*1.8,42,18,'#c697d5');
 lines([[0,63],[1120,63]],'#57445b',1);
 if(!full&&f>=815){
  const a=ease(range(f,815,821));withAlpha(.3+.7*a,()=>{type('MISSION RECORD    /    2020',61,133,17,'#bdabc4');txt('清华科学卫星',56+(1-a)*33,270,90,'#f7f1f5',750,serif)});
  lines([[61,319],[1057,319]],'#57445e',1);
  const parts=[['2020.08.06','发射日期',831],['酒泉','卫星发射中心',846],['长征二号丁','运载火箭',861]];
  parts.forEach(([a,b,k],i)=>{if(f<k)return;let p=ease(range(f,k,k+3)),x=61+i*340;
   withAlpha(.3+.7*p,()=>{type('0'+(i+1),x,369,15,'#b18ebe');txt(a,x,430+(1-p)*13,a.length>7?39:43,i===2?'#e0c1e6':'#f1e8f1',700,i===0?mono:sans);txt(b,x+1,472,18,'#ae9fb4')});
  });
 }
 for(let y=0;y<546;y+=5)rect(0,y,1120,1,'#07050a25');g.restore();
}
function history(f){
 sheet();let cursor=0;
 for(let i=1;i<=8;i++){const k=692+(i-1)*15;cursor+=keys(f,[[k-1,0],[k+2,.76],[k+4,1.055],[k+7,1]])}
 const shift=640-cursor*398,bump=burst(f,[692,707,722,737,752,767,782,797]);
 const zoom=keys(f,[[684,1.12],[690,1],[801,1],[805,1.15],[811,2.32],[814,3.02]]);
 const anchorY=keys(f,[[684,360],[801,360],[814,293]]),skew=keys(f,[[684,-.046],[802,-.046],[814,0]]);
 camera(640,anchorY,zoom,()=>{
  g.save();g.translate(0,45);g.transform(1,skew,0,1,0,-640*skew);lines([[-32,480],[1315,480]],ink,3);
  for(let j=-18;j<117;j++){const x=shift+j*398/12;if(x>=-80&&x<W+80)lines([[x,480],[x,480+(j%3===0?13:6)]],'#8b7f8c',1)}
  HISTORY.forEach(([year,title,sub,img],i)=>{
   const x=shift+i*398;if(x<-220||x>1500)return;const near=1-Math.min(1,Math.abs(x-640)/490);
   g.save();g.translate(x,0);const s=.92+.08*near+.009*bump*near;g.scale(s,s);
   g.shadowColor='#51444a31';g.shadowBlur=15;g.shadowOffsetY=6;rounded(-163,116,326,263,5,'#fcfaf6');g.shadowBlur=g.shadowOffsetY=0;frameBox(-162,117,324,261,'#d4c9cb',1);
   type(year,-142,149,16,purple);txt(title,-143,193,title.length>7?24:29,ink,700,serif);cardIllustration(img);txt(sub,-142,354,16,'#59505b');g.restore();
   lines([[x,386],[x,480]],'#a180a6',1.5);circle(x,480,5+4*near,purple);if(near>.7)ring(x,480,14+bump*9,'#ae84b5a0',1.2);
   txt(year,x,555,33+20*near,near>.65?ink:'#a79ca5',750,sans,'center');
  });
  const bx=shift+8*398;lines([[bx,348],[bx,480]],'#9c7b9f',1.5);circle(bx,480,7,purple);
  if(bx<W+240){mapped(bx-163,166,326/1120,()=>missionPanel(-1))}
  g.restore();
 });
 if(f===684)withAlpha(.62,()=>rect(0,0,W,H,'#9654a3'));
}
function board(f){
 sheet();const move=ease(range(f,814,818)),hit=burst(f,[816,831,846,861]);
 const s=mix(.88,1,move)+hit*.014+range(f,869,874)**2*.36;
 const y=mix(355,360,move);
 mapped((W-1120*s)/2,y-546*s/2,s,()=>{g.shadowColor='#28183144';g.shadowBlur=20;g.shadowOffsetY=8;rounded(0,0,1120,546,9,'#151219');g.shadowBlur=g.shadowOffsetY=0;missionPanel(f)});
 if(f>=871)withAlpha(range(f,871,874),()=>rect(0,0,W,H,'#101017'));
}
const spaceInk='#111118',silver='#ecdfef',violet='#c7a3d7',gold='#d6b273';
function vectorRocket(x,y,s,rot,flame){
 g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);
 function poly(p,c){g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=c;g.fill()}
 poly([[-10,24],[-5,47+flame*7],[0,66+flame*10],[6,44],[10,24]],'#b38bc5');
 poly([[-5,24],[0,49+flame*7],[5,24]],'#f3dbb0');
 poly([[-9,27],[-9,-20],[-6,-32],[0,-44],[6,-32],[9,-20],[9,27]],'#e9e1e9');
 poly([[2,-39],[7,-27],[9,-19],[9,25],[3,25]],'#b4a4c2');
 rect(-9,-5,18,5,'#916e9f');rect(-9,18,18,5,'#695b73');
 poly([[-8,6],[-14,23],[-14,30],[-8,25]],'#b8aaba');poly([[8,6],[14,23],[14,30],[8,25]],'#b8aaba');g.restore();
}
function satelliteIcon(x,y,r,rot){
 if(r<=.1)return;
 g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.clip();rect(-r,-r,2*r,2*r,'#b99a62');
 // Gold thermal finish and curved blue-black panels echo the published spherical spacecraft.
 for(let j=0;j<7;j++){
   const a=-Math.PI/2+Math.PI*j/7,b=-Math.PI/2+Math.PI*(j+1)/7;
   for(let k=0;k<11;k++){
    const u=-Math.PI/2+Math.PI*k/11,v=-Math.PI/2+Math.PI*(k+1)/11;
    const co=(la,lo)=>[Math.cos(la)*Math.sin(lo)*r,Math.sin(la)*r];
    g.beginPath();[co(a,u),co(a,v),co(b,v),co(b,u)].forEach(([ix,iy],n)=>n?g.lineTo(ix,iy):g.moveTo(ix,iy));g.closePath();
    const dark=(k>=2&&k<=4||k===7||k===8)&&(j===1||j===2||j===4||j===5);
    g.fillStyle=dark?['#353643','#484d66','#30384e'][(k+j)%3]:['#cbaa70','#a68553','#dcc08c','#bfa168'][(k+j*3)%4];g.fill();g.strokeStyle='#cdb57a';g.lineWidth=.014*r;g.stroke();
   }
 }
 let light=g.createRadialGradient(-r*.52,-r*.65,0,0,0,r*1.16);light.addColorStop(0,'#fff7dc84');light.addColorStop(.62,'#fff0');light.addColorStop(1,'#111221c5');circle(0,0,r,light);g.restore();ring(x,y,r,'#ddc58e',Math.max(.7,r*.018));
}
// Difference between successive poses peaks on the sampled kick frame.
function onBeatStep(f,beat){
 const age=f-beat;
 if(age<=-3)return 0;
 if(age>=3)return 1;
 return [.035,.17,.72,.92,.986][age+2];
}
function onBeatFlash(f,beat){
 if(f<beat)return 0;
 return Math.exp(-(f-beat)/2.2);
}
const liftSteps=[[876,.106],[884,.038],[891,.174],[899,.036],[906,.192],[914,.030],[921,.203],[929,.039],[936,.182]];
function flight(f){
 rect(0,0,W,H,spaceInk);
 const hit=[876,891,906,921,936].reduce((best,k)=>Math.max(best,onBeatFlash(f,k)),0);
 const a=liftSteps.reduce((u,[beat,step])=>u+step*onBeatStep(f,beat),0);
 function track(t){return [336+493*t*t,632-493*t+28*Math.sin(t*Math.PI)]}
 stars.slice(0,108).forEach(([x,y,r],i)=>{if(i%3!==0||f>909)circle(x,y,r*.75+.22,'rgba(226,217,239,'+(.09+r*.29)+')')});
 const z=1+.018*hit*(1-range(f,936,944));
 camera(640,360,z,()=>{
  const lengthFade=1-onBeatStep(f,951);
  const pts=Array.from({length:110},(_,i)=>track(i/109*a));if(a>.005)withAlpha(lengthFade,()=>{
   lines(pts,'#775e88',3.2);
   // Broken, illuminated segments retain the upward graphic rhythm of the reference.
   for(let j=0;j<22;j++){const t=j/22,v=Math.min(a,(j+.60)/22);if(v<=t)break;
    lines([track(t),track(v)],j%5===2?'#dcb9a8':'#d4a7e6',j%4===0?8:6);}
  });
  for(let i=0;i<16;i++){const t=i/15;if(t>a-.014||lengthFade<.03)break;let [x,y]=track(t);
   const tx=986*t,ty=-493+28*Math.PI*Math.cos(t*Math.PI);const n=Math.hypot(tx,ty);const w=(i%3===0?9:4);
   withAlpha(lengthFade,()=>lines([[x-ty/n*w,y+tx/n*w],[x+ty/n*w,y-tx/n*w]],i%3===0?'#d0b4dc':'#7b6885',1.4));
   if(i%3===0)withAlpha(lengthFade,()=>circle(x,y,3.4,'#dec9eb'));
  }
  const [x,y]=track(a),d=onBeatStep(f,936),angle=Math.atan2(986*a,493-28*Math.PI*Math.cos(Math.PI*a));
  if(f<939){
   borderGlow(x,y,28+39*hit,'rgba(219,180,237,'+(.07+.23*hit)+')');
   withAlpha(1-d,()=>vectorRocket(x,y,.91+.14*hit,angle,.22+1.35*hit));
  }
  if(f>=934&&f<949){
   withAlpha(d,()=>satelliteIcon(x,y,9+24*d,-.32+.55*d));
   if(f>=936){const q=ease(range(f,936,948));ring(x,y,32+22*q,'rgba(209,178,221,'+(.38*(1-q))+')',1.6)}
  }
  if(f>=892&&f<946){const alpha=ease(range(f,892,897))*(1-range(f,937,946));withAlpha(alpha,()=>{
   txt('长征二号丁',98,157,38,silver,600,serif);txt('搭载清华科学卫星',100,197,21,'#bcb0c4',500);lines([[100,220],[170,220]],'#9d81a6',2);
  })}
 });
 if(f>=949)orbitalPlate(f,onBeatStep(f,951));
}
function orbitalPlate(f,entry=1){
 withAlpha(entry,()=>rect(0,0,W,H,spaceInk));const p=range(f,951,1008),cx=mix(829,630,entry)-80*ease(p),cy=mix(139,377,entry)+12*p;
 const orbitZoom=1+.145*onBeatStep(f,966)-.095*onBeatStep(f,981)+.32*onBeatStep(f,989)+1.28*onBeatStep(f,996)+2.9*onBeatStep(f,1004);
 const rad=(32+163*ease(entry))*orbitZoom;
 const twist=-.38+.15*p,z=rad/144;
 stars.forEach(([x,y,r],i)=>{if(i%2===0)circle(x,y,r*.9+.2,'rgba(227,220,239,'+(.15+r*.35)+')')});
 // Repeated pips denote successive samples of one orbit, not separate spacecraft.
 g.save();g.translate(cx,cy);g.rotate(twist);
 const m=.045+.24*onBeatStep(f,951)+.10*onBeatStep(f,959)+.31*onBeatStep(f,966)+.09*onBeatStep(f,974)+.215*onBeatStep(f,981);
 const glow=Math.max(onBeatFlash(f,951),onBeatFlash(f,966),onBeatFlash(f,981));
 for(let n=0;n<5;n++){
  const rx=rad*(.92+.22*n),ry=rad*(.38+.095*n);
  ellipseLine(0,0,rx,ry,0,n===2?(glow>.4?'#f6e6ff':'#e1c3eb'):n===1?'#c3a4d0':'#937a9e',n===2?3+1.4*glow:n===1?1.6:1,0,Math.PI*2*Math.min(1,m*(1.26-.07*n)));
 }
 const count=Math.min(49,Math.ceil(48*m));for(let j=0;j<count;j++){
  const a=j/48*Math.PI*2,rx=rad*1.36,ry=rad*.57;
  const x=Math.cos(a)*rx,y=Math.sin(a)*ry;
  circle(x,y,j%4===0?4.4:2.2,j%4===0?'#ead3ed':'#bc9acb');
  if(j%4===0)lines([[x*.98,y*.98],[x*1.04,y*1.04]],'#a28cae',1);
 }
 g.restore();
 const a=-.57+.24*onBeatStep(f,966)+.25*onBeatStep(f,981)+.16*ease(p),x=rad*1.36*Math.cos(a),y=rad*.57*Math.sin(a),sx=cx+x*Math.cos(twist)-y*Math.sin(twist),sy=cy+x*Math.sin(twist)+y*Math.cos(twist);
 const enterSat=ease(entry);satelliteIcon(mix(cx,sx,enterSat),mix(cy,sy,enterSat),33+2*entry+Math.min(15,4*z),-.32+.6*p);
 if(f>=965&&f<993){const op=ease(range(f,965,970))*(1-range(f,986,993));withAlpha(op,()=>{
   type('TSINGHUA   /   SPACE SCIENCE',76,107,15,'#b5a2c1');txt('重力与大气科学卫星',73,163,36,silver,600,serif);
   txt('单星轨迹示意',77,200,17,'#a99caf',500);
 })}
}
function orbit(f){
 if(f<1011)orbitalPlate(f);
 if(f>=1003){const a=ease(range(f,1003,1011));withAlpha(a,()=>rect(0,0,W,H,spaceInk));
  if(f>=1006){const enter=ease(range(f,1006,1019)),size=mix(193,121,enter),dx=mix(34,0,enter);
   withAlpha(enter,()=>{g.save();g.translate(640+dx,360);txt('THU',-9,size*.36,size,'#f8f2f1',800,sans,'center');
    const ww=widthOf('THU',size,800,sans);lines([[ww/2+4,-size*.36],[ww/2+23,size*.35]],'#bc8bc9',Math.max(5,size*.075));g.restore()});
  }
 }
}

function motto(f){
 let n=f-1032,i=Math.min(5,Math.floor(n/12)),t=n/71;
 let key=['reading','gate','nature','garden','hall','school'][i];cover(key,0,0,W,H,1.65+.18*t,.44,.53);
 rect(0,0,W,H,i%2?'#1d10217c':'#0d101889');
 let word=n<34?'自强不息':'厚德载物';txt(word,640,404,100,'#fffaf5',700,serif,'center');
}
function closing(f){
 const p=range(f,1103,1165);cover('avenue',0,0,W,H,1.03+p*.045,.49,.54);
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#10101a67'],[.5,'#17101ca8'],[1,'#13101b86']]));
 withAlpha(.85+.15*range(p,0,.2),()=>wordmark(640,352,420+6*ease(p)));
}
const scenes=[opener,flash,identity,landmarks,brand,terminal,galaxy,editor,editor,mosaic,gateScene,history,board,flight,orbit,motto,closing];
function drawFrame(frame){
 const f=Math.max(0,Math.min(1164,Math.floor(frame)));
 g.save();g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);g.lineJoin='round';g.lineCap='round';
 let i=SHOTS.findIndex(k=>f<k[1]);scenes[i](f);g.restore();
}
window.drawFrame=drawFrame;
window.filmReady=(async()=>{
 await Promise.all(projectAssets.map(async k=>{images[k]=await loadImage('assets/'+k+'.jpg')}));
 [images.logo,images.seal]=await Promise.all(['logo','seal'].map(key=>loadImage('assets/'+key+'.png')));
 cacheTiles();drawFrame(0);
})();
const play=document.querySelector('#play'),scrub=document.querySelector('#scrub'),audio=document.querySelector('audio'),clock=document.querySelector('#clock');
let running=false,start=0,req=0;
function display(f){drawFrame(f);scrub.value=f;clock.value=(f/30).toFixed(2)+' / 38.83'}
function stop(){running=false;audio.pause();cancelAnimationFrame(req);play.textContent='播放'}
function tick(now){if(!running)return;let f=Math.min(1164,Math.floor(audio.currentTime*30));display(f);if(f>=1164||audio.ended){display(1164);stop()}else req=requestAnimationFrame(tick)}
play.onclick=async()=>{await window.filmReady;if(running){stop();return}let f=Number(scrub.value);if(f>=1164)f=0;
 audio.currentTime=f/30;await audio.play();running=true;play.textContent='暂停';start=performance.now()-f/30*1000;req=requestAnimationFrame(tick)};
scrub.oninput=async()=>{await window.filmReady;stop();display(Number(scrub.value))};
