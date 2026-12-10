// Offline export of the same canvas functions used by index.html.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const {spawn, execFileSync} = require('child_process');
const os = require('os');
const {once} = require('events');
const {createCanvas, Image} = require('@napi-rs/canvas');
const args=process.argv.slice(2);
const stills=args[0]==='--stills';
function defaultOutput(){
  // Installed under thu/film-v4: use its sibling output/ folder on every platform.
  for(let dir=__dirname; ; dir=path.dirname(dir)){
    if(path.basename(dir).toLowerCase()==='thu')return path.join(dir,'output');
    if(dir===path.dirname(dir))break;
  }
  let desktop=path.join(os.homedir(),'Desktop');
  if(process.platform==='win32'){
    try{
      const cmd="[Console]::OutputEncoding=[Text.Encoding]::UTF8;[Environment]::GetFolderPath('DesktopDirectory')";
      const pathFromWindows=execFileSync('powershell.exe',['-NoProfile','-Command',cmd],{encoding:'utf8'}).trim();
      if(pathFromWindows)desktop=pathFromWindows;
    }catch { /* The conventional Desktop path is a usable fallback. */ }
  }
  const userFolder=path.join(desktop,'thu');
  return fs.existsSync(userFolder)?path.join(userFolder,'output'):path.resolve(__dirname,'..','output');
}
const target=args[stills?1:0]?path.resolve(args[stills?1:0]):path.join(defaultOutput(),stills?'关键帧':'清华大学宣传片_v4.mp4');
const width=1920, height=1080, film=createCanvas(width,height);
const base=__dirname;
const surface={
  document:{querySelector:s=>s==='canvas'?film:{},createElement:()=>createCanvas(140,140)},
  window:{}, console,Image:class extends Image{
    set src(file){super.src=fs.readFileSync(path.join(base,file))}
    get src(){return super.src}
  }
};
vm.createContext(surface);
for (const file of ['content.js','film.js']) vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),surface,{filename:file});
async function main(){
 await surface.window.filmReady;
 const samples=[23,39,54,78,84,88,92,96,100,103,106,111,114,118,122,126,130,132,137,139,141,142,144,151,159,177,190,205,213,226,237,251,265,270,273,276,280,294,298,306,311,318,320,321,323,326,330,336,339,349,365,382,385,392,395,400,405,410,419,430,444,483,518,548,557,574,595,609,619,625,632,639,650,670,681,685,699,712,729,744,759,774,790,801,809,813,815,820,835,851,864,874,876,883,891,906,921,931,936,944,951,960,966,981,988,996,997,1008,1014,1024,1032,1103,1152];
 const custom=process.argv[4];
 const frames=stills?(custom?custom.split(',').map(Number):samples):Array.from({length:1165},(_,i)=>i);
 if(stills)fs.mkdirSync(target,{recursive:true});else fs.mkdirSync(path.dirname(target),{recursive:true});
 const mux=stills?null:spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','pipe:0','-i',path.join(base,'assets/music.m4a'),'-map','0:v','-map','1:a','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',target],{stdio:['pipe','inherit','inherit']});
 const exit=mux?once(mux,'close'):null;
 for(const f of frames){
   surface.window.drawFrame(f);
   const buf=await film.encode('jpeg',95);
   if(stills)fs.writeFileSync(path.join(target,String(f).padStart(4,'0')+'.jpg'),buf);
   else if(!mux.stdin.write(buf))await once(mux.stdin,'drain');
   if(!stills&&f%150===0)console.log('frame',f,'of 1165');
 }
 if(mux){mux.stdin.end();const [code]=await exit;if(code!==0)throw Error('FFmpeg exited '+code)}
}
main().catch(e=>{console.error(e);process.exitCode=1});
