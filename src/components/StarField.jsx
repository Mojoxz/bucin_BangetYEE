import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const starVertexShader = `
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float twinkle = 0.62 + 0.38 * sin(uTime * (0.9 + mod(aPhase, 1.4)) + aPhase * 6.2831);
    vAlpha = twinkle;
    gl_PointSize = aScale * uPixelRatio * (185.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const starFragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.06, d);
    float crisp = pow(core, 1.75);
    gl_FragColor = vec4(vColor, crisp * vAlpha);
  }
`;

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export default function StarField({ count = 3200, motionPaused = false }) {
  const pointsRef = useRef(null);
  const timeRef = useRef(0);

  const { geometry, material } = useMemo(() => {
    const rand = seededRandom(42197);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    const palette = [
      new THREE.Color('#FDF5F8'),
      new THREE.Color('#FDE0EC'),
      new THREE.Color('#F4A9C8'),
      new THREE.Color('#FFE0D8'),
      new THREE.Color('#F9C6DA'),
    ];

    for (let i = 0; i < count; i++) {
      const inBand = i < count * 0.38;
      const radius = inBand ? 42 + rand() * 88 : 35 + rand() * 115;
      const theta = rand() * Math.PI * 2;
      const phi = inBand
        ? Math.PI / 2 + (rand() - 0.5) * 0.52
        : Math.acos(2 * rand() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const pick = rand();
      const chosen =
        pick < 0.52
          ? palette[0]
          : pick < 0.72
            ? palette[1]
            : pick < 0.86
              ? palette[2]
              : pick < 0.95
                ? palette[3]
                : palette[4];

      colors[i * 3] = chosen.r;
      colors[i * 3 + 1] = chosen.g;
      colors[i * 3 + 2] = chosen.b;

      scales[i] = rand() < 0.08 ? 2.4 + rand() * 1.9 : 0.75 + rand() * 1.35;
      phases[i] = rand() * 10.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: starVertexShader,
      fragmentShader: starFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: {
          value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.5) : 1,
        },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (motionPaused) return;
    const clamped = Math.min(delta, 0.05);
    timeRef.current += clamped;
    material.uniforms.uTime.value = timeRef.current;
    if (pointsRef.current) {
      pointsRef.current.rotation.y += clamped * 0.006;
    }
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}
