'use client'

import { Environment, Float, Lightformer, MeshDistortMaterial } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Group, Mesh } from 'three'

/**
 * Abstract 3D hero visual: a soft, iridescent "cell" with orbiting particles,
 * evoking skin, care and regeneration without depicting a person or a result.
 * Lighting is fully procedural (Lightformers), so no HDR file is downloaded.
 */

const PALETTE = {
  core: '#78cfc2',
  glow: '#8fd6cb',
  deep: '#0e4a58',
  blush: '#f3d9cf',
}

function Cell() {
  const ref = useRef<Mesh>(null)
  useFrame((state, delta) => {
    if (!ref.current) return
    ref.current.rotation.y += delta * 0.12
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.25) * 0.15
  })
  return (
    <mesh ref={ref} scale={1.3}>
      <icosahedronGeometry args={[1, 48]} />
      <MeshDistortMaterial
        color={PALETTE.core}
        roughness={0.12}
        metalness={0.05}
        clearcoat={1}
        clearcoatRoughness={0.15}
        iridescence={0.6}
        iridescenceIOR={1.3}
        sheen={1}
        sheenColor={PALETTE.blush}
        distort={0.32}
        speed={1.4}
      />
    </mesh>
  )
}

function Particles({ count = 14 }: { count?: number }) {
  const group = useRef<Group>(null)
  const points = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / count)
        const theta = Math.PI * (1 + Math.sqrt(5)) * i
        const r = 1.95 + (i % 3) * 0.22
        return {
          position: [
            r * Math.cos(theta) * Math.sin(phi),
            r * Math.cos(phi) * 0.8,
            r * Math.sin(theta) * Math.sin(phi),
          ] as [number, number, number],
          size: 0.06 + (i % 4) * 0.035,
          color: i % 3 === 0 ? PALETTE.blush : i % 3 === 1 ? PALETTE.glow : '#ffffff',
        }
      }),
    [count],
  )
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y -= delta * 0.08
  })
  return (
    <group ref={group}>
      {points.map((p, i) => (
        <mesh key={i} position={p.position}>
          <sphereGeometry args={[p.size, 24, 24]} />
          <meshPhysicalMaterial color={p.color} roughness={0.2} clearcoat={1} />
        </mesh>
      ))}
    </group>
  )
}

function Ring() {
  const ref = useRef<Mesh>(null)
  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.z = state.clock.elapsedTime * 0.05
  })
  return (
    <mesh ref={ref} rotation={[Math.PI / 2.4, 0.2, 0]}>
      <torusGeometry args={[2.1, 0.012, 16, 160]} />
      <meshBasicMaterial color={PALETTE.deep} transparent opacity={0.25} />
    </mesh>
  )
}

/** Gentle parallax that follows the pointer. */
function Rig({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame((state, delta) => {
    if (!ref.current) return
    const k = 1 - Math.exp(-delta * 2.5)
    ref.current.rotation.y += (state.pointer.x * 0.35 - ref.current.rotation.y) * k
    ref.current.rotation.x += (-state.pointer.y * 0.2 - ref.current.rotation.x) * k
  })
  return <group ref={ref}>{children}</group>
}

export default function HeroScene({ onReady }: { onReady?: () => void }) {
  const wrapper = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  // Stop rendering when the hero is scrolled out of view (saves battery/CPU).
  useEffect(() => {
    const el = wrapper.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      rootMargin: '100px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapper} className="absolute inset-0">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        onCreated={() => onReady?.()}
        aria-hidden
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 5, 3]} intensity={1.6} color="#ffffff" />
        <directionalLight position={[-5, -2, -3]} intensity={0.8} color={PALETTE.blush} />
        <Rig>
          <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.9}>
            <Cell />
          </Float>
          <Particles />
          <Ring />
        </Rig>
        <Environment resolution={128}>
          <Lightformer form="ring" intensity={3} color="#ffffff" position={[2, 3, 4]} scale={3} />
          <Lightformer
            intensity={1.5}
            color={PALETTE.glow}
            position={[-4, 0, 2]}
            scale={[2, 6, 1]}
          />
          <Lightformer
            intensity={1.2}
            color={PALETTE.blush}
            position={[4, -2, -2]}
            scale={[3, 3, 1]}
          />
          <Lightformer
            intensity={0.8}
            color={PALETTE.deep}
            position={[0, -5, 0]}
            scale={[10, 1, 1]}
            rotation-x={Math.PI / 2}
          />
        </Environment>
      </Canvas>
    </div>
  )
}
