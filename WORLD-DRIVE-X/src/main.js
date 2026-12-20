import * as THREE from 'three';

const root=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x8fc4e3);
scene.fog=new THREE.Fog(0x8fc4e3,100,460);
const camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.1,900);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdaf1ff,0x53634f,2.0));
const sun=new THREE.DirectionalLight(0xffe4bd,2.4);
sun.position.set(-35,70,35);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const material=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const asphalt=material(0x30343b), grass=material(0x66835c), seaMat=material(0x2186a9,.34,.12);
const white=material(0xe8e8df), yellow=material(0xffd64d);
const road=new THREE.Mesh(new THREE.PlaneGeometry(16,900),asphalt);road.rotation.x=-Math.PI/2;road.position.set(0,.01,-400);road.receiveShadow=true;scene.add(road);
const land=new THREE.Mesh(new THREE.PlaneGeometry(700,1000),grass);land.rotation.x=-Math.PI/2;land.position.set(0,-.12,-400);land.receiveShadow=true;scene.add(land);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(500,1000),seaMat);sea.rotation.x=-Math.PI/2;sea.position.set(300,-.04,-400);scene.add(sea);
for(let z=35;z>-880;z-=19){const d=new THREE.Mesh(new THREE.BoxGeometry(.18,.035,8),yellow);d.position.set(0,.04,z);scene.add(d);}
for(const x of [-7.65,7.65]){const e=new THREE.Mesh(new THREE.BoxGeometry(.16,.04,900),white);e.position.set(x,.045,-400);scene.add(e);}
function mountain(x,z,w,h,d,c){const m=new THREE.Mesh(new THREE.ConeGeometry(1,1,6),material(c));m.position.set(x,h/2-.1,z);m.scale.set(w,h,d);m.rotation.y=(Math.abs(x)*.07)%2;m.castShadow=true;scene.add(m);}
for(let i=0;i<62;i++){const z=30-i*15;mountain(-27-(i%4)*8,z,18,22+(i%5)*5,18,i%2?0x788b80:0x9a9b8d);mountain(38+(i%3)*9,z-7,20,25+(i%4)*6,19,i%2?0x8c9688:0xa79f8c);}
for(let i=0;i<65;i++){const z=24-i*12,x=-19-(i%4)*4;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.15,.2,2.2,6),material(0x624a34));trunk.position.set(x,1,z);scene.add(trunk);const crown=new THREE.Mesh(new THREE.ConeGeometry(1.4,4,7),material(0x315b40));crown.position.set(x,3.8,z);scene.add(crown);}

const car=new THREE.Group();scene.add(car);
const red=material(0xc91e32,.27,.35), glass=new THREE.MeshStandardMaterial({color:0x132b3b,metalness:.45,roughness:.16});
function cube(parent,w,h,d,mat,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
cube(car,2.08,.56,4.25,red,0,.78,0);
cube(car,1.72,.63,1.95,glass,0,1.28,-.22);
cube(car,2.04,.17,1.05,red,0,1.07,-1.55);
cube(car,1.98,.15,.72,red,0,1.04,1.66);
const wheels=[];
for(const x of [-1.05,1.05])for(const z of [-1.38,1.38]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.29,20),material(0x101216));w.rotation.z=Math.PI/2;w.position.set(x,.47,z);w.castShadow=true;car.add(w);wheels.push(w);const r=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.3,16),material(0xb9c4cb,.35,.65));r.rotation.z=Math.PI/2;r.position.copy(w.position);car.add(r);}
for(const x of [-.68,.68]){const lamp=cube(car,.4,.14,.07,material(0xfff1c4),x,.8,-2.14);lamp.material.emissive=new THREE.Color(0x554422);}
car.position.set(0,0,4);

let velocity=0,gas=false,brake=false,left=false,right=false,started=false;
function hold(id,set){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();set(true);});for(const ev of ['pointerup','pointercancel','pointerleave'])el.addEventListener(ev,()=>set(false));}
hold('gas',v=>gas=v);hold('brake',v=>brake=v);hold('left',v=>left=v);hold('right',v=>right=v);
document.querySelector('#start').addEventListener('click',()=>{started=true;document.querySelector('#intro').style.display='none';});
document.querySelector('#reset').addEventListener('click',()=>{car.position.set(0,0,4);car.rotation.set(0,0,0);velocity=0;});
const speedText=document.querySelector('#speedNum'),speedBar=document.querySelector('#speedBar');
let previous=performance.now();
function tick(now){requestAnimationFrame(tick);const dt=Math.min((now-previous)/1000,.04);previous=now;
if(started){if(gas)velocity=Math.min(velocity+24*dt,58);else velocity=Math.max(0,velocity-4.5*dt);if(brake)velocity=Math.max(0,velocity-42*dt);
const steer=(right?1:0)-(left?1:0);car.rotation.y-=steer*velocity*.00078;
car.position.x=THREE.MathUtils.clamp(car.position.x+Math.sin(car.rotation.y)*velocity*dt*.32,-5.5,5.5);
car.position.z-=velocity*dt*.42;if(car.position.z < -24)car.position.z=4;
wheels.forEach(w=>w.rotation.x-=velocity*dt*.12);
}
const target=new THREE.Vector3(car.position.x*.65,4.2,car.position.z+9.5);
camera.position.x=THREE.MathUtils.damp(camera.position.x,target.x,2.4,dt);camera.position.y=THREE.MathUtils.damp(camera.position.y,4.5,2.4,dt);camera.position.z=THREE.MathUtils.damp(camera.position.z,target.z,2.4,dt);camera.lookAt(car.position.x,1,car.position.z-7);
const kmh=Math.round(velocity*3.6);speedText.textContent=String(kmh).padStart(3,'0');speedBar.style.width=(kmh/210*100)+'%';
renderer.render(scene,camera);}
requestAnimationFrame(tick);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
