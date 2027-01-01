import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {createImpactGlass} from './impactGlass.js';

const OVERLAP=.45;
const moves=[
 ['male2_e8_bounce',2.2,'Guard'],['male2_e1_jableft',2.5,'Jab'],['male2_e4_crossright',2.4,'Cross'],
 ['male2_e5_hookleft',2.5,'Hook'],['male2_e7_uppercutleft',2.3,'Uppercut'],
 ['male2_extended_1',6,'Combinations',2],['male2_e21_duckleft',1.6,'Slip'],
 ['male2_g2_frontkick',2.3,'Front kick'],['male2_g9_roundhouseright',2.6,'Roundhouse'],
 ['male2_g4_spinningbackkick',2.7,'Spinning back kick'],['male2_e5_hookleft',2.3,'Final hook'],
 ['male2_e4_crossright',4.1,'Focus'],['male2_e8_bounce',2.4,'Recover']
];
export const PERFORMANCE_SECONDS=moves.reduce((n,m)=>n+m[1],0)-(moves.length-1)*OVERLAP;
const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x);};
const pulse=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
// Contact times are from the source mocap. The three new kicks were reviewed in
// the independent rig preview before inclusion.
const hits={
 male2_e1_jableft:[[1.10,'hand_l','light']],
 male2_e4_crossright:[[.633,'hand_r','power']],
 male2_e5_hookleft:[[.90,'hand_l','power']],
 male2_e7_uppercutleft:[[.83,'hand_l','power']],
 male2_g2_frontkick:[[.67,'foot_r','power']],
 male2_g1_sidekickleadingleft:[[.97,'foot_l','power']],
 male2_g9_roundhouseright:[[.42,'foot_r','power']],
 male2_g4_spinningbackkick:[[1.35,'foot_r','power']],
 male2_g16_doublekick:[[1.15,'foot_l','power'],[2.16,'foot_r','power']],
 male2_g19_reversespincrescentleft:[[1.55,'foot_l','power']],
 male2_extended_1:[[2.27,'hand_r','power'],[4.30,'hand_r','light'],[4.70,'hand_r','power'],[5.07,'hand_l','power'],[5.40,'hand_r','power'],[8.90,'hand_r','light'],[9.43,'hand_r','power'],[10.70,'hand_l','power'],[11.13,'hand_r','power'],[14.17,'foot_l','power']]
};
const kickLabel=label=>/kick|roundhouse|crescent/i.test(label);
// Each entry is a deliberate camera composition for the corresponding move.
// Distance is increased on mobile where the stage is much narrower.
const shots=[
 {d:3.9,a:.25,y:1.08,f:32},{d:3.48,a:.18,y:1.11,f:31},{d:3.4,a:.27,y:1.12,f:31},
 {d:3.36,a:.38,y:1.12,f:31},{d:3.32,a:.22,y:1.16,f:31},
 {d:3.38,a:.28,y:1.12,f:32},{d:3.65,a:.33,y:1.03,f:32},
 {d:4.22,a:.15,y:1.08,f:33},{d:4.35,a:.38,y:1.12,f:34},
 {d:4.48,a:.4,y:1.12,f:34},{d:3.34,a:.35,y:1.12,f:31},
 {d:2.42,a:.12,y:1.22,f:33},{d:3.85,a:.22,y:1.08,f:32}
];

