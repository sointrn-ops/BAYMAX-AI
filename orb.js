(() => {
  const canvas=document.getElementById('baymaxCanvas');
  if(!canvas||!window.THREE)return;
  try{
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,0,8);
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor(0x000000,0);
    if('outputColorSpace'in renderer)renderer.outputColorSpace=THREE.SRGBColorSpace;
    const group=new THREE.Group();scene.add(group);
    scene.add(new THREE.AmbientLight(0xb9e8f4,1.25));
    const key=new THREE.PointLight(0xffffff,3.2,30);key.position.set(-3,4,6);scene.add(key);
    const rim=new THREE.PointLight(0x48bfd5,2.4,25);rim.position.set(3,-2,-3);scene.add(rim);
    const white=new THREE.MeshPhysicalMaterial({color:0xf3f8fa,roughness:.27,metalness:.02,clearcoat:.65,clearcoatRoughness:.2});
    const body=new THREE.Mesh(new THREE.SphereGeometry(1.08,64,48),white);body.scale.set(.86,1.12,.68);body.position.y=-.55;group.add(body);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.83,64,48),white);head.scale.set(1.08,.82,.78);head.position.y=.78;group.add(head);
    const dark=new THREE.MeshStandardMaterial({color:0x101820,roughness:.3});
    const eyeGeo=new THREE.SphereGeometry(.052,20,16);
    const eyeL=new THREE.Mesh(eyeGeo,dark);eyeL.position.set(-.31,.82,.62);group.add(eyeL);
    const eyeR=eyeL.clone();eyeR.position.x=.31;group.add(eyeR);
    const wire=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.63,10),dark);wire.rotation.z=Math.PI/2;wire.position.set(0,.82,.625);group.add(wire);
    const ringMat=new THREE.MeshBasicMaterial({color:0x70d7e8,transparent:true,opacity:.23,side:THREE.DoubleSide});
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.65,.008,8,120),ringMat);ring.rotation.x=1.18;ring.position.y=-.45;group.add(ring);
    const ring2=new THREE.Mesh(new THREE.TorusGeometry(1.83,.006,8,120),ringMat.clone());ring2.material.opacity=.12;ring2.rotation.x=1.4;ring2.rotation.y=.35;ring2.position.y=-.45;group.add(ring2);
    const stars=new THREE.Group();scene.add(stars);
    for(let i=0;i<80;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.012+Math.random()*.018,8,8),new THREE.MeshBasicMaterial({color:0x9bdce8,transparent:true,opacity:.25+Math.random()*.5}));dot.position.set((Math.random()-.5)*7,(Math.random()-.5)*5,(Math.random()-.5)*2-1);stars.add(dot);}
    function resize(){const w=canvas.clientWidth||360,h=canvas.clientHeight||300;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
    new ResizeObserver(resize).observe(canvas);resize();
    let pointerX=0,pointerY=0;window.addEventListener('pointermove',e=>{pointerX=(e.clientX/innerWidth-.5)*.24;pointerY=(e.clientY/innerHeight-.5)*.12;},{passive:true});
    const clock=new THREE.Clock();
    function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();group.rotation.y+=(pointerX+Math.sin(t*.45)*.035-group.rotation.y)*.025;group.rotation.x+=(pointerY+Math.sin(t*.6)*.018-group.rotation.x)*.025;group.position.y=Math.sin(t*.8)*.07;ring.rotation.z=t*.08;ring2.rotation.z=-t*.055;stars.rotation.y=t*.012;renderer.render(scene,camera);}
    animate();
  }catch(e){canvas.style.display='none';}
})();