import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, MathUtils, MeshBasicMaterial, SRGBColorSpace } from "three";

type Alan = RefObject<HTMLDivElement | null>;
const renk = (ad: string) => getComputedStyle(document.documentElement).getPropertyValue("--color-" + ad).trim();

// Her üçgenin katlanmış ve açılmış uçları aynı UV koordinatlarını korur.
const kapali = [[270,150,0],[-275,58,25],[-275,58,25],[-130,-30,90],[-100,-159,-70],[-58,-55,80],[119,-164,15],[119,-164,15]];
const acik = [[0,214,0],[-161,214,0],[-161,-214,0],[-72,-214,0],[0,-214,0],[72,-214,0],[161,-214,0],[161,214,0]];
const noktalar = Array.from({length:6}, (_,i)=>[0,i+1,i+2]).flat();

function belge() {
  const sayfa = document.createElement("canvas");
  sayfa.width = 768;
  sayfa.height = 1024;
  const ctx = sayfa.getContext("2d")!;
  ctx.fillStyle = renk("yuzey");
  ctx.fillRect(0,0,768,1024);
  ctx.fillStyle = renk("petrol");
  ctx.beginPath();
  ctx.arc(133,134,75,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle = renk("yuzey");
  ctx.beginPath();
  ctx.arc(133,113,23,0,Math.PI*2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(133,179,42,Math.PI,Math.PI*2);
  ctx.fill();
  ctx.fillStyle = renk("petrol");
  ctx.fillRect(254,100,330,30);
  ctx.fillStyle = renk("petrol-cizgi");
  ctx.fillRect(254,155,213,16);
  for(let i=0;i<3;i++) {
    const y = 285 + i*230;
    ctx.fillStyle = renk("petrol");
    ctx.fillRect(65,y,180,22);
    for(let j=0;j<3;j++){
      ctx.fillStyle = renk("cizgi");
      ctx.fillRect(65,y+60+j*42,620-((i+j)%3)*85,14);
    }
  }
  const harita = new CanvasTexture(sayfa);
  harita.colorSpace = SRGBColorSpace;
  return harita;
}

function Ucus({ alan }: { alan: Alan }) {
  const ucak = useRef<Group>(null);
  const hedef = useRef([0,0]);
  const iz = useRef<Group>(null);
  const zaman = useRef(0);
  const rotalar = useRef<number[]>([]);
  const {geo,harita,koyu,beyaz} = useMemo(()=>{
    const geo = new BufferGeometry();
    geo.setAttribute("position",new BufferAttribute(new Float32Array(noktalar.length*3),3));
    geo.setAttribute("color",new BufferAttribute(new Float32Array(noktalar.length*3),3));
    geo.setAttribute("uv",new BufferAttribute(new Float32Array(noktalar.flatMap(n=>[acik[n][0]/322+.5,acik[n][1]/428+.5])),2));
    const koyu = ["kagit","yuzey","petrol","petrol-cizgi","petrol-acik","yuzey"].map(ad=>new Color(renk(ad)));
    return {geo,harita:belge(),koyu,beyaz:new Color(renk("yuzey"))};
  },[]);
  const kagit = useRef<MeshBasicMaterial>(null);
  useEffect(()=>{
    const kutu = alan.current!;
    const bolumler = Array.from(kutu.closest("main")!.querySelectorAll(":scope > section"));
    const olc = () => {
      rotalar.current = bolumler.map(b => {
        const rect = b.getBoundingClientRect();
        return rect.top + window.scrollY + rect.height/2;
      });
    };
    const boyut = new ResizeObserver(olc);
    bolumler.forEach(b => boyut.observe(b));
    function hareket(e: PointerEvent) {
      hedef.current = [e.clientX/innerWidth-.5,e.clientY/innerHeight-.5];
    }
    window.addEventListener("pointermove",hareket);
    return ()=>{
      window.removeEventListener("pointermove",hareket);
      boyut.disconnect();
      kutu.removeAttribute("data-ready");
      harita.dispose();
    };
  },[alan,harita]);

  useFrame(({size,gl},delta)=>{
    const nesne = ucak.current;
    if(!nesne || !alan.current || !iz.current || !kagit.current || gl.getContext().isContextLost()) return;
    zaman.current += Math.min(delta,.06);
    const t = zaman.current;
    const {width:w,height:h} = size;
    const dar = w<800;
    const s = Math.min(w/(dar?785:1220),h/(dar?1570:770));
    const kaydir = window.scrollY/h;
    const v = MathUtils.smootherstep(kaydir,0,1);
    // Sahne, her bölümün yanındaki boş alana doğru süzülür.
    const merkez = window.scrollY + h/2;
    const yol = rotalar.current;
    const konum = [.224,-.28,.29,-.24,.26,-.27,.29,-.29,.29];
    let yatay = konum[0];
    for(let i=1;i<yol.length;i++){
      yatay = MathUtils.lerp(yatay,konum[i] ?? .25,MathUtils.smootherstep(merkez,yol[i-1],yol[i]));
    }
    const faz = (t+Math.min(kaydir,1)*6)%14;
    const ac = MathUtils.smootherstep(faz,4,6)*(1-MathUtils.smootherstep(faz,9,11));
    const gir = MathUtils.smootherstep(t,0,1.65);
    const x = (dar?.035:yatay)*w + Math.sin(t*.87)*28*s - (1-gir)*w*.36;
    const y = (dar?.206:.035)*h + Math.sin(t*1.42)*19*s + Math.sin(kaydir*2)*h*.07 - (1-gir)*h*.31;
    nesne.position.set(x,y,0);
    nesne.scale.setScalar(s*(.48+.52*gir)*(1+.075*Math.sin(t*.94)-.31*v));
    nesne.rotation.set(.16*Math.cos(t*1.16)+hedef.current[1]*.48, -.24*Math.sin(t*.94)+hedef.current[0]*.58+Math.PI*2*(MathUtils.smootherstep(faz,9,11)+v),.085*Math.sin(t*1.6)+.14*ac-.18*v);
    const pos = geo.getAttribute("position"), col = geo.getAttribute("color");
    for(let i=0;i<noktalar.length;i++){
      const n=noktalar[i], a=kapali[n], b=acik[n];
      const blend=(k:number)=>MathUtils.lerp(a[k],b[k],ac);
      pos.setXYZ(i,blend(0),blend(1),blend(2));
      const c=koyu[Math.floor(i/3)].clone();
      if(i%3===2) c.multiplyScalar(.68+.14*Math.sin(t));
      col.setXYZ(i,MathUtils.lerp(c.r,beyaz.r,ac),MathUtils.lerp(c.g,beyaz.g,ac),MathUtils.lerp(c.b,beyaz.b,ac));
    }
    pos.needsUpdate=col.needsUpdate=true;
    const map = ac>.72 ? harita : null;
    if(kagit.current.map!==map){kagit.current.map=map;kagit.current.needsUpdate=true;}
    iz.current.scale.x = .001+MathUtils.smootherstep(faz,6,7);
    iz.current.visible=ac>.99;
    if (!alan.current.hasAttribute("data-ready")) alan.current.setAttribute("data-ready","true");
    if (alan.current.style.getPropertyValue("--yol")!==String(kaydir)) alan.current.style.setProperty("--yol",String(kaydir));
  });
  return (
    <group ref={ucak}>
      <mesh geometry={geo} frustumCulled={false}>
        <meshBasicMaterial ref={kagit} side={DoubleSide} vertexColors />
      </mesh>
      <group ref={iz} position={[-136,-47,2]}>
        <mesh position={[92,0,0]}>
          <planeGeometry args={[184,20]} />
          <meshBasicMaterial color={renk("fosfor")} />
        </mesh>
        <mesh position={[92,0,1]}>
          <planeGeometry args={[178,6]} />
          <meshBasicMaterial color={renk("petrol")} />
        </mesh>
      </group>
    </group>
  );
}

export default function Sahne({ alan, oynat }: { alan: Alan; oynat: boolean }) {
  return (
    <Canvas flat orthographic camera={{ position: [0, 0, 700] }} dpr={[1, 1.75]}
      frameloop={oynat ? "always" : "never"} gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => alan.current?.removeAttribute("data-ready"));
      }}>
      <Ucus alan={alan} />
    </Canvas>
  );
}
