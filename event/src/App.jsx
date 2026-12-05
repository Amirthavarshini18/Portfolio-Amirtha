import { useEffect, useRef, useState } from 'react'
import './App.css'

const navigation = [
  ['The Person', '#person'],
  ['The Curious Mind', '#mind'],
  ['The Work', '#work'],
  ['Beyond', '#beyond'],
  ['Universe', '#universe'],
  ['Connect', '#connect'],
]

function App() {
  const [isOpening, setIsOpening] = useState(true)

  useEffect(() => {
    if (!isOpening) return undefined

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const timer = mediaQuery.matches
      ? undefined
      : window.setTimeout(() => setIsOpening(false), 9000)
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpening(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      if (timer !== undefined) window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpening])

  return (
    <>
      {isOpening && <OpeningSequence onEnter={() => setIsOpening(false)} />}

      <main
        className="phase-one-shell"
        aria-label="Amirtha Varshini N J portfolio"
        inert={isOpening}
      >
        <header className="site-header">
          <a className="brand-mark" href="#top" aria-label="Go to the top">
            <span>AV</span>
            <small>N J</small>
          </a>
          <nav className="site-nav" aria-label="Primary navigation">
            {navigation.map(([label, href]) => (
              <a href={href} key={href}>{label}</a>
            ))}
          </nav>
        </header>

        <section className="shell-content" id="top" aria-labelledby="portfolio-title">
          <p className="shell-kicker">Amirtha Varshini N J / Identity 001</p>
          <h1 id="portfolio-title">
            A world shaped by
            <em>curiosity.</em>
          </h1>
        </section>

        {navigation.map(([label], index) => (
          <section
            className="anchor-section"
            id={['person', 'mind', 'work', 'beyond', 'universe', 'connect'][index]}
            key={label}
            aria-labelledby={`section-${index}`}
          >
            <p>0{index + 1} / {label}</p>
            <h2 id={`section-${index}`}>{label}</h2>
          </section>
        ))}
      </main>
    </>
  )
}

function ThreeLineArt({ reducedMotion }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    let disposed = false
    let frameId
    let resizeObserver
    let renderer
    let drawing
    let handlePointerMove
    const animationStart = performance.now()

    import('three').then((THREE) => {
      if (disposed) return

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
      camera.position.z = 12

      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
      } catch (error) {
        console.error('The 3D line-art layer could not be initialized.', error)
        return
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      renderer.setClearColor(0x000000, 0)
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.1
      scene.add(new THREE.AmbientLight(0xfff8ef, 1.35))

      const keyLight = new THREE.DirectionalLight(0xfff2e5, 2.8)
      keyLight.position.set(-3, 4, 8)
      scene.add(keyLight)

      const fillLight = new THREE.DirectionalLight(0xa8bbc8, 1.2)
      fillLight.position.set(4, -2, 6)
      scene.add(fillLight)

      drawing = new THREE.Group()
      scene.add(drawing)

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

      const stage = canvas.parentElement
      const paths = Array.from(
        stage.querySelectorAll('.portrait-art .art-line'),
      )
      const radialSegments = 8
      const lines = paths.map((path, index) => {
        const length = path.getTotalLength()
        const segmentCount = Math.max(100, Math.ceil(length / 2))
        const points = []

        for (let pointIndex = 0; pointIndex <= segmentCount; pointIndex += 1) {
          const point = path.getPointAtLength((length * pointIndex) / segmentCount)
          const depthX = (point.x - 384) / 190
          const depthY = (point.y - 380) / 250
          const raisedCenter = Math.max(0, 1 - ((depthX ** 2 + depthY ** 2) / 2))
          points.push(new THREE.Vector3(
            (point.x - 384) / 100,
            (384 - point.y) / 100,
            0.02 + index * 0.012 + raisedCenter * 0.18,
          ))
        }

        const shadowGeometry = createTubeGeometry(points, segmentCount, 0.032)
        const geometry = createTubeGeometry(points, segmentCount, 0.02)
        const shadowMaterial = new THREE.MeshBasicMaterial({
          color: 0x71665d,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
        })
        const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial)
        shadow.position.set(0.035, -0.035, -0.04)
        drawing.add(shadow)

        const material = new THREE.MeshPhysicalMaterial({
          color: 0x2a2826,
          roughness: 0.2,
          metalness: 0.06,
          clearcoat: 0.7,
          clearcoatRoughness: 0.12,
        })
        drawing.add(new THREE.Mesh(geometry, material))
        return {
          geometry,
          shadowGeometry,
          segmentCount,
          delay: Number.parseFloat(path.dataset.drawDelay || '0'),
          duration: Number.parseFloat(path.dataset.drawDuration || '1.6'),
        }
      })

      const resize = () => {
        const rect = canvas.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const aspect = rect.width / rect.height
        camera.aspect = aspect
        camera.updateProjectionMatrix()
        renderer.setSize(rect.width, rect.height, false)
      }

      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(canvas)
      resize()

      stage.classList.add('has-webgl')
      const pointer = { x: 0, y: 0 }
      handlePointerMove = (event) => {
        const rect = stage.getBoundingClientRect()
        pointer.x = (event.clientX - rect.left) / rect.width - 0.5
        pointer.y = (event.clientY - rect.top) / rect.height - 0.5
      }
      stage.addEventListener('pointermove', handlePointerMove)

      const render = (time = 0) => {
        lines.forEach(({ geometry, shadowGeometry, segmentCount, delay, duration }) => {
          const elapsedSeconds = reducedMotion
            ? 10
            : (performance.now() - animationStart) / 1000
          const progress = Math.min(
            Math.max((elapsedSeconds - delay) / duration, 0),
            1,
          )
          const drawnTriangles = Math.floor(segmentCount * progress) * radialSegments * 6
          geometry.setDrawRange(0, drawnTriangles)
          shadowGeometry.setDrawRange(0, drawnTriangles)
        })

        if (!reducedMotion) {
          drawing.rotation.y += (pointer.x * 0.11 - drawing.rotation.y) * 0.035
          drawing.rotation.x += (-pointer.y * 0.09 - drawing.rotation.x) * 0.035
          drawing.position.y = Math.sin(time * 0.00035) * 0.012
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
        canvas.parentElement.removeEventListener('pointermove', handlePointerMove)
      }
      canvas.parentElement?.classList.remove('has-webgl')
      drawing?.traverse((object) => {
        if (object.geometry) object.geometry.dispose()
        if (object.material) object.material.dispose()
      })
      renderer?.dispose()
    }
  }, [reducedMotion])

  return <canvas ref={canvasRef} className="three-portrait" aria-hidden="true" />
}

