import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import './OpeningSequence.css'
import { PORTRAIT_STROKES } from './portraitStrokes'
import {
  OUTWARD_FLOW_PATHS,
  OUTWARD_HARMONIC_ARCS,
  PORTRAIT_NODES,
  PORTRAIT_PALETTE,
} from './portraitOutwardPaths'

const easeInOutQuint = (t) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - ((-2 * t + 2) ** 5) / 2

const easeOutCubic = (t) => 1 - (1 - t) ** 3

const clamp01 = (v) => Math.min(Math.max(v, 0), 1)

const hexToRgbTuple = (hex) => {
  const clean = hex.replace('#', '')
  const num = Number.parseInt(clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

// Delicate traveler particles gliding along the completed portrait strokes
const LINE_TRAVELER_SEEDS = [
  { strokeIdx: 0, speed: 0.16, phase: 0.08, color: PORTRAIT_PALETTE.lavenderSoft, size: 0.12 },
  { strokeIdx: 0, speed: 0.13, phase: 0.58, color: PORTRAIT_PALETTE.blushSoft, size: 0.1 },
  { strokeIdx: 1, speed: 0.14, phase: 0.22, color: PORTRAIT_PALETTE.blushSoft, size: 0.11 },
  { strokeIdx: 2, speed: 0.15, phase: 0.44, color: PORTRAIT_PALETTE.sageSoft, size: 0.11 },
  { strokeIdx: 2, speed: 0.12, phase: 0.86, color: PORTRAIT_PALETTE.lavenderSoft, size: 0.1 },
  { strokeIdx: 3, speed: 0.11, phase: 0.15, color: PORTRAIT_PALETTE.blueSoft, size: 0.12 },
  { strokeIdx: 3, speed: 0.14, phase: 0.67, color: PORTRAIT_PALETTE.blushSoft, size: 0.1 },
  { strokeIdx: 4, speed: 0.13, phase: 0.34, color: PORTRAIT_PALETTE.lavenderSoft, size: 0.11 },
  { strokeIdx: 5, speed: 0.15, phase: 0.51, color: PORTRAIT_PALETTE.blushSoft, size: 0.11 },
  { strokeIdx: 5, speed: 0.12, phase: 0.92, color: PORTRAIT_PALETTE.blueSoft, size: 0.1 },
  { strokeIdx: 6, speed: 0.18, phase: 0.28, color: PORTRAIT_PALETTE.lavenderSoft, size: 0.095 },
  { strokeIdx: 8, speed: 0.17, phase: 0.72, color: PORTRAIT_PALETTE.blushSoft, size: 0.095 },
]

function createGlowTexture(THREE) {
  const size = 64
  const texCanvas = document.createElement('canvas')
  texCanvas.width = size
  texCanvas.height = size
  const ctx = texCanvas.getContext('2d')
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255, 248, 238, 1)')
  grad.addColorStop(0.28, 'rgba(229, 201, 200, 0.78)')
  grad.addColorStop(0.62, 'rgba(141, 127, 147, 0.24)')
  grad.addColorStop(1, 'rgba(141, 127, 147, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(texCanvas)
  texture.needsUpdate = true
  return texture
}

function createPortalTexture(THREE) {
  const size = 512
  const textureCanvas = document.createElement('canvas')
  textureCanvas.width = size
  textureCanvas.height = size
  const context = textureCanvas.getContext('2d')
  const gradient = context.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(255, 250, 243, 0.9)')
  gradient.addColorStop(0.28, 'rgba(219, 205, 224, 0.72)')
  gradient.addColorStop(0.52, 'rgba(231, 190, 191, 0.48)')
  gradient.addColorStop(0.76, 'rgba(178, 200, 211, 0.34)')
  gradient.addColorStop(1, 'rgba(255, 250, 243, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)

  context.save()
  context.translate(size / 2, size / 2)
  for (let index = 0; index < 7; index += 1) {
    context.beginPath()
    context.ellipse(0, 0, 78 + index * 25, 112 + index * 22, index * 0.12, 0, Math.PI * 2)
    context.strokeStyle = `rgba(255, 250, 243, ${0.22 - index * 0.018})`
    context.lineWidth = index % 2 === 0 ? 1.4 : 0.8
    context.stroke()
  }
  context.restore()

  const texture = new THREE.CanvasTexture(textureCanvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function DimensionalPortal({ isTransforming, fastExit, reducedMotion }) {
  const canvasRef = useRef(null)
  const [webglUnavailable, setWebglUnavailable] = useState(false)

  useEffect(() => {
    if (!isTransforming || reducedMotion) return undefined

    const canvas = canvasRef.current
    let disposed = false
    let frameId
    let renderer
    let scene
    let resizeListener

    const disposeScene = () => {
      if (frameId) window.cancelAnimationFrame(frameId)
      if (resizeListener) window.removeEventListener('resize', resizeListener)
      scene?.traverse((object) => {
        object.geometry?.dispose()
        if (Array.isArray(object.material)) {
          object.material.forEach((material) => {
            material.map?.dispose()
            material.dispose()
          })
        } else if (object.material) {
          object.material.map?.dispose()
          object.material.dispose()
        }
      })
      renderer?.dispose()
    }

    import('three').then((THREE) => {
      if (disposed) return

      scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80)
      camera.position.set(0, 0, 8.8)

      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
        })
      } catch (error) {
        console.error('The dimensional portal could not initialize WebGL.', error)
        setWebglUnavailable(true)
        return
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      renderer.setClearColor(0x000000, 0)
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.18

      scene.add(new THREE.AmbientLight(0xfff8ef, 1.55))
      const pearlLight = new THREE.PointLight(0xfff2e5, 28, 18)
      pearlLight.position.set(-3.2, 3.4, 5)
      scene.add(pearlLight)
      const blueLight = new THREE.PointLight(0xa8bbc8, 24, 18)
      blueLight.position.set(3.2, -2.6, 2.5)
      scene.add(blueLight)
      const blushLight = new THREE.PointLight(0xe5b7b4, 18, 14)
      blushLight.position.set(0.2, 3.8, -2)
      scene.add(blushLight)

      const portal = new THREE.Group()
      const ringAssembly = new THREE.Group()
      portal.add(ringAssembly)
      scene.add(portal)

      const portalTexture = createPortalTexture(THREE)
      const portalSurface = new THREE.Mesh(
        new THREE.PlaneGeometry(4.6, 4.6),
        new THREE.MeshBasicMaterial({
          map: portalTexture,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      )
      portalSurface.position.z = -0.42
      ringAssembly.add(portalSurface)

      const palette = [0x9b87a4, 0xe2aaa7, 0xa8bbc8, 0xa8b29d, 0xf2e5d1]
      const ringSpecs = [
        { radius: 2.18, tube: 0.075, color: 0x9b87a4, opacity: 0.74, z: 0.05 },
        { radius: 1.92, tube: 0.045, color: 0xe2aaa7, opacity: 0.86, z: 0.2 },
        { radius: 1.64, tube: 0.026, color: 0xa8bbc8, opacity: 0.9, z: 0.34 },
        { radius: 1.34, tube: 0.018, color: 0xa8b29d, opacity: 0.82, z: 0.47 },
      ]

      ringSpecs.forEach((spec, index) => {
        const material = new THREE.MeshPhysicalMaterial({
          color: spec.color,
          roughness: 0.2,
          metalness: 0.08,
          clearcoat: 1,
          clearcoatRoughness: 0.14,
          iridescence: 0.58,
          iridescenceIOR: 1.25,
          iridescenceThicknessMinimum: 120,
          iridescenceThicknessMaximum: 420,
          transmission: 0.22,
          transparent: true,
          opacity: spec.opacity,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(spec.radius, spec.tube, 12, 112),
          material,
        )
        ring.position.z = spec.z
        ring.rotation.set(index * 0.17, index * -0.12, index * 0.2)
        ring.userData.rotationRate = (index % 2 === 0 ? 1 : -1) * (0.12 + index * 0.035)
        ringAssembly.add(ring)
      })

      for (let index = 0; index < 3; index += 1) {
        const points = []
        const tilt = index * 0.42
        for (let pointIndex = 0; pointIndex <= 80; pointIndex += 1) {
          const angle = (pointIndex / 80) * Math.PI * 2
          const x = Math.cos(angle) * (2.38 + index * 0.2)
          const y = Math.sin(angle) * (1.72 + index * 0.18)
          points.push(new THREE.Vector3(
            x,
            y * Math.cos(tilt),
            Math.sin(angle * 2 + tilt) * 0.44 + index * 0.12,
          ))
        }
        const curve = new THREE.CatmullRomCurve3(points, true, 'centripetal')
        const ribbon = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 160, 0.012, 5, true),
          new THREE.MeshPhysicalMaterial({
            color: palette[index + 1],
            roughness: 0.24,
            metalness: 0.08,
            clearcoat: 1,
            iridescence: 0.5,
            iridescenceIOR: 1.25,
            iridescenceThicknessMinimum: 120,
            iridescenceThicknessMaximum: 440,
            transparent: true,
            opacity: 0.62,
            depthWrite: false,
          }),
        )
        ringAssembly.add(ribbon)
      }

      const geometryChoices = [
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.IcosahedronGeometry(0.2, 0),
        new THREE.TetrahedronGeometry(0.23, 0),
      ]
      const shards = new THREE.Group()
      portal.add(shards)
      for (let index = 0; index < 15; index += 1) {
        const angle = (index / 15) * Math.PI * 2 + 0.18
        const distance = 2.85 + (index % 3) * 0.38
        const material = new THREE.MeshPhysicalMaterial({
          color: palette[index % palette.length],
          roughness: 0.18,
          metalness: 0.12,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
          iridescence: 0.68,
          iridescenceIOR: 1.3,
          iridescenceThicknessMinimum: 150,
          iridescenceThicknessMaximum: 500,
          transparent: true,
          opacity: 0.72,
        })
        const shard = new THREE.Mesh(
          geometryChoices[index % geometryChoices.length],
          material,
        )
        shard.position.set(
          Math.cos(angle) * distance,
          Math.sin(angle) * distance * 0.72,
          -0.9 + (index % 4) * 0.52,
        )
        shard.rotation.set(index * 0.43, index * 0.29, index * 0.61)
        shard.scale.setScalar(0.62 + (index % 4) * 0.17)
        shard.userData = {
          home: shard.position.clone(),
          phase: index * 1.31,
          rate: 0.45 + (index % 5) * 0.11,
        }
        shards.add(shard)
      }

      const motePositions = new Float32Array(84 * 3)
      for (let index = 0; index < 84; index += 1) {
        const angle = index * 2.399
        const radius = 2.2 + ((index * 17) % 29) / 10
        motePositions[index * 3] = Math.cos(angle) * radius
        motePositions[index * 3 + 1] = Math.sin(angle) * radius * 0.68
        motePositions[index * 3 + 2] = ((index % 11) - 5) * 0.18
      }
      const moteGeometry = new THREE.BufferGeometry()
      moteGeometry.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
      const motes = new THREE.Points(
        moteGeometry,
        new THREE.PointsMaterial({
          color: 0xf8eee0,
          size: 0.045,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
          sizeAttenuation: true,
        }),
      )
      portal.add(motes)

      resizeListener = () => {
        if (!canvas || disposed) return
        const width = Math.max(1, canvas.clientWidth)
        const height = Math.max(1, canvas.clientHeight)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer.setSize(width, height, false)
      }
      resizeListener()
      window.addEventListener('resize', resizeListener)

      const startedAt = performance.now()
      const duration = fastExit ? 1280 : 3600
      const render = (now) => {
        if (disposed) return
        const progress = Math.min((now - startedAt) / duration, 1)
        const eased = 1 - ((1 - progress) ** 3)
        const elapsed = (now - startedAt) / 1000

        portal.rotation.set(
          Math.sin(elapsed * 0.22) * 0.08 + eased * 0.18,
          Math.sin(elapsed * 0.31) * 0.17 + eased * 0.72,
          Math.sin(elapsed * 0.18) * 0.08 + eased * 0.12,
        )
        portal.scale.setScalar(0.74 + eased * 0.98)
        ringAssembly.rotation.z = Math.sin(elapsed * 0.2) * 0.08
        ringAssembly.children.forEach((child) => {
          if (child.userData.rotationRate) {
            child.rotation.z += child.userData.rotationRate * 0.008
          }
        })
        shards.children.forEach((shard) => {
          const { home, phase, rate } = shard.userData
          shard.position.x = home.x + Math.sin(elapsed * rate + phase) * 0.14
          shard.position.y = home.y + Math.cos(elapsed * rate + phase) * 0.12
          shard.rotation.x += 0.004
          shard.rotation.y += 0.006
        })
        camera.position.z = 8.8 - eased * 6.35
        camera.position.x = Math.sin(elapsed * 0.16) * 0.12
        camera.position.y = Math.cos(elapsed * 0.18) * 0.1
        camera.lookAt(0, 0, 0)
        pearlLight.intensity = 25 + Math.sin(elapsed * 1.2) * 5
        blueLight.intensity = 22 + Math.cos(elapsed * 0.9) * 5

        renderer.render(scene, camera)
        if (progress < 1) frameId = window.requestAnimationFrame(render)
      }
      frameId = window.requestAnimationFrame(render)
    }).catch((error) => {
      if (!disposed) {
        console.error('The dimensional portal could not be loaded.', error)
        setWebglUnavailable(true)
      }
    })

    return () => {
      disposed = true
      disposeScene()
    }
  }, [isTransforming, fastExit, reducedMotion])

  return (
    <div className={`dimensional-portal-layer${webglUnavailable ? ' is-fallback' : ''}`} aria-hidden="true">
      <canvas className="dimensional-portal-canvas" ref={canvasRef} />
      <div className="dimensional-portal-fallback">
        <span className="portal-fallback-ring portal-fallback-ring-outer" />
        <span className="portal-fallback-ring portal-fallback-ring-middle" />
        <span className="portal-fallback-ring portal-fallback-ring-inner" />
        <span className="portal-fallback-shard portal-fallback-shard-one" />
        <span className="portal-fallback-shard portal-fallback-shard-two" />
        <span className="portal-fallback-shard portal-fallback-shard-three" />
      </div>
    </div>
  )
}

function ThreeLineArt({ reducedMotion, isTransforming, openingRef, anchorRef, svgRef }) {
  const canvasRef = useRef(null)
  const isTransformingRef = useRef(isTransforming)

  useEffect(() => {
    isTransformingRef.current = isTransforming
  }, [isTransforming])

  useEffect(() => {
    const canvas = canvasRef.current
    const openingEl = openingRef.current
    const anchorEl = anchorRef.current
    const svgEl = svgRef.current
    if (!canvas || !openingEl || !anchorEl || !svgEl) return undefined

    let disposed = false
    let frameId
    let resizeObserver
    let renderer
    let sceneRoot
    let drawing
    let glowTexture
    let handlePointerMove
    const animationStart = performance.now()

    import('three').then((THREE) => {
      if (disposed) return

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60)
      camera.position.z = 12

      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
      } catch (error) {
        console.error('The 3D line-art layer could not be initialized.', error)
        return
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setClearColor(0x000000, 0)
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.12
      scene.add(new THREE.AmbientLight(0xfff8ef, 1.38))

      const keyLight = new THREE.DirectionalLight(0xfff2e5, 2.85)
      keyLight.position.set(-3, 4, 8)
      scene.add(keyLight)

      const fillLight = new THREE.DirectionalLight(0xa8bbc8, 1.25)
      fillLight.position.set(4, -2, 6)
      scene.add(fillLight)

      const shimmerLight = new THREE.PointLight(0xf6c5a3, 0, 14, 1.8)
      shimmerLight.position.set(0, 0, 4)
      scene.add(shimmerLight)

      sceneRoot = new THREE.Group()
      drawing = new THREE.Group()
      sceneRoot.add(drawing)
      scene.add(sceneRoot)

      const radialSegments = 8

      const createTubeGeometry = (points, segmentCount, radius) => {
        const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal')
        const frames = curve.computeFrenetFrames(segmentCount, false)
        const positions = []
        const indices = []

        for (let segment = 0; segment <= segmentCount; segment += 1) {
          const center = curve.getPointAt(segment / segmentCount)
          const normal = frames.normals[segment]
          const binormal = frames.binormals[segment]

          for (let side = 0; side <= radialSegments; side += 1) {
            const angle = (side / radialSegments) * Math.PI * 2
            const offset = normal.clone().multiplyScalar(Math.cos(angle) * radius)
              .add(binormal.clone().multiplyScalar(Math.sin(angle) * radius))
            positions.push(
              center.x + offset.x,
              center.y + offset.y,
              center.z + offset.z,
            )
          }
        }

        const ringSize = radialSegments + 1
        for (let segment = 0; segment < segmentCount; segment += 1) {
          for (let side = 0; side < radialSegments; side += 1) {
            const first = segment * ringSize + side
            const next = first + ringSize
            indices.push(first, first + 1, next, next, first + 1, next + 1)
          }
        }

        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(positions, 3),
        )
        geometry.setIndex(indices)
        geometry.computeVertexNormals()
        geometry.setDrawRange(0, 0)
        return geometry
      }

      glowTexture = createGlowTexture(THREE)
      const svgNS = 'http://www.w3.org/2000/svg'
      const samplePathEl = document.createElementNS(svgNS, 'path')

      const sampleSvgPath = (d, count) => {
        samplePathEl.setAttribute('d', d)
        const len = samplePathEl.getTotalLength()
        const pts = []
        for (let i = 0; i <= count; i += 1) {
          pts.push(samplePathEl.getPointAtLength((len * i) / count))
        }
        return { pts, len }
      }

      const toWorldPoint = (svgX, svgY, index, isLead = false, leadT = 1) => {
        const depthX = (svgX - 384) / 195
        const depthY = (svgY - 380) / 255
        const raisedCenter = Math.max(0, 1 - (depthX ** 2 + depthY ** 2) / 2.2)
        const baseZ = 0.02 + index * 0.011 + raisedCenter * 0.2
        const leadZ = isLead ? Math.sin(leadT * Math.PI) * 0.42 : 0
        return new THREE.Vector3(
          (svgX - 384) / 100,
          (384 - svgY) / 100,
          baseZ + leadZ,
        )
      }

      const lines = PORTRAIT_STROKES.map((stroke, index) => {
        const leadSamples = sampleSvgPath(stroke.leadD, 90)
        const portraitSamples = sampleSvgPath(stroke.portraitD, Math.max(120, Math.ceil(stroke.portraitD.length / 6)))

        const points = []
        const leadCount = leadSamples.pts.length - 1
        for (let i = 0; i < leadCount; i += 1) {
          const p = leadSamples.pts[i]
          points.push(toWorldPoint(p.x, p.y, index, true, i / leadCount))
        }
        const joinSegment = points.length
        for (let i = 0; i < portraitSamples.pts.length; i += 1) {
          const p = portraitSamples.pts[i]
          points.push(toWorldPoint(p.x, p.y, index, false, 1))
        }

        const segmentCount = points.length - 1
        const tubeRadius = stroke.radius || 0.02

        const shadowGeometry = createTubeGeometry(points, segmentCount, tubeRadius * 1.55)
        const geometry = createTubeGeometry(points, segmentCount, tubeRadius)

        const shadowMaterial = new THREE.MeshBasicMaterial({
          color: 0x71665d,
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
        })
        const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial)
        shadow.position.set(0.036, -0.036, -0.045)
        drawing.add(shadow)

        const material = new THREE.MeshPhysicalMaterial({
          color: 0x262422,
          roughness: 0.22,
          metalness: 0.06,
          clearcoat: 0.72,
          clearcoatRoughness: 0.14,
          transparent: true,
          opacity: 1,
        })
        drawing.add(new THREE.Mesh(geometry, material))

        const nibSprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTexture,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        )
        nibSprite.scale.set(0.28, 0.28, 1)
        drawing.add(nibSprite)

        const nibCore = new THREE.Mesh(
          new THREE.SphereGeometry(0.032, 10, 10),
          new THREE.MeshBasicMaterial({
            color: 0xe6a87c,
            transparent: true,
            opacity: 0,
          }),
        )
        drawing.add(nibCore)

        const burstRing = new THREE.Mesh(
          new THREE.RingGeometry(0.03, 0.055, 24),
          new THREE.MeshBasicMaterial({
            color: 0xc9865f,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        )
        burstRing.position.copy(points[points.length - 1])
        drawing.add(burstRing)

        return {
          geometry,
          shadowGeometry,
          material,
          shadowMaterial,
          points,
          segmentCount,
          joinSegment,
          delay: stroke.delay,
          duration: stroke.duration,
          nibSprite,
          nibCore,
          burstRing,
          joinedAt: null,
        }
      })

      // Connection nodes placed on key portrait junctions that glow softly after completion
      const connectionNodes = PORTRAIT_NODES.map((node, idx) => {
        const pos = toWorldPoint(node.x, node.y, idx % PORTRAIT_STROKES.length, false, 1)
        pos.z += 0.035
        const colorHex = Number.parseInt(node.color.replace('#', ''), 16)

        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.044, 14, 14),
          new THREE.MeshBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: 0,
          }),
        )
        core.position.copy(pos)
        drawing.add(core)

        const halo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTexture,
            color: colorHex,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.NormalBlending,
          }),
        )
        halo.position.copy(pos)
        halo.scale.set(0.32, 0.32, 1)
        drawing.add(halo)

        return { core, halo, phase: idx * 0.72 }
      })

      // Delicate particles travelling along the completed portrait strokes
      const lineTravelers = LINE_TRAVELER_SEEDS.map((seed) => {
        const line = lines[seed.strokeIdx]
        const colorHex = Number.parseInt(seed.color.replace('#', ''), 16)
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTexture,
            color: colorHex,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.NormalBlending,
          }),
        )
        sprite.scale.set(seed.size, seed.size, 1)
        drawing.add(sprite)

        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.019, 8, 8),
          new THREE.MeshBasicMaterial({
            color: 0xfff8ef,
            transparent: true,
            opacity: 0,
          }),
        )
        drawing.add(dot)

        return { ...seed, line, sprite, dot }
      })

      // Pooled subtle motes shed by active drawing heads
      const MAX_MOTES = 120
      const motePositions = new Float32Array(MAX_MOTES * 3)
      for (let i = 0; i < MAX_MOTES; i += 1) {
        motePositions[i * 3 + 2] = -999
      }
      const moteColors = new Float32Array(MAX_MOTES * 3)
      const moteData = Array.from({ length: MAX_MOTES }, () => ({
        x: 0,
        y: 0,
        z: -999,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 0.55,
        rgb: [218, 152, 112],
      }))
      let moteCursor = 0

      const moteGeometry = new THREE.BufferGeometry()
      moteGeometry.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
      moteGeometry.setAttribute('color', new THREE.BufferAttribute(moteColors, 3))
      const moteMaterial = new THREE.PointsMaterial({
        map: glowTexture,
        size: 0.12,
        transparent: true,
        opacity: 0.65,
        vertexColors: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        sizeAttenuation: true,
      })
      const motes = new THREE.Points(moteGeometry, moteMaterial)
      drawing.add(motes)

      const paletteRgb = [
        hexToRgbTuple(PORTRAIT_PALETTE.blush),
        hexToRgbTuple(PORTRAIT_PALETTE.lavender),
        hexToRgbTuple(PORTRAIT_PALETTE.blue),
      ]

      const spawnMote = (pos, idx) => {
        const m = moteData[moteCursor]
        moteCursor = (moteCursor + 1) % MAX_MOTES
        m.x = pos.x + (Math.random() - 0.5) * 0.03
        m.y = pos.y + (Math.random() - 0.5) * 0.03
        m.z = pos.z + 0.02
        m.vx = (Math.random() - 0.5) * 0.2
        m.vy = (Math.random() - 0.35) * 0.2
        m.life = 0.001
        m.maxLife = 0.38 + Math.random() * 0.25
        m.rgb = paletteRgb[idx % paletteRgb.length]
      }

      const syncViewportPlacement = () => {
        const openingRect = openingEl.getBoundingClientRect()
        const anchorRect = anchorEl.getBoundingClientRect()
        if (!openingRect.width || !openingRect.height || !anchorRect.width) return

        const aspect = openingRect.width / openingRect.height
        camera.aspect = aspect
        camera.updateProjectionMatrix()
        renderer.setSize(openingRect.width, openingRect.height, false)

        const vFovRad = THREE.MathUtils.degToRad(camera.fov)
        const visibleH = 2 * Math.tan(vFovRad / 2) * camera.position.z
        const visibleW = visibleH * aspect

        const anchorCenterX = anchorRect.left - openingRect.left + anchorRect.width / 2
        const anchorCenterY = anchorRect.top - openingRect.top + anchorRect.height / 2

        const targetWorldWidth = (anchorRect.width / openingRect.width) * visibleW
        const scale = targetWorldWidth / 7.68

        sceneRoot.position.x = (anchorCenterX / openingRect.width - 0.5) * visibleW
        sceneRoot.position.y = (0.5 - anchorCenterY / openingRect.height) * visibleH
        sceneRoot.scale.setScalar(scale)
      }

      resizeObserver = new ResizeObserver(syncViewportPlacement)
      resizeObserver.observe(openingEl)
      resizeObserver.observe(anchorEl)
      syncViewportPlacement()

      openingEl.classList.add('has-webgl')
      const pointer = { x: 0, y: 0 }
      handlePointerMove = (event) => {
        const rect = openingEl.getBoundingClientRect()
        pointer.x = (event.clientX - rect.left) / rect.width - 0.5
        pointer.y = (event.clientY - rect.top) / rect.height - 0.5
      }
      openingEl.addEventListener('pointermove', handlePointerMove)

      let prevNow = performance.now()
      let allJoinedAt = null
      let transformStartedAt = null

      const render = (now = performance.now()) => {
        const dt = Math.min((now - prevNow) / 1000, 0.05)
        prevNow = now
        const elapsedSeconds = reducedMotion
          ? 20
          : (now - animationStart) / 1000

        const transforming = isTransformingRef.current
        if (transforming && transformStartedAt === null) {
          transformStartedAt = now
        }
        const transformFade = transformStartedAt !== null
          ? clamp01(1 - (now - transformStartedAt) / 620)
          : 1

        let activeCount = 0
        let allDone = true

        lines.forEach((line, idx) => {
          const {
            geometry,
            shadowGeometry,
            material,
            shadowMaterial,
            points,
            segmentCount,
            joinSegment,
            delay,
            duration,
            nibSprite,
            nibCore,
            burstRing,
          } = line

          material.opacity = transformFade
          shadowMaterial.opacity = 0.2 * transformFade

          const rawT = clamp01((elapsedSeconds - delay) / duration)
          if (rawT < 1) allDone = false

          const headT = easeInOutQuint(rawT)
          const tailRaw = clamp01((rawT - 0.24) / 0.72)
          const tailT = easeOutCubic(tailRaw)

          const headSeg = reducedMotion
            ? segmentCount
            : Math.min(segmentCount, Math.floor(segmentCount * headT))
          const tailSeg = reducedMotion
            ? joinSegment
            : Math.min(headSeg, Math.floor(joinSegment * tailT))

          const startTri = tailSeg * radialSegments * 6
          const triCount = Math.max(0, (headSeg - tailSeg) * radialSegments * 6)
          geometry.setDrawRange(startTri, triCount)
          shadowGeometry.setDrawRange(startTri, triCount)

          if (!reducedMotion && rawT > 0 && rawT < 1 && !transforming) {
            activeCount += 1
            const tipPos = points[headSeg]
            nibSprite.position.copy(tipPos)
            nibCore.position.copy(tipPos)
            const pulse = 0.85 + Math.sin(elapsedSeconds * 18 + delay) * 0.2
            nibSprite.material.opacity = 0.82 * pulse
            nibCore.material.opacity = 0.9
            nibSprite.scale.setScalar(0.3 * pulse)

            if (Math.random() < 0.42) {
              spawnMote(tipPos, idx)
            }
          } else {
            nibSprite.material.opacity = 0
            nibCore.material.opacity = 0
          }

          if (!reducedMotion && rawT >= 1) {
            if (line.joinedAt === null) {
              line.joinedAt = elapsedSeconds
            }
            const sinceJoin = elapsedSeconds - line.joinedAt
            if (sinceJoin < 0.55 && !transforming) {
              const p = sinceJoin / 0.55
              burstRing.scale.setScalar(1 + easeOutCubic(p) * 4.8)
              burstRing.material.opacity = (1 - p) * 0.48
            } else {
              burstRing.material.opacity = 0
            }
          }
        })

        // Drifting drawing motes
        for (let i = 0; i < MAX_MOTES; i += 1) {
          const m = moteData[i]
          if (m.life > 0) {
            m.life += dt
            if (m.life >= m.maxLife) {
              m.life = 0
              motePositions[i * 3 + 2] = -999
              moteColors[i * 3] = 0
              moteColors[i * 3 + 1] = 0
              moteColors[i * 3 + 2] = 0
            } else {
              m.x += m.vx * dt
              m.y += m.vy * dt
              m.vx *= 0.96
              m.vy *= 0.96
              motePositions[i * 3] = m.x
              motePositions[i * 3 + 1] = m.y
              motePositions[i * 3 + 2] = m.z
              const fade = (1 - m.life / m.maxLife) * transformFade
              moteColors[i * 3] = (m.rgb[0] / 255) * fade
              moteColors[i * 3 + 1] = (m.rgb[1] / 255) * fade
              moteColors[i * 3 + 2] = (m.rgb[2] / 255) * fade
            }
          } else {
            motePositions[i * 3 + 2] = -999
          }
        }
        moteGeometry.attributes.position.needsUpdate = true
        moteGeometry.attributes.color.needsUpdate = true
        moteMaterial.opacity = activeCount > 0 ? 0.65 * transformFade : Math.max(0, moteMaterial.opacity - dt * 1.4)

        // Completion light sweep, glowing connection nodes & delicate particles along lines
        if (!reducedMotion && allDone) {
          if (allJoinedAt === null) allJoinedAt = elapsedSeconds
          const sinceAll = elapsedSeconds - allJoinedAt

          if (sinceAll < 1.35 && !transforming) {
            const sweepT = sinceAll / 1.35
            shimmerLight.position.set(-4 + sweepT * 8, 2 - sweepT * 3, 4.5)
            shimmerLight.intensity = Math.sin(sweepT * Math.PI) * 3.1
          } else {
            shimmerLight.intensity = 0
          }

          const nodePresence = clamp01(sinceAll / 0.65) * transformFade
          connectionNodes.forEach(({ core, halo, phase }) => {
            const breathe = 0.5 + 0.5 * Math.sin(elapsedSeconds * 2.1 + phase)
            core.material.opacity = nodePresence * (0.58 + 0.25 * breathe)
            halo.material.opacity = nodePresence * (0.28 + 0.2 * breathe)
            const s = 0.28 + 0.1 * breathe
            halo.scale.set(s, s, 1)
          })

          const travelerPresence = clamp01((sinceAll - 0.12) / 0.6) * transformFade
          lineTravelers.forEach(({ line, speed, phase, sprite, dot, size }) => {
            const t = (elapsedSeconds * speed + phase) % 1
            const portraitCount = line.segmentCount - line.joinSegment
            const idxFloat = line.joinSegment + t * portraitCount
            const idxA = Math.min(line.segmentCount, Math.floor(idxFloat))
            const idxB = Math.min(line.segmentCount, idxA + 1)
            const frac = idxFloat - idxA
            const pos = line.points[idxA].clone().lerp(line.points[idxB], frac)
            pos.z += 0.03

            const edgeFade = Math.sin(t * Math.PI)
            sprite.position.copy(pos)
            dot.position.copy(pos)
            sprite.material.opacity = travelerPresence * edgeFade * 0.7
            dot.material.opacity = travelerPresence * edgeFade * 0.85
            sprite.scale.setScalar(size * (0.9 + edgeFade * 0.35))
          })
        } else if (reducedMotion) {
          connectionNodes.forEach(({ core, halo }) => {
            core.material.opacity = 0.68 * transformFade
            halo.material.opacity = 0.32 * transformFade
          })
        }

        if (!reducedMotion) {
          const targetRotY = transforming ? 0 : pointer.x * 0.13
          const targetRotX = transforming ? 0 : -pointer.y * 0.1
          const targetPosY = transforming ? 0 : Math.sin(now * 0.0012) * 0.024
          const settleScale = allDone && !transforming
            ? 1 + Math.sin(elapsedSeconds * 1.35) * 0.0045
            : 1

          drawing.scale.setScalar(settleScale)
          drawing.rotation.y += (targetRotY - drawing.rotation.y) * (transforming ? 0.18 : 0.04)
          drawing.rotation.x += (targetRotX - drawing.rotation.x) * (transforming ? 0.18 : 0.04)
          drawing.position.y += (targetPosY - drawing.position.y) * (transforming ? 0.18 : 0.12)
          frameId = window.requestAnimationFrame(render)
        }
        renderer.render(scene, camera)
      }

      render()
    }).catch((error) => {
      console.error('The 3D portrait connections could not be loaded.', error)
    })

    return () => {
      disposed = true
      if (frameId) window.cancelAnimationFrame(frameId)
      resizeObserver?.disconnect()
      if (handlePointerMove) {
        openingEl.removeEventListener('pointermove', handlePointerMove)
      }
      openingEl.classList.remove('has-webgl')
      glowTexture?.dispose()
      drawing?.traverse((object) => {
        if (object.geometry) object.geometry.dispose()
        if (object.material) object.material.dispose()
      })
      renderer?.dispose()
    }
  }, [reducedMotion, openingRef, anchorRef, svgRef])

  return <canvas ref={canvasRef} className="three-portrait-full" aria-hidden="true" />
}

