import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export function mountStudio(host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
  camera.position.set(6, 6, 9); camera.lookAt(0, .15, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x66594b, 3));
  const light = new THREE.DirectionalLight(0xfff1d8, 4); light.position.set(-3, 8, 5); scene.add(light);
  const rim = new THREE.DirectionalLight(0xa6c9e5, 2); rim.position.set(5, 2, -4); scene.add(rim);
  const group = new THREE.Group(); scene.add(group);
  const metal = new THREE.MeshStandardMaterial({color:0xb9b4aa, metalness:.75, roughness:.3});
  const ink = new THREE.MeshStandardMaterial({color:0x202320, roughness:.65});
  const brass = new THREE.MeshStandardMaterial({color:0xa58a5b, metalness:.55, roughness:.35});
  function box(parent: THREE.Object3D, size: number[], at: number[], material: THREE.Material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size as [number,number,number]), material);
    mesh.position.set(...at as [number,number,number]); parent.add(mesh); return mesh;
  }
  const deskMaterial = new THREE.MeshStandardMaterial({color:0xe3ddd1,roughness:.95});
  box(group,[6.6,.1,4.6],[0,-.28,0],deskMaterial);
  box(group,[4.2,.15,2.7],[-.5,0,0],metal);
  box(group,[1.25,.012,.75],[-.5,.085,.7],brass);
  for(let row=0;row<4;row++) for(let col=0;col<12;col++) box(group,[.25,.025,.23],[-2.18+col*.3,.095,-.85+row*.3],ink);
  const lid = new THREE.Group(); lid.position.set(-.5,.1,-1.32); group.add(lid);
  box(lid,[4.2,.12,2.65],[0,0,1.32],metal);
  const screenCanvas = document.createElement('canvas'); screenCanvas.width=1024; screenCanvas.height=640;
  const ctx = screenCanvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(screenCanvas); texture.colorSpace=THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.94,2.4),new THREE.MeshBasicMaterial({map:texture}));
  screen.rotation.x=Math.PI/2; screen.position.set(0,-.067,1.32);lid.add(screen);
  const phone = new THREE.Group();phone.position.set(2.25,.1,.3);phone.rotation.set(-Math.PI/2,0,-.15);group.add(phone);
  box(phone,[.98,1.9,.11],[0,0,0],ink);
  const phoneCanvas=document.createElement('canvas');phoneCanvas.width=320;phoneCanvas.height=600;
  const p=phoneCanvas.getContext('2d')!;p.fillStyle='#f7f5ef';p.fillRect(0,0,320,600);p.fillStyle='#233b53';p.fillRect(0,0,320,125);p.fillStyle='#fff';p.font='bold 27px sans-serif';p.fillText('Saved ideas',24,75);
  ['Read later','Build something','Keep learning'].forEach((label,i)=>{p.fillStyle='#eae6dc';p.fillRect(20,160+i*115,280,90);p.fillStyle='#202320';p.font='21px sans-serif';p.fillText(label,36,210+i*115);});
  const phoneTexture=new THREE.CanvasTexture(phoneCanvas);phoneTexture.colorSpace=THREE.SRGBColorSpace;
  const phoneScreen=new THREE.Mesh(new THREE.PlaneGeometry(.88,1.72),new THREE.MeshBasicMaterial({map:phoneTexture}));phoneScreen.position.z=.06;phone.add(phoneScreen);
  box(group,[.15,.08,2],[2.8,-.14,-1.2],brass);
  const state={progress:0};let visible=true;let frame=0;
  function draw() {
    frame=0;if(!visible)return;
    const t=state.progress;
    lid.rotation.x=-.9-Math.min(1,t/.45)*.95;
    phone.position.y=.1+Math.max(0,(t-.45)/.55)*1.25;
    phone.rotation.x=-Math.PI/2+Math.max(0,(t-.45)/.55)*.8;
    group.rotation.y=-.12+t*.25;
    ctx.fillStyle='#17212a';ctx.fillRect(0,0,1024,640);ctx.fillStyle='#293744';ctx.fillRect(0,0,1024,60);
    ctx.fillStyle='#eae6dc';ctx.font='21px monospace';ctx.fillText('studio / idea.ts',35,39);
    const lines=['const idea = capture(input);','','const evidence = await retrieve(idea);','const product = build({','  clarity: true,','  useful: true,','  intelligence: evidence', '});','','ship(product);'];
    lines.forEach((line,i)=>{ctx.fillStyle=i%3===0?'#dbb883':'#c8d9db';ctx.font='23px monospace';ctx.fillText(line.slice(0,Math.floor(t*160)),45,118+i*44);});texture.needsUpdate=true;
    renderer.render(scene,camera);host.dataset.ready='true';
  }
  const requestDraw=()=>{if(!frame)frame=requestAnimationFrame(draw);};
  const resize=new ResizeObserver(()=>{const {width,height}=host.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();requestDraw();});resize.observe(host);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)requestDraw();});observer.observe(host);
  const themeObserver = new MutationObserver(()=>{
    deskMaterial.color.set(document.documentElement.dataset.theme==='dark' ? 0x343635 : 0xe3ddd1);
    requestDraw();
  });themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  deskMaterial.color.set(document.documentElement.dataset.theme==='dark' ? 0x343635 : 0xe3ddd1);
  const mm=gsap.matchMedia();
  mm.add({desktop:'(min-width: 681px)', mobile:'(max-width: 680px)', motion:'(prefers-reduced-motion: no-preference)'},context=>{
    if (!context.conditions?.motion) return;
    gsap.to(state,{progress:1,ease:'none',onUpdate:requestDraw,scrollTrigger:{trigger:host,start:context.conditions.desktop?'top 20%':'top 75%',end:context.conditions.desktop?'bottom 15%':'bottom 30%',scrub:.35}});
  });
  mm.add('(prefers-reduced-motion: reduce)',()=>{state.progress=1;requestDraw();});
  const move=(event:PointerEvent)=>{if(event.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;group.rotation.z=(event.offsetX/host.clientWidth-.5)*.025;requestDraw();};host.addEventListener('pointermove',move);
  requestDraw();
  return ()=>{mm.revert();resize.disconnect();observer.disconnect();themeObserver.disconnect();cancelAnimationFrame(frame);host.removeEventListener('pointermove',move);scene.traverse(object=>{if(object instanceof THREE.Mesh){object.geometry.dispose();const materials=Array.isArray(object.material)?object.material:[object.material];materials.forEach(m=>m.dispose());}});texture.dispose();phoneTexture.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
}
