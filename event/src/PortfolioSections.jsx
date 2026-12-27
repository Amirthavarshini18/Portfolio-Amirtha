import { useState } from 'react'
import {
  achievements,
  contactDetails,
  leadershipPractices,
  personalNotes,
  projects,
  skillGroups,
} from './portfolioContent'
import './PortfolioSections.css'

const skillConnections = [
  'M500 300 C420 220 310 160 190 132',
  'M500 300 C580 220 690 160 790 132',
  'M500 300 C660 300 760 305 850 312',
  'M500 300 C610 390 690 450 770 486',
  'M500 300 C400 390 320 450 230 486',
  'M500 300 C340 300 230 305 150 312',
  'M500 300 C500 220 500 145 500 78',
]

export function MindSection({ onDiscover }) {
  const [activeGroupId, setActiveGroupId] = useState(skillGroups[0].id)
  const activeGroup = skillGroups.find(({ id }) => id === activeGroupId)

  const chooseGroup = (group) => {
    setActiveGroupId(group.id)
    onDiscover(`skill-${group.id}`)
  }

  return (
    <div className="mind-content">
      <p className="section-lede">
        Skills are connected ideas, not progress bars. This map separates
        foundations from the areas I’m still exploring.
      </p>

      <figure className="skill-map-figure">
        <div className="skill-map" role="group" aria-label="Interactive skill clusters">
          <svg
            className="skill-connections"
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {skillConnections.map((path) => <path d={path} key={path} />)}
          </svg>
          <div className="skill-map-core" aria-hidden="true">
            <span>THE THREAD</span>
            <strong>Curiosity</strong>
            <i />
          </div>
          {skillGroups.map((group) => (
            <button
              className={`skill-cluster skill-cluster--${group.tone}${group.exploratory ? ' is-exploratory' : ''}${activeGroupId === group.id ? ' is-active' : ''}`}
              key={group.id}
              type="button"
              style={{ left: `${group.position.x}%`, top: `${group.position.y}%` }}
              aria-pressed={activeGroupId === group.id}
              aria-controls="skill-detail"
              aria-label={`${group.title}: ${group.skills.join(', ')}`}
              onMouseEnter={() => setActiveGroupId(group.id)}
              onFocus={() => setActiveGroupId(group.id)}
              onClick={() => chooseGroup(group)}
            >
              <span className="skill-cluster-index">{group.index} / {group.level}</span>
              <strong>{group.title}</strong>
              <span className="skill-cluster-items">{group.skills.join(' · ')}</span>
            </button>
          ))}
        </div>
        <figcaption className="skill-map-caption">
          Select a cluster to follow its connections. Exploratory interests are
          marked separately from foundations.
        </figcaption>
      </figure>

      <div className={`skill-detail skill-detail--${activeGroup.tone}`} id="skill-detail" aria-live="polite">
        <div>
          <span>{activeGroup.level}</span>
          <h3>{activeGroup.title}</h3>
          <p>{activeGroup.description}</p>
        </div>
        <ul aria-label={`${activeGroup.title} topics`}>
          {activeGroup.skills.map((skill) => <li key={skill}>{skill}</li>)}
        </ul>
      </div>

      <details className="skill-semantic-list">
        <summary>Browse every skill as a text list</summary>
        <ul>
          {skillGroups.map((group) => (
            <li key={group.id}>
              <strong>{group.title}{group.exploratory ? ' · exploratory' : ''}</strong>
              <ul>
                {group.skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}

function ProjectCard({ project, onDiscover }) {
  return (
    <article className={`project-card project-card--${project.tone}`}>
      <div className="project-illustration" aria-hidden="true">
        <span className="project-mark">{project.mark}</span>
        <svg viewBox="0 0 360 180" preserveAspectRatio="none">
          <path d="M-20 142C45 42 100 186 166 82S286 68 390 18" />
          <path d="M-12 154C62 80 118 160 184 96S290 108 378 54" />
          <circle cx="180" cy="88" r="36" />
          <circle cx="180" cy="88" r="62" />
        </svg>
        <span className="project-visual-index">{project.index} / STUDY</span>
      </div>
      <div className="project-card-content">
        <p className="project-context">{project.context}</p>
        <h3>{project.title}</h3>
        <p className="project-positioning">{project.positioning}</p>
        <details className="project-case-notes" onToggle={(event) => {
          if (event.currentTarget.open) onDiscover(`project-${project.id}`)
        }}>
          <summary>
            <span>Case study notes</span>
            <span aria-hidden="true">+</span>
          </summary>
          <div className="project-case-body">
            <p>{project.summary}</p>
            <dl>
              <div>
                <dt>Status</dt>
                <dd>{project.status}</dd>
              </div>
              <div>
                <dt>Problem</dt>
                <dd>{project.problem}</dd>
              </div>
              <div>
                <dt>Technology</dt>
                <dd>Not supplied / pending verification</dd>
              </div>
              <div>
                <dt>Source / demo</dt>
                <dd>No public project link supplied yet</dd>
              </div>
            </dl>
          </div>
        </details>
      </div>
    </article>
  )
}

export function ProjectsSection({ onDiscover }) {
  return (
    <div className="projects-content">
      <p className="section-lede">
        A small project gallery spanning workflow support, security testing and
        early-stage concepts. Status and implementation claims stay explicit.
      </p>
      <div className="projects-grid">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} onDiscover={onDiscover} />
        ))}
      </div>
    </div>
  )
}

export function BeyondSection({ onDiscover }) {
  const [activePracticeId, setActivePracticeId] = useState(leadershipPractices[0].id)
  const [isButterflyNoteOpen, setIsButterflyNoteOpen] = useState(false)
  const activePractice = leadershipPractices.find(({ id }) => id === activePracticeId)

  const revealPractice = (practice) => {
    setActivePracticeId(practice.id)
    onDiscover(`practice-${practice.id}`)
  }

  const toggleButterflyNote = () => {
    if (!isButterflyNoteOpen) onDiscover('butterfly-note')
    setIsButterflyNoteOpen(!isButterflyNoteOpen)
  }

  return (
    <div className="beyond-content">
      <div className="beyond-intro">
        <p className="section-lede">
          People are a big part of what keeps me curious. As President of Sri
          Eshwar Toastmasters Club, I practise leadership alongside listening,
          communicating and bringing people together.
        </p>
        <div className="leadership-role-card">
          <span>COMMUNITY / SRI ESHWAR TOASTMASTERS CLUB</span>
          <strong>Club President</strong>
          <p>Leadership is less about having every answer and more about helping a group find its next step.</p>
        </div>
      </div>

      <div className="leadership-practice">
        <p className="editorial-label">A few things I keep practising</p>
        <div className="leadership-practice-list" role="group" aria-label="Leadership practices">
          {leadershipPractices.map((practice) => (
            <button
              className={activePracticeId === practice.id ? 'is-active' : ''}
              type="button"
              key={practice.id}
              aria-pressed={activePracticeId === practice.id}
              aria-controls="leadership-practice-note"
              onMouseEnter={() => setActivePracticeId(practice.id)}
              onFocus={() => setActivePracticeId(practice.id)}
              onClick={() => revealPractice(practice)}
            >
              <span>{practice.index}</span>
              {practice.title}
            </button>
          ))}
        </div>
        <p className="leadership-practice-note" id="leadership-practice-note" aria-live="polite">
          {activePractice.note}
        </p>
        <p className="leadership-accuracy-note">
          Specific dates, club details and event milestones can be added once confirmed.
        </p>
      </div>

      <section className="achievements-list" aria-labelledby="achievement-highlights">
        <p className="editorial-label" id="achievement-highlights">Achievement highlights</p>
        <ul>
          {achievements.map((achievement) => (
            <li key={achievement.id}>
              <span>{achievement.index}</span>
              <strong>{achievement.title}</strong>
            </li>
          ))}
        </ul>
      </section>

      <div className="butterfly-note">
        <button
          className="butterfly-discovery"
          type="button"
          aria-expanded={isButterflyNoteOpen}
          aria-controls="butterfly-margin-note"
          onClick={toggleButterflyNote}
        >
          <svg viewBox="0 0 64 48" aria-hidden="true">
            <path d="M31 23C20 3 2 6 8 20c4 9 14 8 23 5C20 28 15 42 22 43c7 1 11-11 10-19Z" />
            <path d="M33 23C44 3 62 6 56 20c-4 9-14 8-23 5 11 3 16 17 9 18-7 1-11-11-10-19Z" />
            <path d="M32 20v16m0-16c-4-7-8-7-8-7m8 7c4-7 8-7 8-7" />
          </svg>
          <span>{isButterflyNoteOpen ? 'Fold the note' : 'Find a note in the margin'}</span>
        </button>
        {isButterflyNoteOpen && (
          <p className="butterfly-margin-note" id="butterfly-margin-note" role="status">
            Sometimes a small hello is where a good story starts.
          </p>
        )}
      </div>
    </div>
  )
}

function UniverseNote({ note, index, isOpen, onToggle }) {
  const noteId = `universe-note-${note.id}`

  return (
    <article className={`universe-note universe-note--${note.motif}`}>
      <div className="universe-note-topline">
        <span>0{index + 1}</span>
        <span>{note.category}</span>
      </div>
      <h3>{note.title}</h3>
      <p>{note.note}</p>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={noteId}
        onClick={onToggle}
      >
        {isOpen ? 'Close margin note' : 'Lift the margin'}
      </button>
      {isOpen && (
        <p className="universe-margin-note" id={noteId} role="status">
          {note.margin}
        </p>
      )}
    </article>
  )
}

export function UniverseSection({ onDiscover }) {
  const categories = ['All', ...new Set(personalNotes.map(({ category }) => category))]
  const [activeCategory, setActiveCategory] = useState('All')
  const [openNoteId, setOpenNoteId] = useState('')
  const visibleNotes = activeCategory === 'All'
    ? personalNotes
    : personalNotes.filter(({ category }) => category === activeCategory)

  const toggleNote = (noteId) => {
    const next = openNoteId === noteId ? '' : noteId
    if (next) onDiscover(`universe-${noteId}`)
    setOpenNoteId(next)
  }

  return (
    <div className="universe-content">
      <p className="section-lede">
        A small scrapbook of the things that invite me to slow down, make
        something, or look at an idea from a new angle.
      </p>
      <div className="universe-filters" role="group" aria-label="Filter scrapbook notes">
        {categories.map((category) => (
          <button
            type="button"
            key={category}
            aria-pressed={activeCategory === category}
            className={activeCategory === category ? 'is-active' : ''}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="universe-notes">
        {visibleNotes.map((note) => (
          <UniverseNote
            key={note.id}
            note={note}
            index={personalNotes.indexOf(note)}
            isOpen={openNoteId === note.id}
            onToggle={() => toggleNote(note.id)}
          />
        ))}
      </div>
    </div>
  )
}

export function ContactSection({
  navigation,
  discoveredCount,
  keyboardNoteOpen,
  onDiscover,
  onOpenKeyboardNote,
  onCloseKeyboardNote,
}) {
  const [copyStatus, setCopyStatus] = useState('')
  const [isLetterOpen, setIsLetterOpen] = useState(false)

  const copyEmail = async () => {
    if (!contactDetails.email) return
    try {
      await navigator.clipboard.writeText(contactDetails.email)
      setCopyStatus('Email copied to clipboard.')
      onDiscover('copy-email')
    } catch (error) {
      console.error('Could not copy the contact email.', error)
      setCopyStatus(`Copy was blocked. You can use ${contactDetails.email} instead.`)
    }
  }

  const revealLetter = () => {
    if (!isLetterOpen) onDiscover('final-letter')
    setIsLetterOpen(!isLetterOpen)
  }

  return (
    <>
      <div className="contact-content">
        <div className="contact-main">
          <p className="editorial-label">A good conversation can start anywhere</p>
          <h3>Have an idea, a question, or just want to say hello?</h3>
          <p>
            I’m always glad to meet people who care about curiosity, creativity
            and making thoughtful things.
          </p>
          {contactDetails.email ? (
            <div className="contact-email-actions">
              <a className="contact-email-link" href={`mailto:${contactDetails.email}`}>
                {contactDetails.email}
              </a>
              <button type="button" onClick={copyEmail}>Copy email</button>
              <span role="status" aria-live="polite">{copyStatus}</span>
            </div>
          ) : (
            <p className="contact-pending">
              Email address pending confirmation.
            </p>
          )}
        </div>

        <div className="contact-side">
          <span>ELSEWHERE / LINKS TO CONFIRM</span>
          <div>
            {contactDetails.linkedin
              ? <a href={contactDetails.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
              : <span>LinkedIn link pending</span>}
            {contactDetails.github
              ? <a href={contactDetails.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              : <span>GitHub link pending</span>}
          </div>
        </div>
      </div>

      <div className="final-letter">
        <p className="editorial-label">A note before you go</p>
        <button
          className="final-letter-toggle"
          type="button"
          aria-expanded={isLetterOpen}
          aria-controls="final-letter-note"
          onClick={revealLetter}
        >
          {isLetterOpen ? 'Fold this note away' : 'Open the last note'}
        </button>
        {isLetterOpen && (
          <div className="final-letter-note" id="final-letter-note">
            <p>
              Thanks for spending a little time in my corner of the internet.
              The story is still being written; I hope we get to add a page
              together someday.
            </p>
            <span className="signature-word" aria-label="Signed, Amirtha">Amirtha</span>
          </div>
        )}
      </div>

      <footer className="site-footer">
        <a className="footer-brand" href="#home">AMIRTHA VARSHINI N J</a>
        <nav aria-label="Footer navigation">
          {navigation.map(({ id, label }) => <a href={`#${id}`} key={id}>{label}</a>)}
        </nav>
        <div className="discovery-tools">
          <p className="discovery-counter" aria-live="polite">
            {discoveredCount} {discoveredCount === 1 ? 'discovery' : 'discoveries'} found
          </p>
          <button
            type="button"
            aria-keyshortcuts="Shift+/"
            onClick={onOpenKeyboardNote}
          >
            Press ? for a note
          </button>
        </div>
      </footer>

      {keyboardNoteOpen && (
        <aside className="keyboard-secret-note" role="status" aria-live="polite">
          <p>Some of the best ideas begin when we stay curious a little longer.</p>
          <button type="button" aria-label="Close secret note" onClick={onCloseKeyboardNote}>
            Close
          </button>
        </aside>
      )}
    </>
  )
}
