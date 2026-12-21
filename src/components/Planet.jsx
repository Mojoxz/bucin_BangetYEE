import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const atmosphereVertex = `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const atmosphereFragment = `
  uniform vec3 uColor;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float rim = 1.0 - max(0.0, dot(vNormal, vViewDir));
    float strength = pow(rim, 3.2) * 0.65;
    gl_FragColor = vec4(uColor, strength);
  }
`;

function createPlanetTextures(palette, style, seed) {
  const width = 512;
  const height = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  // Base gradient from poles to equator.
  const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, palette[1]);
  baseGrad.addColorStop(0.28, palette[0]);
  baseGrad.addColorStop(0.5, palette[2]);
  baseGrad.addColorStop(0.75, palette[0]);
  baseGrad.addColorStop(1, palette[1]);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  if (style === 'banded') {
    for (let y = 0; y < height; y += 3) {
      const wave = Math.sin(y * 0.09 + seed) * 0.5 + 0.5;
      ctx.fillStyle = wave > 0.55 ? palette[2] : palette[1];
      ctx.globalAlpha = 0.14 + rand() * 0.2;
      ctx.fillRect(0, y, width, 2 + rand() * 5);
    }
    ctx.globalAlpha = 0.22;
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? palette[2] : palette[1];
      ctx.beginPath();
      ctx.ellipse(rand() * width, 45 + rand() * (height - 90), 22 + rand() * 44, 5 + rand() * 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'oceanic' || style === 'marbled' || style === 'icy') {
    for (let i = 0; i < 65; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const rx = 18 + rand() * 56;
      const ry = 10 + rand() * 34;
      ctx.fillStyle = rand() > 0.45 ? palette[2] : palette[1];
      ctx.globalAlpha = style === 'oceanic' ? 0.24 : 0.2;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = rand() > 0.5 ? '#A8A8A8' : '#5E5E5E';
      bCtx.globalAlpha = 0.25;
      bCtx.beginPath();
      bCtx.ellipse(x, y, rx * 0.85, ry * 0.85, rand() * Math.PI, 0, Math.PI * 2);
      bCtx.fill();
    }
  } else {
    // Cratered rocky surface.
    for (let i = 0; i < 95; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = 4 + rand() * 20;
      ctx.fillStyle = rand() > 0.5 ? palette[1] : palette[2];
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      bCtx.strokeStyle = '#B8B8B8';
      bCtx.fillStyle = '#555555';
      bCtx.globalAlpha = 0.35;
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.8, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.stroke();
    }
  }

  ctx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  return { map, bumpMap };
}

function createRingTexture(primary, secondary) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0.0, 'rgba(249,198,218,0)');
  grad.addColorStop(0.14, primary);
  grad.addColorStop(0.32, 'rgba(249,198,218,0.15)');
  grad.addColorStop(0.48, secondary);
  grad.addColorStop(0.68, primary);
  grad.addColorStop(0.84, 'rgba(249,198,218,0.2)');
  grad.addColorStop(1.0, 'rgba(249,198,218,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 32);

  // Fine concentric ring divisions.
  ctx.fillStyle = 'rgba(23, 9, 20, 0.55)';
  [120, 195, 290, 385, 430].forEach((x) => {
    ctx.fillRect(x, 0, 4, 32);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function Planet({
  planet,
  index,
  scrollProgressRef,
  motionPaused = false,
}) {
  const orbitGroupRef = useRef(null);
  const meshRef = useRef(null);
  const moonRef = useRef(null);
  const angleRef = useRef(planet.angleOffset);
  const smoothedScrollRef = useRef(0);

  const { map, bumpMap, ringMap, atmosphereMat, orbitGeo } = useMemo(() => {
    const textures = createPlanetTextures(planet.palette, planet.style, 1009 + index * 313);
    const ringTex = planet.rings
      ? createRingTexture(planet.rings.color, planet.rings.secondary)
      : null;

    const atmo = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertex,
      fragmentShader: atmosphereFragment,
      uniforms: {
        uColor: { value: new THREE.Color(planet.atmosphere) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    });

    const segments = 128;
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * planet.orbitRadius, 0, Math.sin(a) * planet.orbitRadius));
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);

    return {
      map: textures.map,
      bumpMap: textures.bumpMap,
      ringMap: ringTex,
      atmosphereMat: atmo,
      orbitGeo: lineGeo,
    };
  }, [planet, index]);

  useEffect(() => {
    return () => {
      map.dispose();
      bumpMap.dispose();
      ringMap?.dispose();
      atmosphereMat.dispose();
      orbitGeo.dispose();
    };
  }, [map, bumpMap, ringMap, atmosphereMat, orbitGeo]);

  useFrame((_, delta) => {
    const clamped = Math.min(delta, 0.05);
    if (!motionPaused) {
      angleRef.current += clamped * planet.speed;
      if (meshRef.current) {
        meshRef.current.rotation.y += clamped * 0.16;
      }
      if (moonRef.current) {
        moonRef.current.rotation.y += clamped * 0.45;
      }
    }

    // Add damped scroll-driven orbital progression so planets glide cleanly with scroll.
    const rawScroll = THREE.MathUtils.clamp(scrollProgressRef?.current ?? 0, 0, 1);
    const scrollDamp = motionPaused ? 1 : 1 - Math.exp(-clamped * 5.5);
    smoothedScrollRef.current = THREE.MathUtils.lerp(
      smoothedScrollRef.current,
      rawScroll,
      scrollDamp
    );
    const scrollBoost = smoothedScrollRef.current * (1.1 + index * 0.22);
    const angle = angleRef.current + scrollBoost;

    if (orbitGroupRef.current) {
      orbitGroupRef.current.position.set(
        Math.cos(angle) * planet.orbitRadius,
        Math.sin(angle * 0.5) * planet.orbitRadius * planet.inclination,
        Math.sin(angle) * planet.orbitRadius
      );
    }
  });

  return (
    <group rotation={[planet.inclination * 0.6, 0, planet.inclination * 0.4]}>
      <lineLoop geometry={orbitGeo}>
        <lineBasicMaterial color="#F4A9C8" transparent opacity={0.26} />
      </lineLoop>

      <group ref={orbitGroupRef}>
        <group rotation={[0, 0, planet.tilt]}>
          <mesh ref={meshRef} castShadow receiveShadow>
            <sphereGeometry args={[planet.size, 36, 36]} />
            <meshStandardMaterial
              map={map}
              bumpMap={bumpMap}
              bumpScale={0.03}
              roughness={planet.style === 'oceanic' ? 0.55 : 0.84}
              metalness={0.06}
            />
          </mesh>

          <mesh material={atmosphereMat} scale={1.07}>
            <sphereGeometry args={[planet.size, 32, 32]} />
          </mesh>

          {planet.rings && (
            <mesh rotation={[Math.PI / 2.2, 0.12, 0]} receiveShadow>
              <ringGeometry args={[planet.rings.inner, planet.rings.outer, 96]} />
              <meshStandardMaterial
                map={ringMap}
                transparent
                opacity={0.78}
                roughness={0.85}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>

        {planet.hasMoon && (
          <group ref={moonRef}>
            <mesh position={[planet.size * 1.9, planet.size * 0.25, 0]} castShadow receiveShadow>
              <sphereGeometry args={[planet.size * 0.2, 20, 20]} />
              <meshStandardMaterial color="#F5DCE6" roughness={0.9} metalness={0.04} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