const NAME_LINES = [
  { key: 'first', text: 'AMIRTHA', accent: false },
  { key: 'last', text: 'VARSHINI N J', accent: true },
]

function EditorialNameReveal({ isVisible, isTransforming, reducedMotion }) {
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reducedMotion ? 0 : 0.032,
        delayChildren: reducedMotion ? 0 : 0.04,
      },
    },
    exiting: {
      opacity: 0,
      y: -22,
      transition: { duration: reducedMotion ? 0.01 : 0.52, ease: [0.22, 1, 0.36, 1] },
    },
  }

  const charVariants = {
    hidden: { opacity: 0, y: '108%' },
    visible: {
      opacity: 1,
      y: '0%',
      transition: {
        duration: reducedMotion ? 0.01 : 0.82,
        ease: [0.19, 1, 0.22, 1],
      },
    },
  }

  const state = isTransforming ? 'exiting' : isVisible ? 'visible' : 'hidden'

  return (
    <motion.h1
      className="editorial-name-title"
      aria-label="AMIRTHA VARSHINI N J"
      variants={containerVariants}
      initial="hidden"
      animate={state}
    >
      {NAME_LINES.map((line) => (
        <span className="editorial-name-line" key={line.key} aria-hidden="true">
          {line.text.split(' ').map((word, wordIndex, words) => (
            <span
              className={`editorial-name-word${line.accent && word.length <= 1 ? ' is-initial' : ''}`}
              key={`${line.key}-${word}-${wordIndex}`}
            >
              {Array.from(word).map((char, charIndex) => (
                <span className="editorial-char-mask" key={`${word}-${charIndex}`}>
                  <motion.span className="editorial-char" variants={charVariants}>
                    {char}
                  </motion.span>
                </span>
              ))}
              {wordIndex < words.length - 1 && (
                <span className="editorial-char-space">&nbsp;</span>
              )}
            </span>
          ))}
        </span>
      ))}
    </motion.h1>
  )
}

