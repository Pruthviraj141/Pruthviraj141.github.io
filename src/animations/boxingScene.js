import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export const PERFORMANCE_SECONDS=55;
const moves=[
 ['male2_e8_bounce',4,'Guard'],['male2_e1_jableft',3.3,'Jab'],['male2_e4_crossright',2.4,'Cross'],
 ['male2_e5_hookleft',2.7,'Hook'],['male2_e7_uppercutleft',2.6,'Uppercut'],['male2_e21_duckleft',2.7,'Defence'],
 ['male2_g2_frontkick',2.3,'Front kick'],['male2_g1_sidekickleadingleft',2.8,'Side kick'],['male2_g9_roundhouseright',3.3,'Roundhouse'],
 ['male2_extended_1',14,'Combinations',2],['male2_extended_2',12,'Counter combinations',1],
 ['male2_e4_crossright',4,'Focus'],['male2_g9_roundhouseright',3.2,'Finish'],['male2_e8_bounce',3.5,'Recover']
];
const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x);};
const pulse=(t,c,w)=>Math.exp(-(((t-c)/w)**2));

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
 let cursor=0;const segments=moves.map(([id,duration,label,trim=0])=>{
  const clip=clips.get(id);if(!clip)throw Error('Missing baked clip '+id);
  const action=mixer.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
  const s={id,duration,label,trim,clip,action,start:cursor,end:cursor+duration,offset:new T.Vector3()};cursor+=duration-.5;return s;
 });
 const duration=segments.at(-1).end;
 const rootTrack=c=>c.tracks.find(t=>t.name==='FighterRoot.position');
 let last=new T.Vector3();
 for(const s of segments){const track=rootTrack(s.clip),sample=track?.createInterpolant();const a=sample?new T.Vector3().fromArray(sample.evaluate(s.trim)):new T.Vector3();s.offset.copy(last).sub(a);s.offset.y=0;
  const end=sample?new T.Vector3().fromArray(sample.evaluate(Math.min(s.clip.duration-.001,s.trim+s.duration))):new T.Vector3();last.copy(end).add(s.offset);}
 const hands=['LeftHand','RightHand'].map(n=>fighter.getObjectByName(n));
 const feet=['LeftFoot','RightFoot'].map(n=>fighter.getObjectByName(n));
 const trails=[0,1].map(()=>{const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(12*3),3));
  const material=new T.LineBasicMaterial({color:0xb7936b,transparent:true,opacity:0,depthWrite:false});const line=new T.Line(geometry,material);scene.add(line);return line;});
 const ring=new T.Mesh(new T.RingGeometry(.15,.159,64),new T.MeshBasicMaterial({color:0xd8b98e,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));scene.add(ring);
 const particles=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xe1c59c,size:.022,transparent:true,opacity:0,depthWrite:false}));
 particles.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(24*3),3));scene.add(particles);
 const electrical=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xe9ceb0,transparent:true,opacity:0,depthWrite:false}));
 electrical.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(36*3),3));scene.add(electrical);
 const vector=new T.Vector3(),target=new T.Vector3();let progress=0,visible=true,disposed=false;
 const signature=segments.find(s=>s.label==='Focus');const signatureTime=signature.start+signature.duration*(.633/2.43);
 const kick=segments.find(s=>s.label==='Roundhouse');const kickTime=kick.start+kick.duration*.2;
 function evaluate(time){
  let sum=0;const active=[];
  for(const s of segments){s.action.enabled=false;s.action.setEffectiveWeight(0);if(time>=s.start&&time<=s.end){let w=smooth((time-s.start)/.5)*smooth((s.end-time)/.5);if(time<.001||time>duration-.001)w=1;active.push([s,w]);sum+=w;}}
  travel.position.set(0,0,0);
  for(const [s,w] of active){const weight=w/(sum||1);s.action.enabled=true;s.action.setEffectiveWeight(weight);s.action.time=Math.min(s.clip.duration-.0002,s.trim+(time-s.start)*Math.min(1,(s.clip.duration-s.trim)/s.duration));travel.position.addScaledVector(s.offset,weight);}
  mixer.update(0);const headgear=fighter.getObjectByName('Equipment2');if(headgear){headgear.position.y=14;headgear.rotation.y=Math.PI/2;}travel.updateMatrixWorld(true);return active.sort((a,b)=>b[1]-a[1])[0]?.[0];
 }
 function render(p=progress){
  progress=T.MathUtils.clamp(p,0,1);if(disposed||!visible)return;
  const t=progress*duration,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const impact=reduced?0:pulse(t,signatureTime,.18),energy=reduced?0:Math.max(pulse(t,kickTime,.55),pulse(t,signatureTime,.5));
  if(energy>.001)for(let i=0;i<12;i++){
   evaluate(Math.max(0,t-(11-i)*.028));
   for(let h=0;h<2;h++){(h===1&&pulse(t,kickTime,.8)>.01?feet[1]:hands[h]).getWorldPosition(vector);trails[h].geometry.attributes.position.setXYZ(i,vector.x,vector.y,vector.z);}
  }
  for(const trail of trails){trail.geometry.attributes.position.needsUpdate=true;trail.material.opacity=energy*.65;}
  const segment=evaluate(t);root.getWorldPosition(target);
  const close=pulse(t,signatureTime,.9),wide=(segment?.label.includes('kick')||segment?.label==='Roundhouse'||segment?.label==='Finish')?1:0;
  const angle=.25+Math.sin(progress*Math.PI*2)*.22;
  const distance=(innerWidth<681?5.2:4.5)+wide*.5-close*2.5;
  camera.position.set(target.x+Math.sin(angle)*distance,target.y+1.22+close*.16,target.z+Math.cos(angle)*distance);
  if(impact){camera.position.x+=Math.sin(t*150)*impact*.014;camera.position.y+=Math.cos(t*130)*impact*.008;}
  camera.lookAt(target.x,target.y+1.0+close*.25,target.z);
  key.position.set(target.x+2,target.y+4,target.z+3);key.target.position.set(target.x,target.y+1,target.z);rim.target.position.copy(key.target.position);rim.position.set(target.x-3,target.y+2,target.z-3);
  const dark=document.documentElement.dataset.theme==='dark';ambient.intensity=dark?1.1:2.1;key.intensity=(dark?3:2.7)+impact*.7;rim.intensity=(dark?4:2)+energy;
  hands[1].getWorldPosition(vector);ring.position.copy(vector);ring.quaternion.copy(camera.quaternion);const age=Math.max(0,t-signatureTime);ring.scale.setScalar(1+age*5);ring.material.opacity=t>=signatureTime?pulse(t,signatureTime,.35)*.6:0;
  const pa=particles.geometry.attributes.position;for(let i=0;i<24;i++){const a=i*2.399;pa.setXYZ(i,vector.x+Math.cos(a)*age*(.3+(i%5)*.1),vector.y+Math.sin(a)*age*.6,vector.z+Math.sin(i*3)*age*.3);}pa.needsUpdate=true;particles.material.opacity=impact*.65;
  const ea=electrical.geometry.attributes.position;for(let i=0;i<36;i++){const branch=Math.floor(i/6),step=Math.floor((i%6+1)/2),a=branch*Math.PI/3,r=.12+step*.055;ea.setXYZ(i,vector.x+Math.cos(a)*r,vector.y+Math.sin(a)*r,vector.z+((step%2)*2-1)*.025);}ea.needsUpdate=true;electrical.material.opacity=impact*.6;
  renderer.render(scene,camera);host.dataset.progress=String(progress);host.dataset.ready='true';onProgress(progress,segment?.label||'Guard');
 }
 const resize=()=>{const r=host.getBoundingClientRect();renderer.setSize(r.width,Math.max(1,r.height));camera.aspect=r.width/Math.max(1,r.height);camera.updateProjectionMatrix();render();};
 const observer=new ResizeObserver(resize);observer.observe(host);
 const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)render();});intersection.observe(host);
 const theme=new MutationObserver(()=>render());theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 resize();render(0);
 return {setProgress:render,segments:segments.map(({start,end,label})=>({start:start/duration,end:end/duration,label})),signatureProgress:signatureTime/duration,
  capture:(type='image/png')=>renderer.domElement.toDataURL(type,.85),
  dispose(){disposed=true;observer.disconnect();intersection.disconnect();theme.disconnect();mixer.stopAllAction();mixer.uncacheRoot(fighter);scene.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});renderer.dispose();renderer.domElement.remove();}
 };
}
