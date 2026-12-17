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

function App() {
  const [isOpening, setIsOpening] = useState(true)
  const [isTransforming, setIsTransforming] = useState(false)
  const [fastExit, setFastExit] = useState(false)
  const [openingKey, setOpeningKey] = useState(0)
  const [entranceCycle, setEntranceCycle] = useState(0)
  const [activeSection, setActiveSection] = useState('top')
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
        '.shell-content .hero-title-line',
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
        '#person > p, #person > h2, #person .person-story-layout',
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
        inert={isOpening}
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
            <svg
              className="hero-tech-signature"
              viewBox="0 0 640 420"
              aria-hidden="true"
            >
              <path
                d="M40 330 C160 220 290 295 410 155 C485 68 560 95 620 40"
                stroke="#8d7f93"
                pathLength="1"
                strokeDasharray="1"
              />
              <path
                d="M80 390 C210 340 340 245 480 265 C555 276 600 225 635 190"
                stroke="#c38160"
                pathLength="1"
                strokeDasharray="1"
              />
              <path
                d="M190 90 C295 160 390 125 510 210 C560 245 605 310 628 360"
                stroke="#a8bbc8"
                pathLength="1"
                strokeDasharray="1"
              />
              <circle cx="410" cy="155" r="4" fill="#8d7f93" />
              <circle cx="480" cy="265" r="3.5" fill="#c38160" />
              <circle cx="510" cy="210" r="3.5" fill="#8aa4b5" />
            </svg>

            <p className="shell-kicker">Amirtha Varshini N J / Identity 001</p>
            <h1 id="portfolio-title">
              <span className="hero-title-line">A world shaped by</span>
              <em className="hero-title-line">curiosity.</em>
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

export default App