function CinematicTransitionLayer({
  openingRef,
  anchorRef,
  isTransforming,
  fastExit,
  reducedMotion,
  onComplete,
}) {
  const [viewport, setViewport] = useState({ w: 1440, h: 900, ax: 160, ay: 120, scale: 0.72 })
  const maskCircleRef = useRef(null)
  const maskPathRefs = useRef([])
  const flowLineRefs = useRef([])
  const harmonicRefs = useRef([])
  const portraitGhostRef = useRef(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useLayoutEffect(() => {
    const openingEl = openingRef.current
    const anchorEl = anchorRef.current
    if (!openingEl || !anchorEl) return undefined

    let rafId
    const measure = () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      rafId = window.requestAnimationFrame(() => {
        rafId = undefined
        const openingRect = openingEl.getBoundingClientRect()
        const anchorRect = anchorEl.getBoundingClientRect()
        if (!openingRect.width || !openingRect.height || !anchorRect.width) return
        setViewport({
          w: openingRect.width,
          h: openingRect.height,
          ax: anchorRect.left - openingRect.left,
          ay: anchorRect.top - openingRect.top,
          scale: anchorRect.width / 768,
        })
      })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(openingEl)
    observer.observe(anchorEl)
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [openingRef, anchorRef])

  useEffect(() => {
    if (!isTransforming) return undefined

    if (reducedMotion) {
      onCompleteRef.current?.()
      return undefined
    }

    const speed = fastExit ? 0.34 : 1
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onCompleteRef.current?.()
        },
      })

      // Subtle handoff from 3D portrait into expanding SVG vectors
      if (portraitGhostRef.current) {
        tl.fromTo(
          portraitGhostRef.current,
          { opacity: 0.75 },
          { opacity: 0, duration: 0.65 * speed, ease: 'power2.out' },
          0,
        )
      }

      // 1. Visible flowing technical lines extending outward from facial nodes
      flowLineRefs.current.forEach((pathEl, index) => {
        if (!pathEl) return
        const flow = OUTWARD_FLOW_PATHS[index]
        const delay = (flow?.delay ?? 0) * speed
        tl.fromTo(
          pathEl,
          { strokeDashoffset: 1, opacity: 0 },
          {
            strokeDashoffset: 0,
            opacity: 0.92,
            duration: 1.05 * speed,
            ease: 'power3.inOut',
          },
          0.04 * speed + delay,
        )
        tl.to(
          pathEl,
          {
            opacity: 0,
            duration: 0.55 * speed,
            ease: 'power2.out',
          },
          1.15 * speed + delay * 0.5,
        )
      })

      // 2. Soft harmonic arcs echoing across the frame
      harmonicRefs.current.forEach((arcEl, index) => {
        if (!arcEl) return
        const arc = OUTWARD_HARMONIC_ARCS[index]
        const delay = (arc?.delay ?? 0.1) * speed
        tl.fromTo(
          arcEl,
          { strokeDashoffset: 1, opacity: 0 },
          {
            strokeDashoffset: 0,
            opacity: 0.72,
            duration: 1.15 * speed,
            ease: 'power2.inOut',
          },
          0.12 * speed + delay,
        )
        tl.to(
          arcEl,
          {
            opacity: 0,
            duration: 0.5 * speed,
            ease: 'power2.out',
          },
          1.22 * speed,
        )
      })

      // 3. Expanding mask channels along the flowing lines to reveal the portfolio underneath
      maskPathRefs.current.forEach((maskPathEl, index) => {
        if (!maskPathEl) return
        const flow = OUTWARD_FLOW_PATHS[index]
        const delay = (flow?.delay ?? 0) * speed
        tl.fromTo(
          maskPathEl,
          { strokeDashoffset: 1, strokeWidth: 26 },
          {
            strokeDashoffset: 0,
            strokeWidth: (flow?.maskWidth ?? 360) * 2.1,
            duration: 1.25 * speed,
            ease: 'power2.inOut',
          },
          0.12 * speed + delay,
        )
      })

      if (maskCircleRef.current) {
        const maxRadius = Math.hypot(viewport.w, viewport.h) / Math.max(viewport.scale, 0.25) + 420
        tl.fromTo(
          maskCircleRef.current,
          { attr: { r: 0 } },
          {
            attr: { r: maxRadius },
            duration: 1.18 * speed,
            ease: 'power3.inOut',
          },
          0.48 * speed,
        )
      }

      tl.fromTo(
        '.dimensional-portal-layer',
        { opacity: 0, scale: 0.78 },
        { opacity: 1, scale: 1, duration: 0.48 * speed, ease: 'power3.out' },
        0.04 * speed,
      )
      tl.to(
        '.dimensional-portal-layer',
        { opacity: 0, scale: 1.48, duration: 0.52 * speed, ease: 'power3.in' },
        2.95 * speed,
      )
      tl.to({}, { duration: 0.52 * speed }, 2.95 * speed)
    })

    return () => ctx.revert()
  }, [isTransforming, fastExit, reducedMotion, viewport.w, viewport.h, viewport.scale])

  const anchorTransform = useMemo(
    () => `translate(${viewport.ax.toFixed(2)}, ${viewport.ay.toFixed(2)}) scale(${viewport.scale.toFixed(5)})`,
    [viewport.ax, viewport.ay, viewport.scale],
  )

  return (
    <svg
      className="opening-veil-svg"
      viewBox={`0 0 ${viewport.w} ${viewport.h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="opening-veil-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e9e9df" />
          <stop offset="64%" stopColor="#f2eee7" />
          <stop offset="100%" stopColor="#eee9e3" />
        </linearGradient>

        <radialGradient id="opening-veil-blush" cx="54%" cy="76%" r="48%">
          <stop offset="0%" stopColor="rgba(195, 129, 96, 0.14)" />
          <stop offset="100%" stopColor="rgba(195, 129, 96, 0)" />
        </radialGradient>

        <radialGradient id="opening-veil-lavender" cx="30%" cy="44%" r="45%">
          <stop offset="0%" stopColor="rgba(201, 196, 216, 0.22)" />
          <stop offset="100%" stopColor="rgba(201, 196, 216, 0)" />
        </radialGradient>

        <pattern id="opening-veil-grain" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M 0 3.5 H 8" stroke="rgba(53, 56, 59, 0.015)" strokeWidth="1" />
          <path d="M 7.5 0 V 8" stroke="rgba(53, 56, 59, 0.012)" strokeWidth="1" />
        </pattern>

        <mask id="portfolio-reveal-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={viewport.w} height={viewport.h}>
          <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="white" />
          <g transform={anchorTransform}>
            {OUTWARD_FLOW_PATHS.map((flow, index) => (
              <path
                key={`mask-${flow.id}`}
                ref={(el) => { maskPathRefs.current[index] = el }}
                d={flow.d}
                fill="none"
                stroke="black"
                strokeWidth="24"
                strokeLinecap="round"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset="1"
              />
            ))}
            <circle
              ref={maskCircleRef}
              cx="384"
              cy="390"
              r="0"
              fill="black"
            />
          </g>
        </mask>
      </defs>

      {/* Masked warm ivory veil that opens along the flowing portrait patterns */}
      <g mask="url(#portfolio-reveal-mask)">
        <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="url(#opening-veil-bg)" />
        <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="url(#opening-veil-lavender)" />
        <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="url(#opening-veil-blush)" />
        <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="url(#opening-veil-grain)" />
        {viewport.w > 48 && viewport.h > 48 && (
          <rect
            x={viewport.w <= 560 ? 12 : 24}
            y={viewport.w <= 560 ? 12 : 24}
            width={viewport.w - (viewport.w <= 560 ? 24 : 48)}
            height={viewport.h - (viewport.w <= 560 ? 24 : 48)}
            fill="none"
            stroke="rgba(53, 56, 59, 0.11)"
            strokeWidth="1"
          />
        )}
      </g>

      {/* Visible flowing ribbons sweeping outward toward the screen edges */}
      {isTransforming && (
        <g transform={anchorTransform} className="outward-flow-group">
          <g ref={portraitGhostRef} opacity="0">
            {PORTRAIT_STROKES.map((stroke) => (
              <path
                key={`ghost-${stroke.id}`}
                d={stroke.portraitD}
                fill="none"
                stroke={PORTRAIT_PALETTE.charcoal}
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {OUTWARD_HARMONIC_ARCS.map((arc, index) => (
            <path
              key={arc.id}
              ref={(el) => { harmonicRefs.current[index] = el }}
              d={arc.d}
              fill="none"
              stroke={arc.color}
              strokeWidth="1.35"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="1"
              opacity="0"
            />
          ))}

          {OUTWARD_FLOW_PATHS.map((flow, index) => (
            <path
              key={flow.id}
              ref={(el) => { flowLineRefs.current[index] = el }}
              d={flow.d}
              fill="none"
              stroke={flow.color}
              strokeWidth={flow.strokeWidth}
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="1"
              opacity="0"
            />
          ))}
        </g>
      )}
    </svg>
  )
}

export function OpeningSequence({
  isTransforming,
  fastExit,
  onStartTransform,
  onSkip,
  onTransformComplete,
}) {
  const reducedMotion = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const openingRef = useRef(null)
  const anchorRef = useRef(null)
  const svgRef = useRef(null)

  const [portraitSettled, setPortraitSettled] = useState(reducedMotion)
  const [identityVisible, setIdentityVisible] = useState(reducedMotion)

  useEffect(() => {
    if (reducedMotion || isTransforming) return undefined

    const settleTimer = window.setTimeout(() => {
      setPortraitSettled(true)
    }, 2800)

    const identityTimer = window.setTimeout(() => {
      setIdentityVisible(true)
    }, 3650)

    const autoTransformTimer = window.setTimeout(() => {
      onStartTransform()
    }, 7650)

    return () => {
      window.clearTimeout(settleTimer)
      window.clearTimeout(identityTimer)
      window.clearTimeout(autoTransformTimer)
    }
  }, [reducedMotion, isTransforming, onStartTransform])

  const descriptorState = isTransforming
    ? 'exiting'
    : identityVisible
      ? 'visible'
      : 'hidden'

  return (
    <section
      ref={openingRef}
      className={`opening${portraitSettled ? ' is-settled' : ''}${isTransforming ? ' is-transforming' : ''}`}
      aria-label="Opening portrait and introduction of Amirtha Varshini N J"
    >
      <CinematicTransitionLayer
        openingRef={openingRef}
        anchorRef={anchorRef}
        isTransforming={isTransforming}
        fastExit={fastExit}
        reducedMotion={reducedMotion}
        onComplete={onTransformComplete}
      />

      <DimensionalPortal
        isTransforming={isTransforming}
        fastExit={fastExit}
        reducedMotion={reducedMotion}
      />

      <div className="opening-aura" aria-hidden="true" />

      <ThreeLineArt
        reducedMotion={reducedMotion}
        isTransforming={isTransforming}
        openingRef={openingRef}
        anchorRef={anchorRef}
        svgRef={svgRef}
      />

      <motion.button
        className="skip-button"
        type="button"
        onClick={onSkip}
        autoFocus
        animate={{ opacity: isTransforming ? 0 : 1 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.3 }}
      >
        Skip <span aria-hidden="true">ESC</span>
      </motion.button>

      <div className="portrait-stage">
        <div ref={anchorRef} className="portrait-stage-anchor">
          <svg
            ref={svgRef}
            className="portrait-art"
            viewBox="0 0 768 768"
            role="img"
            aria-label="Continuous technical-line portrait illustration"
          >
            <g className="art-lines">
              {PORTRAIT_STROKES.map((stroke) => (
                <path
                  key={stroke.id}
                  className="art-line"
                  pathLength="1"
                  style={{
                    '--draw-delay': `${stroke.delay}s`,
                    '--draw-duration': `${stroke.duration}s`,
                  }}
                  d={stroke.portraitD}
                />
              ))}
            </g>

            {/* Fallback glowing connection nodes when WebGL is inactive */}
            <g className="svg-connection-nodes" aria-hidden="true">
              {PORTRAIT_NODES.map((node, index) => (
                <g key={node.id} style={{ '--node-delay': `${2.65 + index * 0.06}s` }}>
                  <circle
                    className="svg-node-halo"
                    cx={node.x}
                    cy={node.y}
                    r={node.radius * 2.4}
                    fill={node.color}
                  />
                  <circle
                    className="svg-node-core"
                    cx={node.x}
                    cy={node.y}
                    r={node.radius * 0.85}
                    fill={node.color}
                  />
                </g>
              ))}
            </g>
          </svg>
        </div>
      </div>

      <div className="opening-copy">
        <motion.div
          className="opening-rule-bridge"
          aria-hidden="true"
          initial={{ scaleX: reducedMotion ? 1 : 0, opacity: reducedMotion ? 1 : 0 }}
          animate={
            isTransforming
              ? { scaleX: 0, opacity: 0 }
              : identityVisible
                ? { scaleX: 1, opacity: 1 }
                : { scaleX: 0, opacity: 0 }
          }
          transition={{ duration: reducedMotion ? 0.01 : 0.72, ease: [0.16, 1, 0.3, 1] }}
        />

        <EditorialNameReveal
          isVisible={identityVisible}
          isTransforming={isTransforming}
          reducedMotion={reducedMotion}
        />

        <motion.div
          className="opening-descriptor"
          initial="hidden"
          animate={descriptorState}
          variants={{
            hidden: { opacity: 0, y: 18 },
            visible: {
              opacity: 1,
              y: 0,
              transition: {
                duration: reducedMotion ? 0.01 : 0.85,
                delay: reducedMotion ? 0 : 0.42,
                ease: [0.22, 1, 0.36, 1],
              },
            },
            exiting: {
              opacity: 0,
              y: -14,
              transition: { duration: reducedMotion ? 0.01 : 0.42, ease: [0.22, 1, 0.36, 1] },
            },
          }}
        >
          <p className="descriptor-statement">
            Leading with ideas. Speaking with purpose. Building with technology.
          </p>
          <p className="descriptor-roles">
            LEADER · PUBLIC SPEAKER · WEB DEVELOPER · DEVOPS ENTHUSIAST
          </p>

          <button
            className="explore-button"
            type="button"
            onClick={onStartTransform}
          >
            Enter portfolio <span aria-hidden="true">↓</span>
          </button>
        </motion.div>
      </div>
    </section>
  )
}
