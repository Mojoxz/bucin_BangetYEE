import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { PLANET_CONFIG } from '../data/memories';
import StarField from './StarField';
import Planet from './Planet';
import WebGLErrorBoundary, { SpaceFallback, isWebGLAvailable } from './WebGLErrorBoundary';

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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.05 + vec3(0.12);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float n = fbm(vPosition * 1.45 + vec3(uTime * 0.14, -uTime * 0.09, uTime * 0.07));
    float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), 2.2);

    vec3 deepAmber = vec3(0.86, 0.45, 0.24);
    vec3 warmGold = vec3(1.0, 0.84, 0.58);
    vec3 whiteCore = vec3(1.18, 1.08, 0.94);

    vec3 color = mix(deepAmber, warmGold, smoothstep(0.24, 0.72, n));
    color = mix(color, whiteCore, smoothstep(0.65, 0.95, n) * 0.55);
    color += vec3(0.95, 0.72, 0.62) * fresnel * 0.65;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const coronaFragmentShader = `
  varying vec2 vUv;

  void main() {
    float d = length(vUv - vec2(0.5)) * 2.0;
    float edgeFade = pow(clamp(1.0 - d, 0.0, 1.0), 2.6);
    float inner = exp(-d * 3.8) * 0.72;
    float outer = exp(-d * 2.1) * 0.16;
    float alpha = clamp((inner + outer) * edgeFade, 0.0, 1.0);
    vec3 col = mix(vec3(0.92, 0.71, 0.77), vec3(1.0, 0.85, 0.62), clamp(1.0 - d * 1.1, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`;

const coronaVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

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
        <sphereGeometry args={[1.65, 56, 56]} />
      </mesh>
      <mesh ref={coronaRef} material={coronaMat} scale={7.8}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <pointLight
        position={[0, 0, 0]}
        intensity={48}
        distance={75}
        decay={1.45}
        color="#FFE4BE"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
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
        color="#C8C2E8"
        size={0.06}
        transparent
        opacity={0.45}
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

  // Pull camera slightly further back on narrow portrait screens so the planets frame cleanly.
  const portraitPullback = size.width < 640 ? 6.5 : 0;

  const { posCurve, lookCurve } = useMemo(() => {
    const pos = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 5.2, 20.5 + portraitPullback),      // Hero overview: Sun sits cleanly in upper center
      new THREE.Vector3(9.6, 3.8, 14.5 + portraitPullback),    // Glide past inner orbit, Sun framed off to the left
      new THREE.Vector3(14.8, 4.6, -4.2),                      // Swing alongside ringed lavender giant Vespera
      new THREE.Vector3(-8.5, 6.2, -16.8),                     // Cruise through quiet outer planets
      new THREE.Vector3(-15.5, 8.2, 11.4),                     // Elevated orbital perspective for Our Memories
      new THREE.Vector3(2.4, 8.8, 31.5 + portraitPullback),    // Distant serene finale vantage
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
    const damp = motionPaused ? 1 : 1 - Math.exp(-clamped * 3.8);
    smoothedScroll.current = THREE.MathUtils.lerp(smoothedScroll.current, rawScroll, damp);

    posCurve.getPointAt(smoothedScroll.current, targetPos);
    lookCurve.getPointAt(smoothedScroll.current, targetLook);

    const px = motionPaused ? 0 : (pointerRef?.current?.x ?? 0);
    const py = motionPaused ? 0 : (pointerRef?.current?.y ?? 0);

    targetPos.x += px * 1.45;
    targetPos.y += py * 0.85;

    camera.position.lerp(targetPos, motionPaused ? 0.3 : 1 - Math.exp(-clamped * 4.5));
    smoothedLook.current.lerp(targetLook, motionPaused ? 0.3 : 1 - Math.exp(-clamped * 4.5));
    camera.lookAt(smoothedLook.current);
  });

  return null;
}

export default function SolarSystem({ scrollProgressRef, motionPaused, onReady }) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const webglSupported = useMemo(() => isWebGLAvailable(), []);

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
      <div className="fixed inset-0 z-0 bg-[#05070E]" aria-hidden="true">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 5.2, 20.5], fov: 44, near: 0.2, far: 260 }}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
          onCreated={() => onReady?.()}
        >
          <color attach="background" args={['#05070E']} />
          <fog attach="fog" args={['#05070E', 38, 130]} />

          <ambientLight intensity={0.42} color="#C8C2E8" />
          <hemisphereLight args={['#26386B', '#05070E', 0.58]} />

          <StarField count={3200} motionPaused={motionPaused} />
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

          <EffectComposer multisampling={0}>
            <Bloom
              luminanceThreshold={0.85}
              mipmapBlur
              intensity={0.78}
              radius={0.58}
            />
          </EffectComposer>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