export async function createCinematic(host,url,{onProgress=()=>{},capture=false,modelData,signal}={}){
 signal?.throwIfAborted();
 const compact=matchMedia('(max-width:680px)');
 const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
 const canvas=document.createElement('canvas');
 const settings={alpha:true,antialias:true,preserveDrawingBuffer:capture};
 const context=canvas.getContext('webgl2',settings);
 if(!context)throw Error('WebGL 2 is unavailable');
 const renderer=new T.WebGLRenderer({canvas,context,...settings});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.05;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.06,60);
 const ambient=new T.HemisphereLight(0xfff0d9,0x554342,2.2);scene.add(ambient);
 const key=new T.DirectionalLight(0xffead7,3.2);key.position.set(2,4,3);key.castShadow=true;
 key.shadow.camera.left=-2;key.shadow.camera.right=2;key.shadow.camera.top=3;key.shadow.camera.bottom=-1;key.shadow.normalBias=.025;key.shadow.bias=-.0002;scene.add(key,key.target);
 const rim=new T.DirectionalLight(0xb9d0e0,3);rim.position.set(-3,2,-3);scene.add(rim,rim.target);
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.22}));floor.rotation.x=-Math.PI/2;floor.position.y=-.015;floor.receiveShadow=true;scene.add(floor);
 const disposeResources=()=>{
  const geometries=new Set(),materials=new Set(),textures=new Set(),skeletons=new Set();
  scene.traverse(object=>{
   if(object.geometry)geometries.add(object.geometry);
   if(object.skeleton)skeletons.add(object.skeleton);
   for(const material of Array.isArray(object.material)?object.material:object.material?[object.material]:[])materials.add(material);
  });
  for(const material of materials)for(const value of Object.values(material))if(value?.isTexture)textures.add(value);
  for(const resource of [...geometries,...materials,...textures,...skeletons])resource.dispose();
  key.shadow.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  renderer.domElement.remove();
 };
 let gltf;try{
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  gltf=await (modelData?loader.parseAsync(modelData,''):loader.loadAsync(url));
 }catch(error){disposeResources();throw error;}
 const fighter=gltf.scene,travel=new T.Group();travel.add(fighter);scene.add(travel);
 if(signal?.aborted){disposeResources();signal.throwIfAborted();}
 fighter.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;if(o.material)o.material.envMapIntensity=.6;}});
 const root=fighter.getObjectByName('FighterRoot')||fighter;
 const mixer=new T.AnimationMixer(fighter),clips=new Map(gltf.animations.map(c=>[c.name,c]));
 let cursor=0;const segments=moves.map(([id,length,label,trim=0],index)=>{
  const clip=clips.get(id);if(!clip){disposeResources();throw Error('Missing baked clip '+id);}
  // Repeated clips need separate action UUIDs or the last segment overwrites
  // the earlier segment's time and weight during deterministic sampling.
  const unique=new T.AnimationClip(`${id}-${index}`,clip.duration,clip.tracks);
  const action=mixer.clipAction(unique);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
  // Only the segments selected by evaluate() should contribute to the pose.
  action.enabled=false;
  const s={id,length,label,trim,clip,action,start:cursor,end:cursor+length,rate:Math.min(1,(clip.duration-trim)/length),offset:new T.Vector3()};
  cursor+=length-OVERLAP;return s;
 });
 const duration=segments.at(-1).end;
 const rootTrack=c=>c.tracks.find(t=>t.name==='FighterRoot.position');let last=new T.Vector3();
 for(const s of segments){const sample=rootTrack(s.clip)?.createInterpolant();const a=sample?new T.Vector3().fromArray(sample.evaluate(s.trim)):new T.Vector3();
  s.offset.copy(last).sub(a);s.offset.y=0;const end=sample?new T.Vector3().fromArray(sample.evaluate(Math.min(s.clip.duration-.001,s.trim+s.length*s.rate))):new T.Vector3();last.copy(end).add(s.offset);}
 const hands=['LeftHand','RightHand'].map(n=>fighter.getObjectByName(n));
 const feet=['LeftFoot','RightFoot'].map(n=>fighter.getObjectByName(n));
 const contactNodes={hand_l:fighter.getObjectByName('Equipment0'),hand_r:fighter.getObjectByName('Equipment1'),foot_l:fighter.getObjectByName('LeftToeBase'),foot_r:fighter.getObjectByName('RightToeBase')};
 const bones={hand_l:hands[0],hand_r:hands[1],foot_l:feet[0],foot_r:feet[1]};
 const impacts=[];
 for(const s of segments)for(const [sourceTime,bone,level] of hits[s.id]||[]){
  const time=s.start+(sourceTime-s.trim)/s.rate;if(sourceTime<s.trim||time>s.end-.12)continue;
  // Four authored screen breaks: early cross, combination finish, roundhouse,
  // and the final Focus punch. Smaller strikes keep their local fractures.
  const rank=s.label==='Cross'?1:s.label==='Combinations'&&Math.abs(sourceTime-5.4)<.01?2:s.label==='Roundhouse'?3:s.label==='Focus'?4:0;
  const strength=rank?'signature':level;
  impacts.push({id:impacts.length,time,bone:bones[bone],contact:contactNodes[bone]||bones[bone],isGlove:bone.startsWith('hand'),kind:bone.startsWith('hand')?'punch':'kick',level:strength,rank,screenBreak:rank>0,zoom:[0,.66,.72,.42,.08][rank],slowMoWindow:rank?[time-.3,time+.32]:null,life:rank?[0,1.3,1.5,1.7,2.1][rank]:strength==='power'?.95:.6,localX:.5,localY:.5});
 }
 const signature=segments.find(s=>s.label==='Focus');
 const signatureTime=impacts.find(e=>e.time>=signature.start&&e.time<signature.end)?.time||signature.start+1;
 // Integrate a smooth density curve. Contact frames receive more scroll space,
 // so the motion naturally slows at impact while remaining fully reversible.
 const scrollSamples=[{time:0,units:0}];let units=0;
 for(let time=.05;time<duration+.05;time+=.05){
  const next=Math.min(time,duration),mid=(scrollSamples.at(-1).time+next)*.5;
  const s=segments.findLast(s=>mid>=s.start)||segments[0];
  const base=s.label==='Focus'?1.3:kickLabel(s.label)?1.1:s.label==='Combinations'?1.05:1;
  const emphasis=impacts.reduce((n,e)=>Math.max(n,Math.exp(-(((mid-e.time)/(e.rank?.29:.17))**2))*(e.rank?2.2+e.rank*.2:e.level==='power'?.32:.12)),0);
  units+=(next-scrollSamples.at(-1).time)*base*(1+emphasis);
  scrollSamples.push({time:next,units});if(next===duration)break;
 }
 const totalUnits=units;
 function lookup(value,key,other){let lo=0,hi=scrollSamples.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(scrollSamples[mid][key]<value)lo=mid;else hi=mid;}const a=scrollSamples[lo],b=scrollSamples[hi];return a[other]+(b[other]-a[other])*T.MathUtils.clamp((value-a[key])/(b[key]-a[key]||1),0,1);}
 const scrollTime=p=>lookup(T.MathUtils.clamp(p,0,1)*totalUnits,'units','time');
 const scrollProgress=time=>lookup(time,'time','units')/totalUnits;
 for(const e of impacts)e.progress=scrollProgress(e.time);
 const trails=[0,1].map(()=>{const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(12*3),3));
  const material=new T.LineBasicMaterial({color:0xb7936b,transparent:true,opacity:0,depthWrite:false});const line=new T.Line(geometry,material);scene.add(line);return line;});
 const particles=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xe1c59c,size:.022,transparent:true,opacity:0,depthWrite:false}));
 particles.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(24*3),3));scene.add(particles);
 const electrical=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xe9ceb0,transparent:true,opacity:0,depthWrite:false}));
 electrical.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(36*3),3));scene.add(electrical);
 const glass=createImpactGlass();
 const vector=new T.Vector3(),target=new T.Vector3(),direction=new T.Vector3(),box3=new T.Box3();
 let progress=0,visible=true,disposed=false,contextLost=false,sound=null,previousTime=0,lastDrawn=-1;
 let width=0,height=0,pixelRatio=0,glassWidth=0,glassHeight=0;
 const active=[];
 const weights=[];
 function evaluate(time){
  let sum=0,dominant=null,dominantWeight=-1;
  for(const segment of active)segment.action.enabled=false;
  active.length=0;
  for(const segment of segments){
   if(time<segment.start||time>segment.end)continue;
   const weight=time<.001||time>duration-.001?1:smooth((time-segment.start)/OVERLAP)*smooth((segment.end-time)/OVERLAP);
   weights[active.length]=weight;
   active.push(segment);
   sum+=weight;
   if(weight>dominantWeight){dominant=segment;dominantWeight=weight;}
  }
  travel.position.set(0,0,0);
  for(let i=0;i<active.length;i++){
   const segment=active[i],weight=weights[i]/(sum||1);
   segment.action.enabled=true;
   segment.action.setEffectiveWeight(weight);
   segment.action.time=Math.min(segment.clip.duration-.0002,segment.trim+(time-segment.start)*segment.rate);
   travel.position.addScaledVector(segment.offset,weight);
  }
  mixer.update(0);travel.updateMatrixWorld(true);return dominant;
 }
 function poseCamera(time,segment,impact=0){
  root.getWorldPosition(target);
  const i=Math.max(0,segments.indexOf(segment)),s=segments[i],local=T.MathUtils.clamp((time-s.start)/(s.length||1),0,1);
  const transition=i?smooth((time-s.start)/.72):1,from=shots[Math.max(0,i-1)],to=shots[i];
  const mix=field=>T.MathUtils.lerp(from[field],to[field],transition);
  const focus=s.label==='Focus'?smooth((time-s.start)/1.1)*(1-smooth((time-signatureTime-.18)/.8)):0;
  const push=impacts.reduce((n,e)=>e.rank?Math.max(n,e.zoom*smooth((time-e.time+.8)/.8)*(1-smooth((time-e.time-.12)/.9))):n,0);
  const mobile=compact.matches,angle=mix('a')+Math.sin(local*Math.PI)*.035;
  const distance=(mix('d')+(mobile?(s.label==='Focus'?.72:kickLabel(s.label)?.66:.54):0)-focus*.16-push-Math.sin(local*Math.PI)*.12)*Math.max(1,.85/camera.aspect);
  const mobilePan=mobile?impacts.reduce((n,e)=>e.rank===1||e.rank===2?Math.max(n,e.zoom*smooth((time-e.time+.8)/.8)*(1-smooth((time-e.time-.12)/.9))*.28):n,0):0;
  const fov=mix('f')+(mobile?2:0);
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
  camera.position.set(target.x-mobilePan+Math.sin(angle)*distance,target.y+1.2+focus*.08,target.z+Math.cos(angle)*distance);
  if(impact>.02){camera.position.x+=Math.sin(time*117)*impact*.011;camera.position.y+=Math.sin(time*91)*impact*.006;}
  camera.lookAt(target.x-mobilePan,target.y+mix('y')+focus*.06+push*.07,target.z);camera.updateMatrixWorld();
  key.position.set(target.x+2,target.y+4,target.z+3);key.target.position.set(target.x,target.y+1,target.z);
  rim.target.position.copy(key.target.position);rim.position.set(target.x-3,target.y+2,target.z-3);
 }
 function reprojectImpacts(){
  for(const e of impacts){const segment=evaluate(e.time);poseCamera(e.time,segment);
   if(e.isGlove){box3.setFromObject(e.contact);box3.getCenter(vector);camera.getWorldDirection(direction);vector.addScaledVector(direction,-.07);}
   else e.contact.getWorldPosition(vector);
   vector.project(camera);e.localX=T.MathUtils.clamp(vector.x*.5+.5,-.2,1.2);e.localY=T.MathUtils.clamp(-vector.y*.5+.5,-.2,1.2);}
 }
 function render(p=progress,force=false){
  progress=T.MathUtils.clamp(p,0,1);if(disposed||contextLost||document.hidden||!force&&lastDrawn===progress)return;
  // An IntersectionObserver callback can arrive one frame after ScrollTrigger
  // moves the pinned stage. Check the current bounds before skipping a pose.
  if(!visible){const bounds=host.getBoundingClientRect();if(bounds.bottom<=0||bounds.top>=innerHeight)return;visible=true;}
  const time=scrollTime(progress),reduced=reducedMotion.matches;
  sound?.sample(previousTime,time,impacts);previousTime=time;
  let nearest=null,impact=0,energy=0;
  for(const e of impacts){const strength=pulse(time,e.time,e.level==='signature'?.27:.13);
   if(strength>impact){impact=strength;nearest=e;}if(e.level!=='light')energy=Math.max(energy,pulse(time,e.time,.45));}
  if(reduced){impact=0;energy=0;}
  const trailStride=compact.matches?2:1;
  if(energy>.015)for(let i=0;i<12;i+=trailStride){
   evaluate(Math.max(0,time-(11-i)*.028));
   for(let h=0;h<2;h++){(nearest?.bone===feet[1]?feet[1]:hands[h]).getWorldPosition(vector);for(let j=i;j<Math.min(i+trailStride,12);j++)trails[h].geometry.attributes.position.setXYZ(j,vector.x,vector.y,vector.z);}
  }
  for(const trail of trails){trail.visible=energy>.015;if(trail.visible)trail.geometry.attributes.position.needsUpdate=true;trail.material.opacity=energy*.5;}
  const segment=evaluate(time);
  const impulse=impacts.reduce((n,e)=>{const age=time-e.time;return age>=0?Math.max(n,Math.exp(-age*11)*Math.sin(age*56)*(e.rank?.68+e.rank*.12:.35)):n;},0);
  poseCamera(time,segment,reduced?0:impulse);
  const dark=document.documentElement.dataset.theme==='dark';ambient.intensity=dark?1.1:2.1;key.intensity=(dark?3:2.7)+impact*.55;rim.intensity=(dark?4:2)+energy*.7;
  const contact=nearest?.bone||hands[1];contact.getWorldPosition(vector);
  const age=nearest?Math.max(0,time-nearest.time):0;
  particles.visible=impact>.015;
  if(particles.visible){
   const pa=particles.geometry.attributes.position;
   for(let i=0;i<24;i++){const a=i*2.399;pa.setXYZ(i,vector.x+Math.cos(a)*age*(.3+(i%5)*.1),vector.y+Math.sin(a)*age*.6,vector.z+Math.sin(i*3)*age*.3);}
   pa.needsUpdate=true;particles.material.opacity=impact*.45;
  }
  electrical.visible=energy>.015;
  if(electrical.visible){
   const ea=electrical.geometry.attributes.position;
   for(let i=0;i<36;i++){const branch=Math.floor(i/6),step=Math.floor((i%6+1)/2),a=branch*Math.PI/3,r=.12+step*.055;ea.setXYZ(i,vector.x+Math.cos(a)*r,vector.y+Math.sin(a)*r,vector.z+((step%2)*2-1)*.025);}
   ea.needsUpdate=true;electrical.material.opacity=energy*.35;
  }
  if(glassWidth!==innerWidth||glassHeight!==innerHeight){glassWidth=innerWidth;glassHeight=innerHeight;glass.resize();}
  let box;
  glass.render(impacts,time,e=>{
   box??=host.getBoundingClientRect();
   return [box.left+e.localX*box.width,box.top+e.localY*box.height];
  },!reduced);
  renderer.render(scene,camera);lastDrawn=progress;host.dataset.progress=String(progress);host.dataset.motionTime=String(time);host.dataset.ready='true';
  onProgress(progress,segment?.label||'Guard');
 }
 const resize=()=>{
  const nextWidth=host.clientWidth,nextHeight=host.clientHeight;
  if(!nextWidth||!nextHeight)return;
  const nextRatio=Math.min(devicePixelRatio,compact.matches?1.15:1.5,Math.sqrt(1_600_000/(nextWidth*nextHeight)));
  if(width===nextWidth&&height===nextHeight&&pixelRatio===nextRatio)return;
  width=nextWidth;height=nextHeight;pixelRatio=nextRatio;
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width,height,false);
  const shadowSize=compact.matches?512:1024;
  if(key.shadow.mapSize.x!==shadowSize){
   key.shadow.map?.dispose();
   key.shadow.map=null;
   key.shadow.mapSize.set(shadowSize,shadowSize);
  }
  camera.aspect=width/height;camera.updateProjectionMatrix();
  reprojectImpacts();render(progress,true);
 };
 try{
  await renderer.compileAsync(scene,camera);
  signal?.throwIfAborted();
 }catch(error){glass.dispose();mixer.stopAllAction();mixer.uncacheRoot(fighter);disposeResources();throw error;}
 // Leave the poster visible until the first usable frame.
 host.append(renderer.domElement);
 const observer=new ResizeObserver(resize);observer.observe(host);
 const intersection=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible)render(progress,true);
  else{glass.render([],0,()=>[0,0],false);sound?.silence();}
 });intersection.observe(host);
 const theme=new MutationObserver(()=>render(progress,true));theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 const resume=()=>{if(document.hidden)sound?.silence();else render(progress,true);};document.addEventListener('visibilitychange',resume);
 const lost=()=>{
  contextLost=true;
  delete host.dataset.ready;
  glass.render([],0,()=>[0,0],false);
  sound?.silence();
 };
 const restored=()=>{contextLost=false;render(progress,true);};
 canvas.addEventListener('webglcontextlost',lost);
 canvas.addEventListener('webglcontextrestored',restored);
 resize();
 return {setProgress:render,setSound(engine){sound=engine;engine?.sync(previousTime,impacts);},skipSound(){sound?.skip();},segments:segments.map(({start,end,label})=>({start:scrollProgress(start),end:scrollProgress(end),label})),impacts:impacts.map(({id,progress,kind,rank,level})=>({id,progress,kind,rank,level})),signatureProgress:scrollProgress(signatureTime),
  capture:(type='image/png')=>renderer.domElement.toDataURL(type,.85),
  dispose(){
   if(disposed)return;
   disposed=true;document.removeEventListener('visibilitychange',resume);
   canvas.removeEventListener('webglcontextlost',lost);
   canvas.removeEventListener('webglcontextrestored',restored);
   observer.disconnect();intersection.disconnect();theme.disconnect();glass.dispose();
   mixer.stopAllAction();mixer.uncacheRoot(fighter);disposeResources();
  }
 };
}
