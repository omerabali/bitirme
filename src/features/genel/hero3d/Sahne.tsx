import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Group, MathUtils } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Alan = RefObject<HTMLDivElement | null>;

function Pano({ alan }: { alan: Alan }) {
  const pano = useRef<Group>(null);
  const hedef = useRef({ x: 0, y: 0 });
  const renk = useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    return (ad: string) => css.getPropertyValue("--color-" + ad).trim();
  }, []);

  useEffect(() => {
    const kutu = alan.current!;
    function hareket(e: PointerEvent) {
      const rect = kutu.getBoundingClientRect();
      hedef.current.x = (e.clientX - rect.left) / rect.width - 0.5;
      hedef.current.y = (e.clientY - rect.top) / rect.height - 0.5;
    }
    function sifirla() {
      hedef.current.x = hedef.current.y = 0;
    }
    kutu.addEventListener("pointermove", hareket);
    kutu.addEventListener("pointerleave", sifirla);
    return () => {
      kutu.removeEventListener("pointermove", hareket);
      kutu.removeEventListener("pointerleave", sifirla);
      kutu.removeAttribute("data-ready");
    };
  }, [alan]);

  useFrame(({ clock, size, gl }, delta) => {
    const kutu = alan.current;
    const grup = pano.current;
    if (!kutu || !grup || gl.getContext().isContextLost()) return;
    const t = clock.elapsedTime;
    grup.scale.setScalar(size.width / 520);
    const r = grup.rotation;
    r.x = MathUtils.damp(r.x, 0.12 + hedef.current.y * 0.24, 6, delta);
    r.y = MathUtils.damp(r.y, -0.17 + hedef.current.x * 0.32, 6, delta);
    r.z = 0.105 + Math.sin(t * 0.85) * 0.013;
    const yukseklik = Math.sin(t * 1.4) * 4;
    grup.position.set(-44 * grup.scale.x, yukseklik * grup.scale.x, 0);
    // Ortografik kamera ve HTML katmanı aynı merkez etrafında döner.
    kutu.style.setProperty("--donus", `translateY(${-yukseklik / 5.2}cqw) rotateX(${-r.x}rad) rotateY(${-r.y}rad) rotateZ(${-r.z}rad)`);
    if (!kutu.hasAttribute("data-ready")) kutu.setAttribute("data-ready", "true");
  });

  return (
    <>
      <ambientLight intensity={1.75} />
      <directionalLight position={[-4, 8, 9]} intensity={1.95} />
      <group ref={pano} rotation={[0.12, -0.17, 0.105]}>
        <Katman boyut={[276, 358, 14, 12]} z={-12} renk={renk("petrol")} />
        <Katman boyut={[252, 325, 5, 4]} z={-2} renk={renk("yuzey")} />
        <Katman boyut={[102, 34, 12, 7]} y={160} z={7} renk={renk("soluk")} />
        <Katman boyut={[94, 24, 9, 5]} y={160} z={15} renk={renk("cizgi")} />
        <Katman boyut={[60, 5, 4, 2]} y={160} z={20} renk={renk("soluk")} />
      </group>
    </>
  );
}

function Katman({ boyut, y = 0, z, renk }: {
  boyut: [number, number, number, number]; y?: number; z: number; renk: string;
}) {
  const [w, h, d, radius] = boyut;
  const geo = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, radius), [w, h, d, radius]);
  return (
    <mesh geometry={geo} position={[0, y, z]}>
      <meshStandardMaterial color={renk} roughness={0.62} />
    </mesh>
  );
}

export default function Sahne({ alan, oynat }: { alan: Alan; oynat: boolean }) {
  return (
    <Canvas flat orthographic camera={{ position: [0, 0, 500] }} dpr={[1, 1.75]}
      frameloop={oynat ? "always" : "never"} gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => alan.current?.removeAttribute("data-ready"));
      }}>
      <Pano alan={alan} />
    </Canvas>
  );
}
