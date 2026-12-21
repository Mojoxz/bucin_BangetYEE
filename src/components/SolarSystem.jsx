import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { PLANET_CONFIG } from '../data/memories';
import StarField from './StarField';
import Planet from './Planet';
import WebGLErrorBoundary, { SpaceFallback, isWebGLAvailable } from './WebGLErrorBoundary';

const nebulaVertexShader = `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const nebulaFragmentShader = `
  uniform float uTime;
  varying vec3 vWorldDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.02 + vec3(0.17, -0.11, 0.08);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float band = exp(-abs(dir.y * 2.1 + sin(dir.x * 2.0) * 0.28) * 2.0);
    float cloud = fbm(dir * 2.8 + vec3(uTime * 0.012, 0.0, -uTime * 0.008));
    float mistWave = 0.5 + 0.5 * sin(dir.x * 6.0 - dir.z * 4.5 + cloud * 4.2 - uTime * 0.08);

    vec3 deepPlum = vec3(0.09, 0.035, 0.08);
    vec3 velvetRose = vec3(0.24, 0.075, 0.175);
    vec3 dustyPink = vec3(0.49, 0.175, 0.34);
    vec3 sakuraMist = vec3(0.74, 0.36, 0.55);

    vec3 col = mix(deepPlum, velvetRose, smoothstep(0.18, 0.72, cloud * 0.7 + band * 0.45));
    col = mix(col, dustyPink, smoothstep(0.42, 0.88, cloud * band * 1.35));
    col = mix(col, sakuraMist, smoothstep(0.58, 0.94, mistWave * cloud * band * 1.38) * 0.42);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const sunVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  void main() {
    vPosition = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const sunFragmentShader = `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.05 + vec3(0.12);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float n = fbm(vPosition * 1.45 + vec3(uTime * 0.14, -uTime * 0.09, uTime * 0.07));
    float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), 2.2);

    vec3 deepRose = vec3(0.88, 0.39, 0.56);
    vec3 roseGold = vec3(1.0, 0.77, 0.80);
    vec3 pearlCore = vec3(1.16, 1.05, 1.07);

    vec3 color = mix(deepRose, roseGold, smoothstep(0.24, 0.72, n));
    color = mix(color, pearlCore, smoothstep(0.65, 0.95, n) * 0.55);
    color += vec3(0.98, 0.64, 0.78) * fresnel * 0.65;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const coronaVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const coronaFragmentShader = `
  varying vec2 vUv;

  void main() {
    float d = length(vUv - vec2(0.5)) * 2.0;
    float edgeFade = pow(clamp(1.0 - d, 0.0, 1.0), 2.6);
    float inner = exp(-d * 3.8) * 0.74;
    float outer = exp(-d * 2.1) * 0.18;
    float alpha = clamp((inner + outer) * edgeFade, 0.0, 1.0);
    vec3 col = mix(vec3(0.96, 0.54, 0.74), vec3(1.0, 0.84, 0.88), clamp(1.0 - d * 1.1, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`;

function PinkNebulaDome({ motionPaused }) {
  const timeRef = useRef(0);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: nebulaVertexShader,
      fragmentShader: nebulaFragmentShader,
      uniforms: { uTime: { value: 0 } },
      side: THREE.BackSide,
      depthWrite: false,
    });
  }, []);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, delta) => {
    if (motionPaused) return;
    timeRef.current += Math.min(delta, 0.05);
    material.uniforms.uTime.value = timeRef.current;
  });

  return (
    <mesh material={material} scale={155}>
      <sphereGeometry args={[1, 32, 32]} />
    </mesh>
  );
}

function Sun({ motionPaused }) {
  const coronaRef = useRef(null);
  const timeRef = useRef(0);

  const { sunMat, coronaMat } = useMemo(() => {
    return {
      sunMat: new THREE.ShaderMaterial({
        vertexShader: sunVertexShader,
        fragmentShader: sunFragmentShader,
        uniforms: { uTime: { value: 0 } },
        toneMapped: false,
      }),
      coronaMat: new THREE.ShaderMaterial({
        vertexShader: coronaVertexShader,
        fragmentShader: coronaFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      sunMat.dispose();
      coronaMat.dispose();
    };
  }, [sunMat, coronaMat]);

  useFrame(({ camera }, delta) => {
    if (!motionPaused) {
      timeRef.current += Math.min(delta, 0.05);
      sunMat.uniforms.uTime.value = timeRef.current;
    }
    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion);
    }
  });

  return (
    <group>
      <mesh material={sunMat}>
        <sphereGeometry args={[1.65, 40, 40]} />
      </mesh>
      <mesh ref={coronaRef} material={coronaMat} scale={7.8}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <pointLight
        position={[0, 0, 0]}
        intensity={50}
        distance={78}
        decay={1.4}
        color="#FFE0EA"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-bias={-0.0005}
      />
    </group>
  );
}

function DustBelt({ motionPaused }) {
  const ref = useRef(null);

  const geometry = useMemo(() => {
    const count = 900;
    const positions = new Float32Array(count * 3);
    let s = 8813;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const r = 10.4 + rand() * 1.45;
      const a = rand() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = (rand() - 0.5) * 0.45;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (motionPaused || !ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.018;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        color="#F9C6DA"
        size={0.065}
        transparent
        opacity={0.56}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function CameraChoreography({ scrollProgressRef, pointerRef, motionPaused }) {
  const { camera, size } = useThree();
  const smoothedScroll = useRef(0);
  const smoothedLook = useRef(new THREE.Vector3(0, -1.0, 0));

  const portraitPullback = size.width < 640 ? 6.5 : 0;

  const { posCurve, lookCurve } = useMemo(() => {
    const pos = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 5.2, 20.5 + portraitPullback),
      new THREE.Vector3(9.6, 3.8, 14.5 + portraitPullback),
      new THREE.Vector3(14.8, 4.6, -4.2),
      new THREE.Vector3(-8.5, 6.2, -16.8),
      new THREE.Vector3(-15.5, 8.2, 11.4),
      new THREE.Vector3(2.4, 8.8, 31.5 + portraitPullback),
    ]);

    const look = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.0, 0),
      new THREE.Vector3(5.6, -0.4, 2.2),
      new THREE.Vector3(6.8, -0.4, -3.5),
      new THREE.Vector3(-3.2, 0.2, -5.0),
      new THREE.Vector3(0.0, -0.6, 0.0),
      new THREE.Vector3(0.0, 0.2, 0.0),
    ]);

    return { posCurve: pos, lookCurve: look };
  }, [portraitPullback]);

  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const clamped = Math.min(delta, 0.05);
    const rawScroll = THREE.MathUtils.clamp(scrollProgressRef?.current ?? 0, 0, 1);
    const damp = motionPaused ? 1 : 1 - Math.exp(-clamped * 5.4);
    smoothedScroll.current = THREE.MathUtils.lerp(smoothedScroll.current, rawScroll, damp);

    posCurve.getPointAt(smoothedScroll.current, targetPos);
    lookCurve.getPointAt(smoothedScroll.current, targetLook);

    const px = motionPaused ? 0 : (pointerRef?.current?.x ?? 0);
    const py = motionPaused ? 0 : (pointerRef?.current?.y ?? 0);

    targetPos.x += px * 1.45;
    targetPos.y += py * 0.85;

    camera.position.lerp(targetPos, motionPaused ? 0.3 : 1 - Math.exp(-clamped * 6.0));
    smoothedLook.current.lerp(targetLook, motionPaused ? 0.3 : 1 - Math.exp(-clamped * 6.0));
    camera.lookAt(smoothedLook.current);
  });

  return null;
}

export default function SolarSystem({ scrollProgressRef, motionPaused, onReady }) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const webglSupported = useMemo(() => isWebGLAvailable(), []);
  const isCompactViewport = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    []
  );

  useEffect(() => {
    if (!webglSupported) {
      onReady?.();
      return undefined;
    }

    const onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [webglSupported, onReady]);

  if (!webglSupported) {
    return <SpaceFallback scrollProgressRef={scrollProgressRef} />;
  }

  return (
    <WebGLErrorBoundary scrollProgressRef={scrollProgressRef}>
      <div className="fixed inset-0 z-0 bg-[#170914]" aria-hidden="true">
        <Canvas
          shadows
          dpr={isCompactViewport ? [1, 1.25] : [1, 1.5]}
          camera={{ position: [0, 5.2, 20.5], fov: 44, near: 0.2, far: 260 }}
          gl={{ antialias: !isCompactViewport, powerPreference: 'high-performance', alpha: false }}
          onCreated={() => onReady?.()}
        >
          <color attach="background" args={['#170914']} />
          <fog attach="fog" args={['#1C0A18', 42, 140]} />

          <ambientLight intensity={0.48} color="#FAD4E4" />
          <hemisphereLight args={['#F4A9C8', '#240F1F', 0.68]} />

          <PinkNebulaDome motionPaused={motionPaused} />
          <StarField count={isCompactViewport ? 1800 : 2600} motionPaused={motionPaused} />
          <Sun motionPaused={motionPaused} />
          <DustBelt motionPaused={motionPaused} />

          {PLANET_CONFIG.map((planet, index) => (
            <Planet
              key={planet.name}
              planet={planet}
              index={index}
              scrollProgressRef={scrollProgressRef}
              motionPaused={motionPaused}
            />
          ))}

          <CameraChoreography
            scrollProgressRef={scrollProgressRef}
            pointerRef={pointerRef}
            motionPaused={motionPaused}
          />

          <EffectComposer multisampling={0} enableNormalPass={false}>
            <Bloom
              luminanceThreshold={0.84}
              mipmapBlur
              resolutionScale={0.5}
              intensity={0.78}
              radius={0.58}
            />
          </EffectComposer>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
