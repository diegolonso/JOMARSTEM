// Visor STL reutilizable: cada contenedor data-stl-viewer contiene un selector y un lienzo.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
import {STLLoader} from 'https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/loaders/STLLoader.js';
import {OrbitControls} from 'https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/controls/OrbitControls.js';
for(const root of document.querySelectorAll('[data-stl-viewer]')){
 const select=root.querySelector('select'), host=root.querySelector('[data-canvas]'), status=root.querySelector('[data-status]'), reset=root.querySelector('[data-reset]');
 try{
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x112737);
 const camera=new THREE.PerspectiveCamera(40,1,.01,10000);
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));host.append(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;
 scene.add(new THREE.HemisphereLight(0xffffff,0x607080,2.4));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(3,5,4);scene.add(light);
 const material=new THREE.MeshStandardMaterial({color:0x5ee5cb,roughness:.65,metalness:.05});let mesh,serial=0,radius=1;
 function fit(){camera.position.set(radius*1.7,radius*1.5,radius*2.4);camera.near=radius/100;camera.far=radius*100;camera.updateProjectionMatrix();controls.target.set(0,0,0);controls.minDistance=radius*.35;controls.maxDistance=radius*12;controls.update()}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(w&&h){renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}}
 new ResizeObserver(resize).observe(host);resize();
 renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera)});
 async function load(){const token=++serial;status.textContent='Cargando modelo…';try{const geometry=await new STLLoader().loadAsync(select.value);if(token!==serial){geometry.dispose();return}geometry.computeBoundingBox();const size=geometry.boundingBox.getSize(new THREE.Vector3());geometry.center();geometry.computeVertexNormals();geometry.computeBoundingSphere();if(mesh){scene.remove(mesh);mesh.geometry.dispose()}mesh=new THREE.Mesh(geometry,material);mesh.rotation.x=-Math.PI/2;scene.add(mesh);radius=Math.max(geometry.boundingSphere.radius,.01);fit();status.textContent='Dimensiones del modelo (si está en mm): '+[size.x,size.y,size.z].map(v=>v.toFixed(1)).join(' × ')+' mm';}catch(err){if(token===serial)status.textContent='No se pudo cargar el modelo. Puedes descargar el STL desde los enlaces.'}}
 select.addEventListener('change',load);reset.addEventListener('click',fit);load();
 }catch(err){status.textContent='El visor requiere WebGL. Los archivos STL siguen disponibles para descarga.'}
}