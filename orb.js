(() => {
  const canvas=document.getElementById('baymaxCanvas');
  if(!canvas||!window.THREE)return;
  try{
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.set(0,.15,9.2);
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.setClearColor(0x000000,0);
    if('outputColorSpace'in renderer)renderer.outputColorSpace=THREE.SRGBColorSpace;
    const character=new THREE.Group();scene.add(character);
    scene.add(new THREE.HemisphereLight(0xffffff,0xcbd9d4,2.1));
    const key=new THREE.DirectionalLight(0xffffff,2.5);key.position.set(-4,6,8);scene.add(key);
    const fill=new THREE.PointLight(0xd5eee6,1.4,22);fill.position.set(4,1,5);scene.add(fill);
    const rim=new THREE.PointLight(0xc0dcd5,1.8,20);rim.position.set(-3,0,-4);scene.add(rim);
    const soft=new THREE.MeshPhysicalMaterial({color:0xfafcfb,roughness:.34,metalness:0,clearcoat:.35,clearcoatRoughness:.35});
    const dark=new THREE.MeshStandardMaterial({color:0x202827,roughness:.48});
    function puff(x,y,z,sx,sy,sz,material=soft){const m=new THREE.Mesh(new THREE.SphereGeometry(1,48,36),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);character.add(m);return m;}
    // Rounded inflatable silhouette: head, torso, arms and feet.
    const torso=puff(0,-.18,0,.91,1.22,.64);
    const chest=puff(0,-.03,.12,.83,.94,.58);
    const head=puff(0,1.38,0,.88,.66,.68);
    puff(0,.88,0,.36,.25,.35);
    const armL=puff(-1.03,.12,0,.34,.92,.37);armL.rotation.z=-.12;
    const armR=puff(1.03,.12,0,.34,.92,.37);armR.rotation.z=.12;
    puff(-1.08,-.78,.02,.28,.25,.31);puff(1.08,-.78,.02,.28,.25,.31);
    puff(-.47,-1.47,.05,.38,.56,.42);puff(.47,-1.47,.05,.38,.56,.42);
    puff(-.49,-1.88,.18,.42,.2,.48);puff(.49,-1.88,.18,.42,.2,.48);
    // Signature simple face.
    puff(-.29,1.42,.635,.055,.055,.035,dark);
    puff(.29,1.42,.635,.055,.055,.035,dark);
    const bridge=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.58,12),dark);bridge.rotation.z=Math.PI/2;bridge.position.set(0,1.42,.64);character.add(bridge);
    // Soft floor shadow.
    const shadow=new THREE.Mesh(new THREE.CircleGeometry(1.45,64),new THREE.MeshBasicMaterial({color:0xb8c9c3,transparent:true,opacity:.2}));
    shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.2,.42,1);shadow.position.set(0,-2.12,0);scene.add(shadow);
    function resize(){const w=canvas.clientWidth||500,h=canvas.clientHeight||500;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
    if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);resize();
    let pointerX=0,pointerY=0,state='idle';
    window.addEventListener('pointermove',e=>{pointerX=(e.clientX/window.innerWidth-.5)*.16;pointerY=(e.clientY/window.innerHeight-.5)*.08;},{passive:true});
    window.addEventListener('baymax-state',e=>{state=e.detail||'idle';});
    const clock=new THREE.Clock();
    function animate(){
      requestAnimationFrame(animate);const t=clock.getElapsedTime();
      const targetY=pointerX+Math.sin(t*.38)*.018;
      character.rotation.y+=(targetY-character.rotation.y)*.025;
      character.rotation.x+=(pointerY-character.rotation.x)*.025;
      const breathe=1+Math.sin(t*1.35)*.008;
      torso.scale.y=1.22*breathe;chest.scale.y=.94*breathe;
      character.position.y=-.02+Math.sin(t*.85)*.035;
      if(state==='listening'){character.rotation.y+=Math.sin(t*5)*.0015;character.position.y+=Math.sin(t*5)*.025;}
      if(state==='thinking'){character.rotation.y+=Math.sin(t*2.2)*.003;}
      if(state==='speaking'){character.position.y+=Math.sin(t*8)*.012;}
      renderer.render(scene,camera);
    }
    animate();
  }catch(error){canvas.style.display='none';console.error('BAYMAX 3D error',error);}
})();