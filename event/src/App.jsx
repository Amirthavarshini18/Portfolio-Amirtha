import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import { PORTRAIT_STROKES } from './portraitStrokes'
import {
  BeyondSection,
  ContactSection,
  MindSection,
  ProjectsSection,
  UniverseSection,
} from './PortfolioSections'

const navigation = [
  { id: 'person', label: 'The Person', shortLabel: 'Person', title: 'The Person Behind the Pixels' },
  { id: 'mind', label: 'The Curious Mind', shortLabel: 'Curious Mind', title: 'The Curious Mind' },
  { id: 'work', label: 'The Work', shortLabel: 'The Work', title: "Things I've Brought to Life" },
  { id: 'beyond', label: 'Beyond', shortLabel: 'Beyond', title: 'Beyond the Screen' },
  { id: 'universe', label: 'Universe', shortLabel: 'Universe', title: 'My Little Universe' },
  { id: 'connect', label: 'Connect', shortLabel: 'Connect', title: "Let's Connect" },
]

const personalityTraits = [
  {
    id: 'curious',
    number: '01',
    label: 'curious',
    detail: 'I like following the why beneath a question. Learning something new often becomes the beginning of my next idea.',
  },
  {
    id: 'creator',
    number: '02',
    label: 'creator',
    detail: 'I learn by making: mixing imagination with technology, then shaping the details until an idea feels real.',
  },
  {
    id: 'leader',
    number: '03',
    label: 'leader',
    detail: 'People bring out my best. I value listening, connecting perspectives and helping a shared idea move forward.',
  },
  {
    id: 'dreamer',
    number: '04',
    label: 'dreamer',
    detail: 'I keep ambitious goals close and make them feel possible by turning them into the next small, concrete step.',
  },
]

const EXIT_TRANSITION_MS = 750
const AUTO_ENTER_MS = 11500

const easeInOutQuint = (t) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - ((-2 * t + 2) ** 5) / 2

const easeOutCubic = (t) => 1 - (1 - t) ** 3

const clamp01 = (v) => Math.min(Math.max(v, 0), 1)

