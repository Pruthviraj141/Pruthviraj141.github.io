// Optional sound. No context or file is created until the visitor presses Sound On.
const files=['punch13','punch12','punch5','kick7','kick8','whoosh3','whoosh8','glassburst','mirror','debris'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createBoxingSound(baseUrl){
 let context,master,compressor,enabled=false,ready=false,skipping=false,lastTime=0,disposed=false,loading=null;
 const buffers=new Map(),active=new Set(),fired=new Set(),swung=new Set();
 const stop=()=>{for(const source of active){try{source.stop();}catch{}}active.clear();};
 function play(name,event,gain,offset=0){
  if(!enabled||!ready||document.hidden||active.size>=12)return;
  const buffer=buffers.get(name);if(!buffer)return;
  const source=context.createBufferSource(),volume=context.createGain();
  const seed=((event.id+1)*1103515245+name.length*12345)>>>0;
  source.buffer=buffer;source.playbackRate.value=.96+(seed%9)*.01;
  volume.gain.value=gain*(.94+((seed>>>5)%9)*.015);
  source.connect(volume);
  if(context.createStereoPanner){const pan=context.createStereoPanner();pan.pan.value=clamp((event.localX-.5)*.9,-.45,.45);volume.connect(pan);pan.connect(compressor);}
  else volume.connect(compressor);
  source.onended=()=>{active.delete(source);source.disconnect();volume.disconnect();};
  active.add(source);source.start(context.currentTime,offset);
 }
 function sound(event,kind){
  const kick=event.kind==='kick',signature=event.screenBreak;
  if(kind==='whoosh'){play(kick?'whoosh8':'whoosh3',event,kick?.22:.14);return;}
  const punch=kick?['kick7','kick8'][event.id%2]:['punch13','punch12','punch5'][event.id%3];
  play(punch,event,kick?.56:signature?.52+event.rank*.035:event.level==='power'?.49:.31);
  if(signature){
   play('mirror',event,.24+event.rank*.07);
   play('glassburst',event,.13+event.rank*.055);
   if(event.rank>=2)play('debris',event,.09+event.rank*.04,.15);
  }
  else if(event.level==='power')play('glassburst',event,.24,.12);
  else play('mirror',event,.105,.06);
 }
 const visibility=()=>{if(document.hidden){stop();context?.suspend();}else if(enabled)context?.resume();};
 document.addEventListener('visibilitychange',visibility);
 return {
  async enable(){
   if(disposed)return false;
   if(!context){
    context=new AudioContext();master=context.createGain();compressor=context.createDynamicsCompressor();
    compressor.threshold.value=-24;compressor.knee.value=12;compressor.ratio.value=3;
    compressor.attack.value=.004;compressor.release.value=.15;
    master.gain.value=.46;compressor.connect(master);master.connect(context.destination);
   }
   enabled=true;master.gain.value=.46;
   await context.resume();
   if(!ready){
    loading??=Promise.all(files.map(async name=>{const response=await fetch(`${baseUrl}${name}.mp3`);if(!response.ok)throw Error(`Audio ${name}: ${response.status}`);buffers.set(name,await context.decodeAudioData(await response.arrayBuffer()));}));
    try{await loading;if(disposed){buffers.clear();return false;}ready=true;}
    catch(error){enabled=false;stop();loading=null;throw error;}
   }
   return true;
  },
  mute(){enabled=false;stop();if(master)master.gain.value=0;context?.suspend();},
  silence(){stop();},
  skip(){stop();skipping=true;},
  cursorImpact(x,volume){
   if(!enabled||!ready)return;
   const event={id:Math.floor(context.currentTime*1000),localX:x,kind:'punch'};
   play('punch12',event,volume);
   play('mirror',event,volume*.45,.04);
  },
  sample(previous,current,events){
   if(disposed)return;
   if(current<previous-.24&&skipping)skipping=false;
   if(current<previous){for(const event of events)if(current<event.time-.28){fired.delete(event.id);swung.delete(event.id);}}
   if(current<=previous||!enabled||!ready||skipping||current-previous>1.4){lastTime=current;return;}
   for(const event of events){
    const windup=event.time-.19;
    if(!swung.has(event.id)&&previous<windup&&current>=windup){swung.add(event.id);sound(event,'whoosh');}
    if(!fired.has(event.id)&&previous<event.time&&current>=event.time){fired.add(event.id);swung.add(event.id);sound(event,'impact');}
   }
   lastTime=current;
  },
  sync(time,events){lastTime=time;for(const event of events)if(event.time<=time+.01){fired.add(event.id);swung.add(event.id);}},
  dispose(){disposed=true;document.removeEventListener('visibilitychange',visibility);stop();buffers.clear();context?.close();},
  get enabled(){return enabled;},get ready(){return ready;},get lastTime(){return lastTime;}
 };
}