function OpeningSequence({ onEnter }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <section className="opening" aria-label="HER, IN PROGRESS opening">
      <div className="opening-grain" aria-hidden="true" />
      <button className="skip-button" type="button" onClick={onEnter} autoFocus>
        Skip <span aria-hidden="true">ESC</span>
      </button>

      <div className="portrait-stage">
        <ThreeLineArt reducedMotion={reducedMotion} />
        <svg
          className="portrait-art"
          viewBox="0 0 768 768"
          role="presentation"
          aria-hidden="true"
        >
          <g className="art-lines">
            <path
              className="art-line face-outline"
              data-draw-delay="0.25"
              data-draw-duration="2.5"
              pathLength="1"
              style={{ '--draw-delay': '0.25s', '--draw-duration': '2.5s' }}
              d="M199 302C192 332 197 371 212 408C230 455 258 501 295 541C328 575 365 604 400 615C437 626 471 612 495 586C519 560 531 523 528 486C526 449 513 418 499 394"
            />
            <path
              className="art-line brow-loop"
              data-draw-delay="0.45"
              data-draw-duration="1.55"
              pathLength="1"
              style={{ '--draw-delay': '0.45s', '--draw-duration': '1.55s' }}
              d="M211 272C225 247 257 232 288 232C318 232 341 249 350 276C356 294 353 316 342 329C333 340 318 341 306 334C291 326 278 326 262 331C242 337 222 328 211 317C204 309 205 299 211 292"
            />
            <path
              className="art-line"
              data-draw-delay="0.8"
              data-draw-duration="1.15"
              pathLength="1"
              style={{ '--draw-delay': '0.8s', '--draw-duration': '1.15s' }}
              d="M200 302C216 286 234 281 253 286C270 290 282 300 301 301C319 302 334 292 348 292"
            />
            <path
              className="art-line right-loop"
              data-draw-delay="0.7"
              data-draw-duration="1.8"
              pathLength="1"
              style={{ '--draw-delay': '0.7s', '--draw-duration': '1.8s' }}
              d="M421 169C405 151 412 139 430 143C461 149 493 193 510 241C526 284 527 326 500 362C480 347 462 319 447 288C430 253 418 215 416 188C415 178 417 172 421 169Z"
            />
            <path
              className="art-line"
              data-draw-delay="1.5"
              data-draw-duration="1.1"
              pathLength="1"
              style={{ '--draw-delay': '1.5s', '--draw-duration': '1.1s' }}
              d="M500 362C512 358 520 346 531 350C543 355 539 370 529 379C520 387 509 386 503 379C497 372 500 365 507 362C514 359 520 365 518 371C513 384 510 400 510 418C511 444 514 468 509 489"
            />
            <path
              className="art-line"
              data-draw-delay="2"
              data-draw-duration="1.15"
              pathLength="1"
              style={{ '--draw-delay': '2s', '--draw-duration': '1.15s' }}
              d="M351 428C342 422 343 412 351 407C361 400 372 407 377 417C383 430 393 438 401 431C410 424 407 411 399 408C390 404 382 411 382 422C381 438 395 450 415 463"
            />
            <path
              className="art-line"
              data-draw-delay="2.45"
              data-draw-duration="1.25"
              pathLength="1"
              style={{ '--draw-delay': '2.45s', '--draw-duration': '1.25s' }}
              d="M323 494C340 487 355 469 371 469C386 469 393 487 406 487C419 487 431 472 443 475C452 478 445 486 438 491C420 502 402 507 383 503C359 499 340 502 323 494Z"
            />
            <path
              className="art-line"
              data-draw-delay="2.8"
              data-draw-duration="0.95"
              pathLength="1"
              style={{ '--draw-delay': '2.8s', '--draw-duration': '0.95s' }}
              d="M326 495C342 501 357 488 373 489C390 490 400 499 416 494C428 491 438 486 443 482M326 500C345 512 373 535 402 534C427 533 444 510 448 489"
            />
          </g>
        </svg>
      </div>

      <div className="opening-copy">
        <p className="opening-index">
          <span>Identity study</span>
          <span>001 / ongoing</span>
        </p>
        <p className="name-reveal">AMIRTHA VARSHINI <span>N J</span></p>
        <h1>
          <span>HER,</span>
          <span>IN PROGRESS.</span>
        </h1>
        <p className="supporting-line">Part human. Part curiosity. Always becoming.</p>
        <button className="explore-button" type="button" onClick={onEnter}>
          Explore <span aria-hidden="true">↓</span>
        </button>
      </div>
    </section>
  )
}

export default App