function App() {
  const [isOpening, setIsOpening] = useState(true)
  const [isExiting, setIsExiting] = useState(false)
  const [openingKey, setOpeningKey] = useState(0)
  const [activeSection, setActiveSection] = useState('top')
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const [discoveredItems, setDiscoveredItems] = useState([])
  const [keyboardNoteOpen, setKeyboardNoteOpen] = useState(false)
  const exitTimerRef = useRef(undefined)
  const navToggleRef = useRef(null)

  const recordDiscovery = useCallback((item) => {
    setDiscoveredItems((items) => items.includes(item) ? items : [...items, item])
  }, [])

  const beginEnter = useCallback(() => {
    setIsExiting((alreadyExiting) => {
      if (alreadyExiting) return true
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reducedMotion) {
        setIsOpening(false)
        return false
      }
      exitTimerRef.current = window.setTimeout(() => {
        setIsOpening(false)
        setIsExiting(false)
      }, EXIT_TRANSITION_MS)
      return true
    })
  }, [])

  const replayOpening = useCallback(() => {
    if (exitTimerRef.current !== undefined) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = undefined
    }
    setIsExiting(false)
    setOpeningKey((k) => k + 1)
    setIsOpening(true)
  }, [])

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== undefined) {
        window.clearTimeout(exitTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!isOpening) return undefined

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const timer = mediaQuery.matches
      ? undefined
      : window.setTimeout(beginEnter, AUTO_ENTER_MS)
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') beginEnter()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      if (timer !== undefined) window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpening, openingKey, beginEnter])

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('[data-page-section]'))
    let frameId

    const updatePagePosition = () => {
      if (frameId) return
      frameId = window.requestAnimationFrame(() => {
        frameId = undefined
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight
        const progress = scrollableHeight > 0
          ? Math.min(Math.max(Math.round((window.scrollY / scrollableHeight) * 100), 0), 100)
          : 0
        setScrollProgress(progress)

        const activeLine = window.innerHeight * 0.38
        let currentSection = 'top'
        sections.forEach((section) => {
          if (section.getBoundingClientRect().top <= activeLine) {
            currentSection = section.id
          }
        })
        setActiveSection(currentSection)
      })
    }

    window.addEventListener('scroll', updatePagePosition, { passive: true })
    window.addEventListener('resize', updatePagePosition)
    updatePagePosition()

    return () => {
      window.removeEventListener('scroll', updatePagePosition)
      window.removeEventListener('resize', updatePagePosition)
      if (frameId) window.cancelAnimationFrame(frameId)
    }
  }, [])

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll('[data-page-section]'))
    if (!('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver((entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry) => entry.target.classList.add('is-visible'))
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 })

    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isMobileNavOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setIsMobileNavOpen(false)
      navToggleRef.current?.focus()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMobileNavOpen])

  useEffect(() => {
    if (isOpening) return undefined
    const handleKeyDown = (event) => {
      const isQuestionMark = event.key === '?' || (event.shiftKey && event.key === '/')
      if (!isQuestionMark || event.altKey || event.ctrlKey || event.metaKey) return
      const target = event.target
      if (
        target instanceof HTMLElement
        && (target.isContentEditable || target.matches('input, textarea, select'))
      ) return
      event.preventDefault()
      setKeyboardNoteOpen(true)
      recordDiscovery('keyboard-note')
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpening, recordDiscovery])

  const activeLocation = navigation.find(({ id }) => id === activeSection)

  return (
    <>
      {isOpening && (
        <OpeningSequence
          key={openingKey}
          isExiting={isExiting}
          onEnter={beginEnter}
        />
      )}

      <div
        className={`phase-one-shell${isOpening && !isExiting ? ' is-behind-opening' : ''}`}
        inert={isOpening && !isExiting}
      >
        <a className="skip-to-content" href="#main-content">Skip to content</a>
        <header className="site-header">
          <a
            className="brand-mark"
            href="#top"
            aria-label="Go to the top"
            aria-current={activeSection === 'top' ? 'location' : undefined}
          >
            <span>AV</span>
            <small>N J</small>
            {activeSection === 'top' && <span className="brand-current-indicator" aria-hidden="true" />}
          </a>
          <p className="section-status" aria-live="polite">
            <span>NOW IN</span>
            <strong>{activeSection === 'top' ? 'Portfolio' : activeLocation?.shortLabel}</strong>
          </p>
          <button
            ref={navToggleRef}
            className="site-nav-toggle"
            type="button"
            aria-label={isMobileNavOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={isMobileNavOpen}
            aria-controls="primary-navigation"
            onClick={() => setIsMobileNavOpen((open) => !open)}
          >
            <span aria-hidden="true" className={isMobileNavOpen ? 'menu-icon is-open' : 'menu-icon'}>
              <span />
              <span />
            </span>
          </button>
          <nav
            id="primary-navigation"
            className={`site-nav${isMobileNavOpen ? ' is-open' : ''}`}
            aria-label="Primary navigation"
          >
            {navigation.map(({ id, label }) => (
              <a
                href={`#${id}`}
                key={id}
                aria-current={activeSection === id ? 'location' : undefined}
                onClick={() => {
                  setIsMobileNavOpen(false)
                  setActiveSection(id)
                  const heading = document.getElementById(id)?.querySelector('h2')
                  if (heading) {
                    window.requestAnimationFrame(() => heading.focus({ preventScroll: true }))
                  }
                }}
              >
                {label}
              </a>
            ))}
          </nav>
          <div
            className="reading-progress"
            role="progressbar"
            aria-label="Page reading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={scrollProgress}
          >
            <span style={{ transform: `scaleX(${scrollProgress / 100})` }} />
          </div>
        </header>

        <main className="site-content" id="main-content" tabIndex={-1} aria-label="Portfolio content">
          <section
            className="shell-content page-reveal is-visible"
            id="top"
            data-page-section
            aria-labelledby="portfolio-title"
          >
            <p className="shell-kicker">Amirtha Varshini N J / Identity 001</p>
            <h1 id="portfolio-title">
              A world shaped by
              <em>curiosity.</em>
            </h1>
            <button
              className="replay-intro-button"
              type="button"
              onClick={replayOpening}
            >
              Replay opening study <span aria-hidden="true">↺</span>
            </button>
          </section>

          {navigation.map(({ id, label, title }, index) => (
            <section
              className={`anchor-section page-reveal${id === 'person' ? ' anchor-section-person' : ''}`}
              id={id}
              key={id}
              data-page-section
              aria-labelledby={`section-${id}`}
            >
              <p>0{index + 1} / {label}</p>
              <h2 id={`section-${id}`} tabIndex={-1}>{title}</h2>
              {id === 'person' && (
                <PersonStory onDiscover={recordDiscovery} />
              )}
              {id === 'mind' && (
                <MindSection onDiscover={recordDiscovery} />
              )}
              {id === 'work' && (
                <ProjectsSection onDiscover={recordDiscovery} />
              )}
              {id === 'beyond' && (
                <BeyondSection onDiscover={recordDiscovery} />
              )}
              {id === 'universe' && (
                <UniverseSection onDiscover={recordDiscovery} />
              )}
              {id === 'connect' && (
                <ContactSection
                  navigation={navigation}
                  discoveredCount={discoveredItems.length}
                  keyboardNoteOpen={keyboardNoteOpen}
                  onDiscover={recordDiscovery}
                  onOpenKeyboardNote={() => {
                    setKeyboardNoteOpen(true)
                    recordDiscovery('keyboard-note')
                  }}
                  onCloseKeyboardNote={() => setKeyboardNoteOpen(false)}
                />
              )}
            </section>
          ))}
        </main>
      </div>
    </>
  )
}

function PersonStory({ onDiscover }) {
  const [activeTraitId, setActiveTraitId] = useState('curious')
  const activeTrait = personalityTraits.find(({ id }) => id === activeTraitId)

  const selectTrait = (id) => setActiveTraitId(id)

  return (
    <div className="person-story-layout">
      <div className="person-story-copy">
        <p className="person-story-kicker">A little about me</p>
        <p className="person-story-lede">
          I’m Amirtha—outgoing by nature, curious by instinct, and happiest when
          a good conversation turns into an idea we can bring to life.
        </p>
        <p className="person-story-body">
          People and technology inspire me in different ways: one opens up new
          perspectives, the other gives ideas room to grow. I love creating,
          learning alongside others, and working steadily toward ambitious
          things I haven’t figured out yet.
        </p>

        <div className="personality-explorer">
          <p className="personality-prompt" id="personality-prompt">
            Pick a word to learn a little more
          </p>
          <div className="personality-words" role="group" aria-labelledby="personality-prompt">
            {personalityTraits.map(({ id, number, label }) => (
              <button
                className={`personality-word${activeTraitId === id ? ' is-active' : ''}`}
                type="button"
                key={id}
                aria-pressed={activeTraitId === id}
                aria-controls="personality-detail"
                onMouseEnter={() => selectTrait(id)}
                onFocus={() => selectTrait(id)}
                onClick={() => {
                  selectTrait(id)
                  onDiscover(`trait-${id}`)
                }}
              >
                <span aria-hidden="true">{number}</span>
                {label}
              </button>
            ))}
          </div>

          <div
            className="personality-detail"
            id="personality-detail"
            aria-live="polite"
            aria-atomic="true"
          >
            <span>{activeTrait.number} / {activeTrait.label}</span>
            <p>{activeTrait.detail}</p>
          </div>
        </div>
      </div>

      <figure className="person-portrait-card">
        <div className="person-portrait-frame">
          <span className="portrait-annotation portrait-annotation-top" aria-hidden="true">
            PERSON / 001
          </span>
          <svg
            className="person-portrait-art"
            viewBox="130 95 510 570"
            role="img"
            aria-labelledby="person-portrait-title person-portrait-description"
          >
            <title id="person-portrait-title">Continuous-line portrait study</title>
            <desc id="person-portrait-description">
              An asymmetrical face drawn from connected dark lines, echoed from the opening portrait.
            </desc>
            <g>
              {PORTRAIT_STROKES.map((stroke, index) => (
                <path
                  className="person-portrait-stroke"
                  d={stroke.portraitD}
                  key={stroke.id}
                  pathLength="1"
                  style={{ '--stroke-delay': `${0.12 + index * 0.09}s` }}
                />
              ))}
            </g>
          </svg>
          <span className="portrait-annotation portrait-annotation-side" aria-hidden="true">
            HUMAN<br />IN PROGRESS
          </span>
          <span className="portrait-coordinate" aria-hidden="true">768 PX / VECTOR STUDY</span>
        </div>
        <figcaption className="person-portrait-caption">
          <span>ONE LINE / MANY DIRECTIONS</span>
          <span>STUDY 001 — AMIRTHA VARSHINI N J</span>
        </figcaption>
      </figure>
    </div>
  )
}

function createGlowTexture(THREE) {
  const size = 64
  const texCanvas = document.createElement('canvas')
  texCanvas.width = size
  texCanvas.height = size
  const ctx = texCanvas.getContext('2d')
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255, 244, 230, 1)')
  grad.addColorStop(0.28, 'rgba(218, 152, 112, 0.85)')
  grad.addColorStop(0.65, 'rgba(195, 129, 96, 0.25)')
  grad.addColorStop(1, 'rgba(195, 129, 96, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(texCanvas)
  texture.needsUpdate = true
  return texture
}

function ThreeLineArt({ reducedMotion, openingRef, anchorRef, svgRef }) {
  const canvasRef = useRef(null)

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
          const p = samplePathEl.getPointAtLength((len * i) / count)
          pts.push(p)
        }
        return { pts, len }
      }

      const toWorldPoint = (svgX, svgY, index, isLead = false, leadT = 1) => {
        const depthX = (svgX - 384) / 195
        const depthY = (svgY - 380) / 255
        const raisedCenter = Math.max(0, 1 - (depthX ** 2 + depthY ** 2) / 2.2)
        const baseZ = 0.02 + index * 0.011 + raisedCenter * 0.2
        // Offscreen lead-ins sweep in slightly forward in Z before landing seamlessly on the portrait plane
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
        const joinRatio = joinSegment / segmentCount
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
        })
        drawing.add(new THREE.Mesh(geometry, material))

        // Glowing nib tip + soft halo sprite riding at the leading head of each drawing stroke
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

        // Junction burst ring when stroke locks into the portrait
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
          points,
          segmentCount,
          joinSegment,
          joinRatio,
          delay: stroke.delay,
          duration: stroke.duration,
          nibSprite,
          nibCore,
          burstRing,
          joinedAt: null,
        }
      })

      // Pooled particle motes shed by active drawing heads
      const MAX_MOTES = 180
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
        maxLife: 0.6,
      }))
      let moteCursor = 0

      const moteGeometry = new THREE.BufferGeometry()
      moteGeometry.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
      moteGeometry.setAttribute('color', new THREE.BufferAttribute(moteColors, 3))
      const moteMaterial = new THREE.PointsMaterial({
        map: glowTexture,
        size: 0.14,
        transparent: true,
        opacity: 0.72,
        vertexColors: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      })
      const motes = new THREE.Points(moteGeometry, moteMaterial)
      drawing.add(motes)

      const spawnMote = (pos) => {
        const m = moteData[moteCursor]
        moteCursor = (moteCursor + 1) % MAX_MOTES
        m.x = pos.x + (Math.random() - 0.5) * 0.04
        m.y = pos.y + (Math.random() - 0.5) * 0.04
        m.z = pos.z + 0.02
        m.vx = (Math.random() - 0.5) * 0.24
        m.vy = (Math.random() - 0.35) * 0.24
        m.life = 0.001
        m.maxLife = 0.42 + Math.random() * 0.28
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

      const render = (now = performance.now()) => {
        const dt = Math.min((now - prevNow) / 1000, 0.05)
        prevNow = now
        const elapsedSeconds = reducedMotion
          ? 20
          : (now - animationStart) / 1000

        let activeCount = 0
        let allDone = true

        lines.forEach((line) => {
          const {
            geometry,
            shadowGeometry,
            points,
            segmentCount,
            joinSegment,
            delay,
            duration,
            nibSprite,
            nibCore,
            burstRing,
          } = line

          const rawT = clamp01((elapsedSeconds - delay) / duration)
          if (rawT < 1) allDone = false

          const headT = easeInOutQuint(rawT)
          // Retract offscreen entry tail smoothly so only the pure portrait remains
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

          if (!reducedMotion && rawT > 0 && rawT < 1) {
            activeCount += 1
            const tipPos = points[headSeg]
            nibSprite.position.copy(tipPos)
            nibCore.position.copy(tipPos)
            const pulse = 0.85 + Math.sin(elapsedSeconds * 18 + delay) * 0.2
            nibSprite.material.opacity = 0.88 * pulse
            nibCore.material.opacity = 0.95
            nibSprite.scale.setScalar(0.32 * pulse)

            if (Math.random() < 0.55) {
              spawnMote(tipPos)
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
            if (sinceJoin < 0.55) {
              const p = sinceJoin / 0.55
              const ringScale = 1 + easeOutCubic(p) * 5.2
              burstRing.scale.setScalar(ringScale)
              burstRing.material.opacity = (1 - p) * 0.55
            } else {
              burstRing.material.opacity = 0
            }
          }
        })

        // Update drifting dust motes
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
              const fade = 1 - m.life / m.maxLife
              moteColors[i * 3] = 0.85 * fade
              moteColors[i * 3 + 1] = 0.6 * fade
              moteColors[i * 3 + 2] = 0.44 * fade
            }
          } else {
            motePositions[i * 3 + 2] = -999
          }
        }
        moteGeometry.attributes.position.needsUpdate = true
        moteGeometry.attributes.color.needsUpdate = true
        moteMaterial.opacity = activeCount > 0 ? 0.72 : Math.max(0, moteMaterial.opacity - dt * 1.4)

        // Subtle completion light sweep across the clearcoated portrait tubes
        if (!reducedMotion && allDone) {
          if (allJoinedAt === null) allJoinedAt = elapsedSeconds
          const sinceAll = elapsedSeconds - allJoinedAt
          if (sinceAll < 1.35) {
            const sweepT = sinceAll / 1.35
            shimmerLight.position.set(-4 + sweepT * 8, 2 - sweepT * 3, 4.5)
            shimmerLight.intensity = Math.sin(sweepT * Math.PI) * 3.4
          } else {
            shimmerLight.intensity = 0
          }
        }

        if (!reducedMotion) {
          // Gentle alive breath + smooth pointer parallax
          const settleScale = allDone
            ? 1 + Math.sin(elapsedSeconds * 1.4) * 0.005
            : 1
          drawing.scale.setScalar(settleScale)
          drawing.rotation.y += (pointer.x * 0.14 - drawing.rotation.y) * 0.04
          drawing.rotation.x += (-pointer.y * 0.11 - drawing.rotation.x) * 0.04
          drawing.position.y = Math.sin(now * 0.0012) * 0.025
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

function KineticNameReveal({ text, surname, baseDelay = 3.22 }) {
  const words = text.split(' ')
  let charCursor = 0

  return (
    <p className="name-reveal" aria-label={`${text} ${surname}`}>
      <span className="name-sweep-sheen" aria-hidden="true" />
      <span className="name-words" aria-hidden="true">
        {words.map((word, wordIdx) => (
          <span className="name-word" key={word}>
            {Array.from(word).map((char) => {
              const delay = baseDelay + charCursor * 0.028
              charCursor += 1
              return (
                <span className="name-char-mask" key={`${word}-${charCursor}`}>
                  <span
                    className="name-char"
                    style={{ '--char-delay': `${delay.toFixed(3)}s` }}
                  >
                    {char}
                  </span>
                </span>
              )
            })}
            {wordIdx < words.length - 1 && (
              <span className="name-space" aria-hidden="true">&nbsp;</span>
            )}
          </span>
        ))}
      </span>
      <span
        className="name-surname-stamp"
        aria-hidden="true"
        style={{ '--stamp-delay': `${(baseDelay + charCursor * 0.028 + 0.14).toFixed(3)}s` }}
      >
        {surname}
      </span>
    </p>
  )
}

function OpeningSequence({ isExiting, onEnter }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const openingRef = useRef(null)
  const anchorRef = useRef(null)
  const svgRef = useRef(null)

  return (
    <section
      ref={openingRef}
      className={`opening${isExiting ? ' is-exiting' : ''}`}
      aria-label="HER, IN PROGRESS opening"
    >
      <div className="opening-grain" aria-hidden="true" />
      <div className="opening-aura" aria-hidden="true" />

      <ThreeLineArt
        reducedMotion={reducedMotion}
        openingRef={openingRef}
        anchorRef={anchorRef}
        svgRef={svgRef}
      />

      <button className="skip-button" type="button" onClick={onEnter} autoFocus>
        Skip <span aria-hidden="true">ESC</span>
      </button>

      <div className="portrait-stage">
        <div ref={anchorRef} className="portrait-stage-anchor">
          <svg
            ref={svgRef}
            className="portrait-art"
            viewBox="0 0 768 768"
            role="presentation"
            aria-hidden="true"
          >
            <g className="art-lines">
              {PORTRAIT_STROKES.map((stroke) => (
                <path
                  key={stroke.id}
                  className="art-line"
                  data-draw-delay={stroke.delay}
                  data-draw-duration={stroke.duration}
                  pathLength="1"
                  style={{
                    '--draw-delay': `${stroke.delay}s`,
                    '--draw-duration': `${stroke.duration}s`,
                  }}
                  d={stroke.portraitD}
                />
              ))}
            </g>
          </svg>
        </div>
      </div>

      <div className="opening-copy">
        <p className="opening-index">
          <span>Identity study</span>
          <span>001 / ongoing</span>
        </p>
        <div className="opening-rule-bridge" aria-hidden="true" />
        <KineticNameReveal text="AMIRTHA VARSHINI" surname="N J" baseDelay={3.18} />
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
