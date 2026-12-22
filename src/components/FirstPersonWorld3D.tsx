import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type MoveKey = "forward" | "back" | "left" | "right";
export function FirstPersonWorld3D({ playerName = "Explorador" }: { playerName?: string }) {
 const host=useRef<HTMLDivElement>(null);
 const keys=useRef<Record<MoveKey,boolean>>({forward:false,back:false,left:false,right:false});
 const [wood,setWood]=useState(0),[stone,setStone]=useState(0),[plants,setPlants]=useState(0),[message,setMessage]=useState("Explore a ilha. Arraste a tela para olhar ao redor.");
 const [tool,setTool]=useState<"Lança"|"Machado">("Lança");
 const [health]=useState(100),[hunger]=useState(100),[thirst]=useState(100);
 const attack=useRef<(()=>void)|null>(null);
 useEffect(()=>{
  const root=host.current;if(!root)return;
  const scene=new THREE.Scene();scene.background=new THREE.Color("#8ec9e8");scene.fog=new THREE.Fog("#a9d5df",65,155);
  const camera=new THREE.PerspectiveCamera(72,root.clientWidth/Math.max(1,root.clientHeight),.08,190);camera.position.set(0,1.68,8);
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance",alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(root.clientWidth,root.clientHeight);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;root.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight("#e6f7ff","#596448",1.45));
  const sun=new THREE.DirectionalLight("#fff1d4",2.5);sun.position.set(-28,42,20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-45;sun.shadow.camera.right=45;sun.shadow.camera.top=45;sun.shadow.camera.bottom=-45;sun.shadow.bias=-.00025;scene.add(sun);
  let seed=173;const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
  const mat=(color:string,roughness=1,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const sand=mat("#d9c18a"),grassMat=mat("#527b3e"),darkGrass=mat("#315e35"),trunkMat=mat("#765035"),leafMats=["#174b2e","#24633a","#347744","#47864a"].map(c=>mat(c)),rockMats=["#777c77","#656d68","#898b7e"].map(c=>mat(c)),foamMat=new THREE.MeshBasicMaterial({color:"#e7fff5",transparent:true,opacity:.52}),waterMat=new THREE.MeshPhysicalMaterial({color:"#26b8c0",roughness:.19,metalness:.08,transparent:true,opacity:.91,clearcoat:1,clearcoatRoughness:.12});
  const addGround=(w:number,d:number,x:number,z:number,m:THREE.Material)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,-.08,z);o.receiveShadow=true;scene.add(o);return o};
  addGround(150,190,0,0,grassMat);
  // Broad pale beach curves along the right side of the island.
  const beach=addGround(42,175,39,-12,sand);beach.rotation.z=.09;
  const sea=addGround(75,190,86,-12,waterMat);sea.position.y=-.13;sea.rotation.z=.09;
  for(let i=0;i<26;i++){const line=new THREE.Mesh(new THREE.PlaneGeometry(1.1+rand()*2,.22+rand()*.2),foamMat);line.rotation.x=-Math.PI/2;line.rotation.z=.09;line.position.set(59+rand()*4,-.02,-95+i*6.8);scene.add(line)}
  // Cloud layers.
  const cloudMat=new THREE.MeshStandardMaterial({color:"#ffffff",roughness:1});for(let i=0;i<13;i++){const cloud=new THREE.Group();for(let j=0;j<5;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(1,9,7),cloudMat);puff.position.set((j-2)*1.15,rand()*.45,rand()*.6);puff.scale.set(1.5,.55+rand()*.35, .8);cloud.add(puff)}cloud.position.set((rand()-.5)*110,19+rand()*10,-35-rand()*95);scene.add(cloud)}
  // Palms and broad-canopy tropical trees.
  const treeGeo=new THREE.CylinderGeometry(.19,.34,4.4,8),leafGeo=new THREE.IcosahedronGeometry(1,2);
  for(let i=0;i<155;i++){let x=(rand()-.5)*112,z=-8-rand()*132;if(x>23&&x<58)continue;if(Math.abs(x)<4&&z>-38)continue;const s=.72+rand()*.9;const trunk=new THREE.Mesh(treeGeo,trunkMat);trunk.position.set(x,2.15*s,z);trunk.scale.setScalar(s);trunk.castShadow=true;scene.add(trunk);for(let j=0;j<4;j++){const crown=new THREE.Mesh(leafGeo,leafMats[Math.floor(rand()*leafMats.length)]);crown.position.set(x+(rand()-.5)*2.2*s,(4.15+rand()*1.15)*s,z+(rand()-.5)*1.9*s);crown.scale.set((1.1+rand()*.8)*s,(.75+rand()*.45)*s,(1+rand()*.6)*s);crown.castShadow=true;scene.add(crown)}}
  const palmMat=mat("#2f7541");for(let i=0;i<24;i++){const x=26+rand()*31,z=-8-rand()*120;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,5.2,7),trunkMat);trunk.position.set(x,2.6,z);trunk.rotation.z=(rand()-.5)*.18;trunk.castShadow=true;scene.add(trunk);for(let j=0;j<9;j++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.2,3.2,5),palmMat);leaf.position.set(x+Math.cos(j*Math.PI*2/9)*1.15,5.15,z+Math.sin(j*Math.PI*2/9)*1.15);leaf.rotation.z=Math.PI/2+Math.cos(j*Math.PI*2/9)*.6;leaf.rotation.x=Math.sin(j*Math.PI*2/9)*.5;leaf.castShadow=true;scene.add(leaf)}}
  // Instanced ground cover keeps the mobile scene light.
  const grassGeo=new THREE.ConeGeometry(.055,.58,4),grassBlade=mat("#71964c");const grass=new THREE.InstancedMesh(grassGeo,grassBlade,2600);const dummy=new THREE.Object3D();for(let i=0;i<2600;i++){const x=(rand()-.5)*112,z=-rand()*140;if(x>24&&x<58)continue;dummy.position.set(x,.22,z);dummy.rotation.set(0,rand()*Math.PI,0);dummy.scale.setScalar(.5+rand()*1.2);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix)}grass.instanceMatrix.needsUpdate=true;scene.add(grass);
  // Bushes and varied boulders.
  for(let i=0;i<230;i++){const x=(rand()-.5)*100,z=-5-rand()*125;if(x>25&&x<56)continue;const bush=new THREE.Mesh(new THREE.IcosahedronGeometry(.75+rand()*.6,2),leafMats[Math.floor(rand()*leafMats.length)]);bush.position.set(x,.55,z);bush.scale.set(1.5,.85,1.2);bush.castShadow=true;scene.add(bush)}
  for(let i=0;i<72;i++){const x=(rand()-.5)*105,z=-12-rand()*125;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1,1),rockMats[Math.floor(rand()*rockMats.length)]);rock.position.set(x,.45,z);rock.scale.set(.6+rand()*2,.35+rand()*1.3,.65+rand()*1.7);rock.rotation.set(rand(),rand(),rand());rock.castShadow=true;rock.receiveShadow=true;scene.add(rock)}
  // A few simple wildlife groups wander in the clearing.
  const animals:THREE.Group[]=[];for(let i=0;i<5;i++){const animal=new THREE.Group();const coat=mat(i%2?"#9b7650":"#c0ad8a");const body=new THREE.Mesh(new THREE.SphereGeometry(.48,12,9),coat);body.scale.set(1.35,.8,.72);body.position.y=.8;body.castShadow=true;animal.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.29,10,8),coat);head.position.set(0,1.12,-.55);animal.add(head);for(const sx of [-.32,.32])for(const sz of [-.22,.22]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.62,7),coat);leg.position.set(sx,.36,sz);animal.add(leg)}animal.position.set(-12+rand()*28,.05,-22-rand()*55);scene.add(animal);animals.push(animal)}
  // First-person forearm, hand and wooden spear are attached to the camera.
  const viewModel=new THREE.Group();camera.add(viewModel);scene.add(camera);
  const skin=mat("#b77d55"),sleeve=mat("#344b32"),wood=mat("#79502c"),stone=mat("#a8aaa0");
  const arm=new THREE.Mesh(new THREE.CylinderGeometry(.105,.15,.72,10),skin);arm.rotation.z=-.58;arm.position.set(.48,-.48,-.9);viewModel.add(arm);
  const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.13,.14,.2,10),sleeve);cuff.rotation.z=-.58;cuff.position.set(.32,-.34,-.83);viewModel.add(cuff);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.16,12,9),skin);hand.position.set(.65,-.56,-1.05);viewModel.add(hand);
  const spear=new THREE.Group();const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.035,.055,1.65,8),wood);shaft.rotation.x=-.18;shaft.rotation.z=-.25;shaft.position.set(.79,-.32,-1.42);spear.add(shaft);const tip=new THREE.Mesh(new THREE.ConeGeometry(.09,.32,7),stone);tip.rotation.x=-Math.PI/2-.18;tip.position.set(.93,.18,-2.12);spear.add(tip);viewModel.add(spear);
  const axe=new THREE.Group();const handle=new THREE.Mesh(new THREE.CylinderGeometry(.04,.055,1.25,8),wood);handle.rotation.z=-.22;handle.position.set(.75,-.38,-1.42);axe.add(handle);const blade=new THREE.Mesh(new THREE.BoxGeometry(.42,.27,.1),stone);blade.position.set(.92,.15,-1.9);blade.rotation.z=-.25;axe.add(blade);viewModel.add(axe);axe.visible=false;
  const clock=new THREE.Clock();let raf=0,yaw=0,pitch=0,drag=false,lastX=0,lastY=0,attackTime=0,walkPhase=0;
  attack.current=()=>{attackTime=.32;setMessage("Você golpeou com a ferramenta.")};
  const down=(e:PointerEvent)=>{drag=true;lastX=e.clientX;lastY=e.clientY;try{renderer.domElement.setPointerCapture(e.pointerId)}catch{}};
  const move=(e:PointerEvent)=>{if(!drag)return;yaw-=(e.clientX-lastX)*.004;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-lastY)*.003,-1.1,1.1);lastX=e.clientX;lastY=e.clientY};
  const up=()=>{drag=false};renderer.domElement.addEventListener("pointerdown",down);renderer.domElement.addEventListener("pointermove",move);renderer.domElement.addEventListener("pointerup",up);renderer.domElement.addEventListener("pointercancel",up);
  const keyDown=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(k==="w"||k==="arrowup")keys.current.forward=true;if(k==="s"||k==="arrowdown")keys.current.back=true;if(k==="a"||k==="arrowleft")keys.current.left=true;if(k==="d"||k==="arrowright")keys.current.right=true;if(k===" "){attack.current?.()}};
  const keyUp=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(k==="w"||k==="arrowup")keys.current.forward=false;if(k==="s"||k==="arrowdown")keys.current.back=false;if(k==="a"||k==="arrowleft")keys.current.left=false;if(k==="d"||k==="arrowright")keys.current.right=false};
  window.addEventListener("keydown",keyDown);window.addEventListener("keyup",keyUp);
  const animate=()=>{raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);const f=Number(keys.current.forward)-Number(keys.current.back),s=Number(keys.current.right)-Number(keys.current.left);const moving=!!(f||s);const dir=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),strafe=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));camera.position.addScaledVector(dir,f*5.1*dt);camera.position.addScaledVector(strafe,s*5.1*dt);camera.position.x=THREE.MathUtils.clamp(camera.position.x,-48,53);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-137,8);camera.rotation.order="YXZ";camera.rotation.y=yaw;camera.rotation.x=pitch;walkPhase+=dt*(moving?11:2);viewModel.position.y=Math.sin(walkPhase)*.025*(moving?1:0);viewModel.rotation.x=Math.sin(walkPhase)*.018*(moving?1:0);if(attackTime>0)attackTime=Math.max(0,attackTime-dt);viewModel.position.z=attackTime>0?Math.sin((.32-attackTime)/.32*Math.PI)*-.38:0;spear.visible=tool==="Lança";axe.visible=tool==="Machado";animals.forEach((a,i)=>{a.position.x+=Math.sin(clock.elapsedTime*.35+i)*dt*.35;a.rotation.y=Math.sin(clock.elapsedTime*.3+i)*.12});sea.position.y=-.13+Math.sin(clock.elapsedTime*1.2)*.018;renderer.render(scene,camera)};
  animate();const resize=()=>{camera.aspect=root.clientWidth/Math.max(1,root.clientHeight);camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight)};window.addEventListener("resize",resize);
  return()=>{cancelAnimationFrame(raf);attack.current=null;window.removeEventListener("resize",resize);window.removeEventListener("keydown",keyDown);window.removeEventListener("keyup",keyUp);renderer.domElement.removeEventListener("pointerdown",down);renderer.domElement.removeEventListener("pointermove",move);renderer.domElement.removeEventListener("pointerup",up);renderer.domElement.removeEventListener("pointercancel",up);scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.InstancedMesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(x=>x.dispose());else m.dispose()}});renderer.dispose();renderer.domElement.remove()};
 },[tool]);
 const hold=(key:MoveKey,on:boolean)=>(e:React.PointerEvent<HTMLButtonElement>)=>{e.preventDefault();keys.current[key]=on};
 return <main className="survival-game survival-3d"><div ref={host} className="world-3d-canvas"/>
 <header className="survival-top"><div className="survival-logo"><span>EV</span><div><b>EVOLUÇÃO 3D</b><small>TEMPORADA 01 · ILHA SELVAGEM</small></div></div><div className="survival-time"><span className="sun-dot"/>09:20<i/>DIA ENSOLARADO</div><div className="survival-user">{playerName}</div></header>
 <section className="survival-status">{[["VIDA",health,"#a8d66c"],["FOME",hunger,"#d9b96d"],["SEDE",thirst,"#71b9d1"]].map(([label,value,color])=><div className="survival-stat" key={String(label)}><span>{label}</span><div><i style={{width:String(value)+"%",background:String(color)}}/></div><b>{value}%</b></div>)}</section>
 <div className="survival-objective"><small>OBJETIVO</small><b>Explore a ilha e reúna recursos</b><span>Arraste o dedo para olhar ao redor.</span></div>
 <div className="survival-actions"><button onClick={()=>setWood(v=>v+1)}>＋ MADEIRA <b>{wood}</b></button><button onClick={()=>setStone(v=>v+1)}>＋ PEDRA <b>{stone}</b></button><button onClick={()=>setPlants(v=>v+1)}>＋ PLANTAS <b>{plants}</b></button></div>
 <div className="survival-message">{message}</div>
 <div className="mobile-controls mobile-3d-controls"><div className="move-pad"><button onPointerDown={hold("forward",true)} onPointerUp={hold("forward",false)} onPointerCancel={hold("forward",false)} onPointerLeave={hold("forward",false)}>▲</button><div><button onPointerDown={hold("left",true)} onPointerUp={hold("left",false)} onPointerCancel={hold("left",false)} onPointerLeave={hold("left",false)}>◀</button><button onPointerDown={hold("back",true)} onPointerUp={hold("back",false)} onPointerCancel={hold("back",false)} onPointerLeave={hold("back",false)}>▼</button><button onPointerDown={hold("right",true)} onPointerUp={hold("right",false)} onPointerCancel={hold("right",false)} onPointerLeave={hold("right",false)}>▶</button></div></div><div className="look-pad"><button onClick={()=>{setTool("Lança");setMessage("Lança equipada.")}}>LANÇA</button><button onClick={()=>{setTool("Machado");setMessage("Machado equipado.")}}>MACHADO</button><button className="sprint-control" onClick={()=>attack.current?.()}>ATACAR</button></div></div>
 <div className="survival-hotbar"><span className="hotbar-slot active">1 <b>🪵</b></span><span className="hotbar-slot">2 <b>🪨</b></span><span className="hotbar-slot">3 <b>🌿</b></span><span className="hotbar-slot">4 <b>🪓</b></span><span className="hotbar-slot">5 <b>💧</b></span></div>
 <footer className="survival-footer"><span><i/> MUNDO 3D · PRÉVIA</span><span>WEBGL · ILHA TROPICAL</span></footer></main>;
}