import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createImpactGlass} from './impactGlass.js';

const OVERLAP=.45;
const moves=[
 ['male2_e8_bounce',3.5,'Guard'],['male2_e1_jableft',3.3,'Jab'],['male2_e4_crossright',2.4,'Cross'],
 ['male2_e5_hookleft',2.7,'Hook'],['male2_e7_uppercutleft',2.5,'Uppercut'],['male2_e21_duckleft',2.5,'Defence'],
 ['male2_g2_frontkick',2.3,'Front kick'],['male2_g1_sidekickleadingleft',2.8,'Side kick'],['male2_g9_roundhouseright',2.6,'Roundhouse'],
 ['male2_extended_1',14,'Combinations',2],['male2_e8_bounce',2.4,'Reset'],
 ['male2_g4_spinningbackkick',2.7,'Spinning back kick'],['male2_g16_doublekick',3.9,'Double kick'],
 ['male2_g19_reversespincrescentleft',3.1,'Spinning crescent'],
 ['male2_e4_crossright',4.2,'Focus'],['male2_g9_roundhouseright',3.2,'Final kick'],['male2_e8_bounce',3.5,'Recover']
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

export async function createCinematic(host,url,{onProgress=()=>{},capture=false}={}){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:capture});
 renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(max-width:680px)').matches?1.25:1.5));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.05;host.append(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.06,60);
 const ambient=new T.HemisphereLight(0xfff0d9,0x554342,2.2);scene.add(ambient);
 const key=new T.DirectionalLight(0xffead7,3.2);key.position.set(2,4,3);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
 key.shadow.camera.left=-2;key.shadow.camera.right=2;key.shadow.camera.top=3;key.shadow.camera.bottom=-1;key.shadow.normalBias=.025;key.shadow.bias=-.0002;scene.add(key,key.target);
 const rim=new T.DirectionalLight(0xb9d0e0,3);rim.position.set(-3,2,-3);scene.add(rim,rim.target);
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.22}));floor.rotation.x=-Math.PI/2;floor.position.y=-.015;floor.receiveShadow=true;scene.add(floor);
 let gltf;try{gltf=await new GLTFLoader().loadAsync(url);}catch(error){floor.geometry.dispose();floor.material.dispose();renderer.dispose();renderer.domElement.remove();throw error;}
 const fighter=gltf.scene,travel=new T.Group();travel.add(fighter);scene.add(travel);
 fighter.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;if(o.material)o.material.envMapIntensity=.6;}});
 const root=fighter.getObjectByName('FighterRoot')||fighter;
 const mixer=new T.AnimationMixer(fighter),clips=new Map(gltf.animations.map(c=>[c.name,c]));
 let cursor=0;const segments=moves.map(([id,length,label,trim=0],index)=>{
  const clip=clips.get(id);if(!clip)throw Error('Missing baked clip '+id);
  // Repeated clips need separate action UUIDs or the last segment overwrites
  // the earlier segment's time and weight during deterministic sampling.
  const unique=new T.AnimationClip(`${id}-${index}`,clip.duration,clip.tracks);
  const action=mixer.clipAction(unique);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
  const s={id,length,label,trim,clip,action,start:cursor,end:cursor+length,rate:Math.min(1,(clip.duration-trim)/length),offset:new T.Vector3()};
  cursor+=length-OVERLAP;return s;
 });
 const duration=segments.at(-1).end;
 const rootTrack=c=>c.tracks.find(t=>t.name==='FighterRoot.position');let last=new T.Vector3();
 for(const s of segments){const sample=rootTrack(s.clip)?.createInterpolant();const a=sample?new T.Vector3().fromArray(sample.evaluate(s.trim)):new T.Vector3();
  s.offset.copy(last).sub(a);s.offset.y=0;const end=sample?new T.Vector3().fromArray(sample.evaluate(Math.min(s.clip.duration-.001,s.trim+s.length*s.rate))):new T.Vector3();last.copy(end).add(s.offset);}
 const hands=['LeftHand','RightHand'].map(n=>fighter.getObjectByName(n));
 const feet=['LeftFoot','RightFoot'].map(n=>fighter.getObjectByName(n));
 const bones={hand_l:hands[0],hand_r:hands[1],foot_l:feet[0],foot_r:feet[1]};
 const impacts=[];
 for(const s of segments)for(const [sourceTime,bone,level] of hits[s.id]||[]){
  const time=s.start+(sourceTime-s.trim)/s.rate;if(sourceTime<s.trim||time>s.end-.12)continue;
  const strength=s.label==='Focus'||s.label==='Final kick'?'signature':level;
  impacts.push({id:impacts.length,time,bone:bones[bone],level:strength,life:strength==='signature'?2.5:strength==='power'?1.2:.75,localX:.5,localY:.5});
 }
 const signature=segments.find(s=>s.label==='Focus');
 const signatureTime=impacts.find(e=>e.time>=signature.start&&e.time<signature.end)?.time||signature.start+1;
 const scrollIntervals=segments.map((s,i)=>{
  const start=s.start,end=segments[i+1]?.start??duration;
  const weight=s.label==='Focus'?1.85:kickLabel(s.label)?1.4:s.label==='Combinations'?1.25:1;
  return {start,end,units:(end-start)*weight};
 });
 const totalUnits=scrollIntervals.reduce((n,s)=>n+s.units,0);
 function scrollTime(p){let remaining=p*totalUnits;for(const s of scrollIntervals){if(remaining<=s.units)return s.start+(s.end-s.start)*remaining/s.units;remaining-=s.units;}return duration;}
 const trails=[0,1].map(()=>{const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(12*3),3));
  const material=new T.LineBasicMaterial({color:0xb7936b,transparent:true,opacity:0,depthWrite:false});const line=new T.Line(geometry,material);scene.add(line);return line;});
 const particles=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xe1c59c,size:.022,transparent:true,opacity:0,depthWrite:false}));
 particles.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(24*3),3));scene.add(particles);
 const electrical=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xe9ceb0,transparent:true,opacity:0,depthWrite:false}));
 electrical.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(36*3),3));scene.add(electrical);
 const glass=createImpactGlass();
 const vector=new T.Vector3(),target=new T.Vector3();let progress=0,visible=true,disposed=false;
 function evaluate(time){
  let sum=0;const active=[];
  for(const s of segments){s.action.enabled=false;s.action.setEffectiveWeight(0);if(time>=s.start&&time<=s.end){let weight=smooth((time-s.start)/OVERLAP)*smooth((s.end-time)/OVERLAP);if(time<.001||time>duration-.001)weight=1;active.push([s,weight]);sum+=weight;}}
  travel.position.set(0,0,0);
  for(const [s,w] of active){const weight=w/(sum||1);s.action.enabled=true;s.action.setEffectiveWeight(weight);s.action.time=Math.min(s.clip.duration-.0002,s.trim+(time-s.start)*s.rate);travel.position.addScaledVector(s.offset,weight);}
  mixer.update(0);travel.updateMatrixWorld(true);return active.sort((a,b)=>b[1]-a[1])[0]?.[0];
 }
 function poseCamera(time,segment,impact=0){
  root.getWorldPosition(target);
  const anticipation=smooth((time-(signatureTime-1.2))/1.2)*(1-smooth((time-(signatureTime+.35))/1.5));
  const wide=kickLabel(segment?.label||'')?1:0;
  const angle=.27+Math.sin(time*.12)*.16;
  const distance=(innerWidth<681?5.25:4.55)+wide*.55-anticipation*2.15;
  camera.position.set(target.x+Math.sin(angle)*distance,target.y+1.23+anticipation*.14,target.z+Math.cos(angle)*distance);
  if(impact>.02){camera.position.x+=Math.sin(time*145)*impact*.013;camera.position.y+=Math.cos(time*128)*impact*.007;}
  camera.lookAt(target.x,target.y+1.0+anticipation*.2,target.z);camera.updateMatrixWorld();
  key.position.set(target.x+2,target.y+4,target.z+3);key.target.position.set(target.x,target.y+1,target.z);
  rim.target.position.copy(key.target.position);rim.position.set(target.x-3,target.y+2,target.z-3);
 }
 function reprojectImpacts(){
  for(const e of impacts){const segment=evaluate(e.time);poseCamera(e.time,segment);
   e.bone.getWorldPosition(vector);vector.project(camera);e.localX=T.MathUtils.clamp(vector.x*.5+.5,-.3,1.3);e.localY=T.MathUtils.clamp(-vector.y*.5+.5,-.3,1.3);}
 }
 function render(p=progress){
  progress=T.MathUtils.clamp(p,0,1);if(disposed)return;
  // An IntersectionObserver callback can arrive one frame after ScrollTrigger
  // moves the pinned stage. Check the current bounds before skipping a pose.
  if(!visible){const bounds=host.getBoundingClientRect();if(bounds.bottom<=0||bounds.top>=innerHeight)return;visible=true;}
  const time=scrollTime(progress),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let nearest=null,impact=0,energy=0;
  for(const e of impacts){const strength=pulse(time,e.time,e.level==='signature'?.27:.13);
   if(strength>impact){impact=strength;nearest=e;}if(e.level!=='light')energy=Math.max(energy,pulse(time,e.time,.45));}
  if(reduced){impact=0;energy=0;}
  if(energy>.015)for(let i=0;i<12;i++){
   evaluate(Math.max(0,time-(11-i)*.028));
   for(let h=0;h<2;h++){(nearest?.bone===feet[1]?feet[1]:hands[h]).getWorldPosition(vector);trails[h].geometry.attributes.position.setXYZ(i,vector.x,vector.y,vector.z);}
  }
  for(const trail of trails){trail.geometry.attributes.position.needsUpdate=true;trail.material.opacity=energy*.5;}
  const segment=evaluate(time);poseCamera(time,segment,impact);
  const dark=document.documentElement.dataset.theme==='dark';ambient.intensity=dark?1.1:2.1;key.intensity=(dark?3:2.7)+impact*.55;rim.intensity=(dark?4:2)+energy*.7;
  const contact=nearest?.bone||hands[1];contact.getWorldPosition(vector);
  const age=nearest?Math.max(0,time-nearest.time):0;
  const pa=particles.geometry.attributes.position;
  for(let i=0;i<24;i++){const a=i*2.399;pa.setXYZ(i,vector.x+Math.cos(a)*age*(.3+(i%5)*.1),vector.y+Math.sin(a)*age*.6,vector.z+Math.sin(i*3)*age*.3);}
  pa.needsUpdate=true;particles.material.opacity=impact*.45;
  const ea=electrical.geometry.attributes.position;
  for(let i=0;i<36;i++){const branch=Math.floor(i/6),step=Math.floor((i%6+1)/2),a=branch*Math.PI/3,r=.12+step*.055;ea.setXYZ(i,vector.x+Math.cos(a)*r,vector.y+Math.sin(a)*r,vector.z+((step%2)*2-1)*.025);}
  ea.needsUpdate=true;electrical.material.opacity=energy*.35;
  const box=host.getBoundingClientRect();glass.render(impacts,time,e=>[box.left+e.localX*box.width,box.top+e.localY*box.height],!reduced);
  renderer.render(scene,camera);host.dataset.progress=String(progress);host.dataset.ready='true';
  onProgress(progress,segment?.label||'Guard');
 }
 const resize=()=>{const r=host.getBoundingClientRect();renderer.setSize(r.width,Math.max(1,r.height));camera.aspect=r.width/Math.max(1,r.height);camera.updateProjectionMatrix();glass.resize();reprojectImpacts();render();};
 const observer=new ResizeObserver(resize);observer.observe(host);
 const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)render();else glass.render([],0,()=>[0,0],false);});intersection.observe(host);
 const theme=new MutationObserver(()=>render());theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 resize();render(0);
 return {setProgress:render,segments:segments.map(({start,end,label})=>({start:start/duration,end:end/duration,label})),signatureProgress:signatureTime/duration,
  capture:(type='image/png')=>renderer.domElement.toDataURL(type,.85),
  dispose(){disposed=true;observer.disconnect();intersection.disconnect();theme.disconnect();glass.dispose();mixer.stopAllAction();mixer.uncacheRoot(fighter);scene.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});renderer.dispose();renderer.domElement.remove();}
 };
}
