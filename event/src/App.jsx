import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './App.css'
import { OpeningSequence } from './OpeningSequence'
import { PORTRAIT_STROKES } from './portraitStrokes'
import {
  BeyondSection,
  ContactSection,
  MindSection,
  ProjectsSection,
  UniverseSection,
} from './PortfolioSections'

const navigation = [
  { id: 'home', label: 'HOME', shortLabel: 'HOME', title: 'HOME', description: 'Meet the person behind the ideas.', artwork: 'home', accent: '#a94f6a' },
  { id: 'projects', label: 'PROJECTS', shortLabel: 'PROJECTS', title: 'PROJECTS', artwork: 'projects', accent: '#b76a2c' },
  { id: 'achievements', label: 'ACHIEVEMENTS', shortLabel: 'ACHIEVEMENTS', title: 'ACHIEVEMENTS', artwork: 'achievements', accent: '#7650a1' },
  { id: 'internships', label: 'INTERNSHIPS', shortLabel: 'INTERNSHIPS', title: 'INTERNSHIPS', artwork: 'internships', accent: '#267e84' },
  { id: 'certifications', label: 'CERTIFICATIONS', shortLabel: 'CERTIFICATIONS', title: 'CERTIFICATIONS', artwork: 'certifications', accent: '#4c7e51' },
  { id: 'contact', label: 'CONTACT', shortLabel: 'CONTACT', title: 'CONTACT', artwork: 'contact', accent: '#b64d63' },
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

function App() {
  const [isOpening, setIsOpening] = useState(true)
  const [isTransforming, setIsTransforming] = useState(false)
  const [fastExit, setFastExit] = useState(false)
  const [openingKey, setOpeningKey] = useState(0)
  const [entranceCycle, setEntranceCycle] = useState(0)
  const [activeSection, setActiveSection] = useState('home')
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const [discoveredItems, setDiscoveredItems] = useState([])
  const [keyboardNoteOpen, setKeyboardNoteOpen] = useState(false)
  const navToggleRef = useRef(null)
  const shellRef = useRef(null)

  const recordDiscovery = useCallback((item) => {
    setDiscoveredItems((items) => (items.includes(item) ? items : [...items, item]))
  }, [])

  const completeTransition = useCallback(() => {
    setIsOpening(false)
    setIsTransforming(false)
    setFastExit(false)
  }, [])

  const startTransform = useCallback((fast = false) => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      setIsOpening(false)
      setIsTransforming(false)
      setFastExit(false)
      setEntranceCycle((c) => c + 1)
      return
    }
    setIsTransforming((alreadyTransforming) => {
      if (alreadyTransforming) return true
      setFastExit(fast)
      setEntranceCycle((c) => c + 1)
      return true
    })
  }, [])

  const handleSkip = useCallback(() => {
    if (isTransforming) {
      completeTransition()
      return
    }
    startTransform(true)
  }, [isTransforming, completeTransition, startTransform])

  const replayOpening = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    setIsTransforming(false)
    setFastExit(false)
    setOpeningKey((k) => k + 1)
    setIsOpening(true)
  }, [])

  // Lock body scroll while the opening sequence is active and support ESC skip
  useEffect(() => {
    if (!isOpening) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleSkip()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpening, handleSkip])

  // Sequenced GSAP entrance animations for navigation, introduction, and main content
  useEffect(() => {
    if (entranceCycle === 0 || !shellRef.current) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return undefined

    const speed = fastExit ? 0.45 : 1
    const baseDelay = fastExit ? 0.14 : 0.42

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: baseDelay })

      tl.fromTo(
        '.site-header .brand-mark, .site-header .section-status, .site-header .site-nav-toggle',
        { opacity: 0, y: -12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55 * speed,
          stagger: 0.06 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0,
      )

      tl.fromTo(
        '.site-header .site-nav a',
        { opacity: 0, y: -10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48 * speed,
          stagger: 0.05 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.08 * speed,
      )

      tl.fromTo(
        '.shell-content .shell-kicker',
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.16 * speed,
      )

      tl.fromTo(
        '.home-hero-copy h1',
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72 * speed,
          stagger: 0.11 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.24 * speed,
      )

      tl.fromTo(
        '.hero-tech-signature path',
        { strokeDashoffset: 1, opacity: 0 },
        {
          strokeDashoffset: 0,
          opacity: 0.65,
          duration: 1.05 * speed,
          stagger: 0.09 * speed,
          ease: 'power2.inOut',
          clearProps: 'opacity',
        },
        0.2 * speed,
      )

      tl.fromTo(
        '.hero-tech-signature circle',
        { opacity: 0, scale: 0 },
        {
          opacity: 0.8,
          scale: 1,
          duration: 0.45 * speed,
          stagger: 0.08 * speed,
          ease: 'back.out(1.7)',
          clearProps: 'transform,opacity',
        },
        0.55 * speed,
      )

      tl.fromTo(
        '.shell-content .replay-intro-button',
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.44 * speed,
      )

      tl.fromTo(
        '.home-portrait-signature',
        { opacity: 0, scale: 0.88, rotateY: -10 },
        {
          opacity: 1,
          scale: 1,
          rotateY: 0,
          duration: 0.9 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.24 * speed,
      )

      tl.fromTo(
        '.destination-exhibit',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55 * speed,
          stagger: 0.08 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.52 * speed,
      )

      tl.fromTo(
        '.destination-exhibit--home .art-home-face',
        { opacity: 0, scale: 0.84, rotateY: -28 },
        {
          opacity: 1,
          scale: 1,
          rotateY: -11,
          duration: 1.05 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.6 * speed,
      )

      tl.fromTo(
        '.destination-exhibit--projects .art-project-cube-one',
        { opacity: 0, x: 24, y: -18, rotationX: 12, rotationZ: 10 },
        {
          opacity: 1,
          x: 0,
          y: 0,
          rotationX: 54,
          rotationZ: 42,
          duration: 0.95 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.68 * speed,
      )

      tl.fromTo(
        '.destination-exhibit--achievements .art-achievement-steps',
        { opacity: 0, y: 24, z: -10 },
        {
          opacity: 1,
          y: 0,
          z: 28,
          duration: 0.9 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.76 * speed,
      )

      tl.fromTo(
        '.destination-exhibit--internships .art-internship-pathway',
        { opacity: 0, x: -24, y: 16, rotateY: -16 },
        {
          opacity: 1,
          x: 0,
          y: 0,
          rotateY: -8,
          duration: 1.05 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.84 * speed,
      )

      tl.fromTo(
        '.destination-exhibit--certifications .art-credential-front',
        { opacity: 0, rotateY: -78, rotateZ: 15 },
        {
          opacity: 1,
          rotateY: -18,
          rotateZ: 6,
          duration: 1.05 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.92 * speed,
      )

      tl.fromTo(
        '.destination-exhibit--contact .art-contact-signal',
        { opacity: 0, scale: 0.2, z: 0 },
        {
          opacity: 1,
          scale: 1,
          z: 60,
          duration: 0.55 * speed,
          stagger: 0.15 * speed,
          ease: 'back.out(1.7)',
          clearProps: 'transform,opacity',
        },
        1 * speed,
      )

      tl.fromTo(
        '#home .home-profile-panel, #home .home-universe-panel',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65 * speed,
          stagger: 0.08 * speed,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.52 * speed,
      )
    }, shellRef)

    return () => ctx.revert()
  }, [entranceCycle, fastExit])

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
        let currentSection = 'home'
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
          isTransforming={isTransforming}
          fastExit={fastExit}
          onStartTransform={() => startTransform(false)}
          onSkip={handleSkip}
          onTransformComplete={completeTransition}
        />
      )}

      <div
        ref={shellRef}
        className={`phase-one-shell${isOpening && !isTransforming ? ' is-behind-opening' : ''}`}
        style={{ '--active-accent': activeLocation?.accent ?? '#a94f6a' }}
        inert={isOpening}
      >
        <a className="skip-to-content" href="#main-content">Skip to content</a>
        <header className="site-header">
          <a
            className="brand-mark"
            href="#home"
            aria-label="Go to HOME"
            aria-current={activeSection === 'home' ? 'location' : undefined}
          >
            <span>AV</span>
            <small>N J</small>
            {activeSection === 'home' && <span className="brand-current-indicator" aria-hidden="true" />}
          </a>
          <p className="section-status" aria-live="polite">
            <span>NOW IN</span>
            <strong>{activeLocation?.shortLabel}</strong>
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
                  const heading = document.getElementById(id)?.querySelector('h1, h2')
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
            className="home-section page-reveal is-visible"
            id="home"
            data-page-section
            aria-labelledby="portfolio-title"
          >
            <div className="home-hero-stage shell-content">
              <svg className="hero-tech-signature" viewBox="0 0 640 420" aria-hidden="true">
                <path d="M40 330 C160 220 290 295 410 155 C485 68 560 95 620 40" stroke="#8d7f93" pathLength="1" strokeDasharray="1" />
                <path d="M80 390 C210 340 340 245 480 265 C555 276 600 225 635 190" stroke="#c38160" pathLength="1" strokeDasharray="1" />
                <path d="M190 90 C295 160 390 125 510 210 C560 245 605 310 628 360" stroke="#a8bbc8" pathLength="1" strokeDasharray="1" />
                <circle cx="410" cy="155" r="4" fill="#8d7f93" />
                <circle cx="480" cy="265" r="3.5" fill="#c38160" />
                <circle cx="510" cy="210" r="3.5" fill="#8aa4b5" />
              </svg>

              <div className="home-hero-copy">
                <p className="shell-kicker">COMPUTER SCIENCE &amp; ENGINEERING / SRI ESHWAR COLLEGE OF ENGINEERING</p>
                <h1 id="portfolio-title" tabIndex={-1}>
                  AMIRTHA <em>VARSHINI N J</em>
                </h1>
                <p className="home-statement">
                  Leading with ideas. Speaking with purpose. Building with technology.
                </p>
                <p className="home-intro-note">
                  A Computer Science & Engineering student passionate about AI, DevOps, and thoughtful design. As President of the Sri Eshwar Toastmasters Club and a student mentor, I pair technical problem-solving with clear communication and collaborative leadership.
                </p>
                <p className="home-roles">
                  LEADER · PUBLIC SPEAKER · WEB DEVELOPER · DEVOPS ENTHUSIAST
                </p>
                <button className="replay-intro-button" type="button" onClick={replayOpening}>
                  Replay opening study <span aria-hidden="true">↺</span>
                </button>
              </div>

              <figure className="home-portrait-signature" aria-label="Continuous-line portrait study">
                <svg viewBox="0 0 768 768" role="img" aria-labelledby="home-portrait-title">
                  <title id="home-portrait-title">Amirtha’s continuous-line portrait</title>
                  <ellipse className="home-portrait-halo" cx="384" cy="384" rx="290" ry="320" />
                  {PORTRAIT_STROKES.map((stroke, index) => (
                    <path
                      className="home-portrait-stroke"
                      d={stroke.portraitD}
                      key={stroke.id}
                      pathLength="1"
                      style={{ '--portrait-order': index }}
                    />
                  ))}
                  <circle className="home-portrait-node" cx="287" cy="319" r="5" />
                  <circle className="home-portrait-node" cx="508" cy="393" r="5" />
                  <circle className="home-portrait-node" cx="400" cy="615" r="4" />
                </svg>
                <figcaption>HUMAN CURIOSITY / DIGITAL CRAFT</figcaption>
              </figure>
            </div>

            <div className="home-destinations">
              <div className="destination-gallery-heading">
                <p>MY PORTFOLIO</p>
                <h2>Choose where curiosity leads.</h2>
              </div>
              <nav className="destination-gallery" aria-label="Portfolio destinations">
                {navigation.map((destination, index) => (
                  <a
                    className={`destination-exhibit destination-exhibit--${destination.id}`}
                    href={`#${destination.id}`}
                    key={destination.id}
                    aria-label={`${destination.label}. ${destination.description}`}
                    aria-current={activeSection === destination.id ? 'location' : undefined}
                    onClick={() => {
                      const heading = document.getElementById(destination.id)?.querySelector('h1, h2')
                      if (heading) {
                        window.requestAnimationFrame(() => heading.focus({ preventScroll: true }))
                      }
                    }}
                  >
                    <span className="destination-exhibit-meta">0{index + 1} |</span>
                    <DestinationArtwork id={destination.artwork} />
                    <span className="destination-exhibit-copy">
                      <strong>{destination.label}</strong>
                      <span>{destination.description}</span>
                      <span className="destination-explore">EXPLORE <i aria-hidden="true">↗</i></span>
                    </span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="home-supporting-grid">
              <section className="home-profile-panel" aria-labelledby="home-story-title">
                <p className="home-panel-label" id="home-story-title">THE PERSON / BEYOND THE PIXELS</p>
                <PersonStory onDiscover={recordDiscovery} />
              </section>
              <section className="home-universe-panel" aria-labelledby="home-universe-title">
                <p className="home-panel-label" id="home-universe-title">OFF-SCREEN / SMALL SPARKS</p>
                <UniverseSection onDiscover={recordDiscovery} />
              </section>
            </div>
          </section>

          {navigation.filter(({ id }) => id !== 'home').map(({ id, label }, index) => (
            <section
              className={`anchor-section page-reveal section-${id}`}
              id={id}
              key={id}
              data-page-section
              aria-labelledby={`section-${id}`}
            >
              <p>0{index + 2} / {label}</p>
              <h2 id={`section-${id}`} tabIndex={-1}>{label}</h2>
              {id === 'projects' && (
                <ProjectsSection onDiscover={recordDiscovery} />
              )}
              {id === 'projects' && (
                <div className="technical-toolkit">
                  <p className="home-panel-label">TOOLS / AREAS OF CURIOSITY</p>
                  <MindSection onDiscover={recordDiscovery} />
                </div>
              )}
              {id === 'achievements' && (
                <BeyondSection onDiscover={recordDiscovery} />
              )}
              {id === 'internships' && (
                <InternshipSection />
              )}
              {id === 'certifications' && (
                <div className="certifications-content">
                  <p className="certifications-note">
                    I’m keeping this space accurate: there are no verified certification details to share yet.
                  </p>
                  <p className="certifications-prompt">
                    When credentials are ready to be published, they’ll have a proper place here.
                  </p>
                </div>
              )}
              {id === 'contact' && (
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

function DestinationArtwork({ id }) {
  return (
    <span className={`destination-artwork destination-artwork--${id}`} aria-hidden="true">
      {id === 'home' && (
        <svg className="art-home-face" viewBox="100 90 560 590">
          <ellipse className="art-home-halo" cx="384" cy="382" rx="248" ry="282" />
          {PORTRAIT_STROKES.map((stroke) => (
            <path d={stroke.portraitD} key={stroke.id} />
          ))}
          <circle cx="287" cy="319" r="6" />
          <circle cx="508" cy="393" r="6" />
          <circle cx="400" cy="615" r="5" />
        </svg>
      )}
      {id === 'projects' && (
        <>
          <svg className="art-project-blueprint" viewBox="0 0 360 260">
            <path d="M25 218 180 126 336 213M62 237l155-91 113 66M84 67v112l98 57V124L84 67Zm98 57 96-57v110l-96 59M84 67l100-51 94 51M133 96v110m48-80 97-58" />
            <path d="m181 126 1 110M20 70h58M280 35h46M28 178h41M292 234h42" />
            <circle cx="181" cy="126" r="7" />
            <circle cx="279" cy="67" r="5" />
            <circle cx="84" cy="67" r="5" />
          </svg>
          <span className="art-project-cube art-project-cube-one" />
          <span className="art-project-cube art-project-cube-two" />
          <span className="art-project-orbit" />
        </>
      )}
      {id === 'achievements' && (
        <>
          <svg className="art-achievement-steps" viewBox="0 0 360 260">
            <path d="M38 221h70v-44h67v-52h69V77h72" />
            <path d="M38 238h70v-44h67v-52h69V94h72" />
            <path d="M73 221v-57m68 13v-67m69 15V70m69 7V39" />
            <circle cx="108" cy="177" r="9" />
            <circle cx="175" cy="125" r="9" />
            <circle cx="244" cy="77" r="9" />
            <path d="m310 25 7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2 7-14Z" />
          </svg>
          <span className="art-achievement-medal"><i /></span>
          <span className="art-achievement-orbit" />
        </>
      )}
      {id === 'internships' && (
        <>
          <svg className="art-internship-pathway" viewBox="0 0 360 260">
            <path d="M24 215h312M48 215v-80h74v80m22 0V91h76v124m24 0V51h72v164" />
            <path d="M65 159h40m-40 24h40m57-64h48m-48 24h48m-48 24h48m47-94h44m-44 24h44m-44 24h44" />
            <path d="M20 92c53-55 102 37 151-19s96 10 168-37" />
            <circle cx="20" cy="92" r="6" />
            <circle cx="171" cy="73" r="6" />
            <circle cx="339" cy="36" r="6" />
          </svg>
          <span className="art-internship-pane art-internship-pane-one" />
          <span className="art-internship-pane art-internship-pane-two" />
          <span className="art-internship-node" />
        </>
      )}
      {id === 'certifications' && (
        <>
          <span className="art-credential art-credential-back" />
          <span className="art-credential art-credential-front">
            <i className="art-credential-seal" />
            <i className="art-credential-line art-credential-line-one" />
            <i className="art-credential-line art-credential-line-two" />
            <i className="art-credential-line art-credential-line-three" />
          </span>
          <svg className="art-cert-path" viewBox="0 0 360 260">
            <path d="M31 215c66-26 80-86 143-75s83-48 155-87" />
            <circle cx="31" cy="215" r="6" />
            <circle cx="174" cy="140" r="7" />
            <circle cx="329" cy="53" r="6" />
          </svg>
        </>
      )}
      {id === 'contact' && (
        <>
          <svg className="art-contact-network" viewBox="0 0 360 260">
            <path d="M53 182 117 67l90 63 92-86M53 182l118 44 36-96 93 66M117 67l154 129M207 130l92-86M117 67l54 159M53 182l246-138" />
            <circle cx="53" cy="182" r="11" />
            <circle cx="117" cy="67" r="9" />
            <circle cx="207" cy="130" r="13" />
            <circle cx="299" cy="44" r="10" />
            <circle cx="171" cy="226" r="8" />
            <circle cx="300" cy="196" r="11" />
          </svg>
          <span className="art-contact-signal art-contact-signal-one" />
          <span className="art-contact-signal art-contact-signal-two" />
          <span className="art-contact-signal art-contact-signal-three" />
        </>
      )}
    </span>
  )
}

function InternshipSection() {
  return (
    <div className="internship-content">
      <p className="section-lede">
        An internship at NIT Calicut centered on an accreditation support system
        and the workflows and attainment analytics it brings together.
      </p>
      <article className="internship-feature">
        <div className="internship-feature-art" aria-hidden="true">
          <svg viewBox="0 0 460 340">
            <path d="M52 278h358M91 278V144h86v134m26 0V83h92v195m29 0V48h72v230" />
            <path d="M110 174h48m-48 29h48m-48 29h48m64-119h51m-51 28h51m-51 28h51m-51 28h51m61-127h47m-47 29h47m-47 29h47" />
            <path d="M38 114c64-64 111 42 177-20s125 18 207-50" />
            <circle cx="38" cy="114" r="7" />
            <circle cx="215" cy="94" r="7" />
            <circle cx="422" cy="44" r="7" />
          </svg>
        </div>
        <div className="internship-feature-copy">
          <p className="internship-organization">NIT CALICUT / INTERNSHIP PROJECT</p>
          <h3>Accreditation Support System</h3>
          <p>
            The project involves accreditation workflows and attainment analytics.
            It is presented here as a real project.Engineered a full-stack academic analytics platform that automates Outcome-Based Education (OBE) workflows, including
CO-PO-PSO mapping, Washington Accord knowledge integration, assessment processing, attainment computation, and
accreditation reporting. Developed a rule-driven attainment engine with Excel-based data ingestion, real-time analytics dashboards,
and automated report generation, significantly reducing manual effort in accreditation and academic assessment processes.
          </p>
          <dl>
            <div>
              <dt>Responsibilities</dt>
              <dd>Specific individual contributions are being confirmed.</dd>
            </div>
            <div>
              <dt>Technology</dt>
              <dd>Tools and technologies have not yet been verified.</dd>
            </div>
            <div>
              <dt>Reflection</dt>
              <dd>A detailed account of the learning and outcomes will be added when confirmed.</dd>
            </div>
          </dl>
        </div>
      </article>
    </div>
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

export default App
