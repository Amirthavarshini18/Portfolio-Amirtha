# HER, IN PROGRESS

An artistic, interactive personal portfolio for Amirtha Varshini N J — built around the idea of a human identity formed by curiosity, creativity, leadership and technology.

## Project Direction

The website should feel like a creative research journal, digital art studio and personal scrapbook rather than a conventional developer portfolio.

### Visual Identity

- Warm ivory: `#F4F0E8`
- Muted sage: `#C7D0C0`
- Dusty lavender: `#C9C4D8`
- Soft blue: `#A8BBC8`
- Dusty blush: `#E5C9C8`
- Deep charcoal: `#35383B`

### Core Experience

- A cinematic line-art face drawn stroke by stroke
- Editorial and handwritten typography paired with scientific annotations
- Organic, paper-like and grid-based visual layers
- Scroll-driven storytelling
- Intentional hidden discoveries
- Fully responsive, keyboard-accessible and reduced-motion-friendly interactions

## Current State

The project is currently a React 19 and Vite starter. It does not yet contain the portfolio content or visual system described in this plan.

Existing commands:

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Implementation Strategy

Development is divided into independent phases. Each phase should be completed and verified before the next sector begins.

---

# Phase 0 — Foundation and Content Preparation

**Goal:** Establish the design system, content structure and reusable project setup.

## Tasks

- Replace starter assets and remove the counter/template interface.
- Define a global colour, typography and spacing system.
- Choose suitable editorial, sans-serif, handwritten and monospace fonts.
- Create base SVG textures, grids and technical annotation styles.
- Define reusable content data for profile, skills, projects and interests.
- Gather real profile details, portraits, project links and media.
- Prepare fallbacks for missing images and unavailable project links.

## Deliverables

- Clean application shell
- Stable design tokens
- Shared layout and section components
- Structured portfolio content

## Validation

- The app builds and lints without starter code.
- Primary colours and typography are consistently available.
- Content can be edited without changing component structure.

---

# Phase 1 — Opening Experience

**Status:** Reworked as an animated line-art portrait

**Goal:** Create the portfolio's signature “face formed by technology” moment.

## Tasks

- Build a full-screen opening composition with warm ivory, lavender and blush atmospherics.
- Trace the supplied asymmetric line-art face as animated SVG paths; do not display it as an image or use a portrait photo.
- Reveal the brow, face contour, nose and lips stroke by stroke in sequence.
- Use Three.js to render synchronized, lit tube geometry with shallow relief and a graceful SVG fallback.
- Reveal “AMIRTHA VARSHINI N J” on one line after the face has formed.
- Add:
  - “HER, IN PROGRESS.”
  - “Part human. Part curiosity. Always becoming.”
  - an invitation to explore
  - a Skip button
- Detect `prefers-reduced-motion` and provide an immediate static alternative.
- Ensure the opening sequence never blocks navigation or site access.

## Deliverables

- Reusable `OpeningSequence` component
- Reference-traced technical-line portrait SVG and Three.js tube meshes
- Timed animation with skip and reduced-motion states
- Responsive portrait and single-line name positioning

## Validation

- The animation runs smoothly on desktop and mobile.
- Skip closes the opening immediately.
- Reduced-motion mode skips all unnecessary animation.
- The title and controls remain keyboard accessible.
- The full name remains on one line without viewport overflow.
- No opening state can prevent the rest of the site from loading.

---

# Phase 2 — Application Shell and Navigation

**Status:** Implemented with responsive navigation and scroll-aware section feedback

**Goal:** Provide a polished, consistent experience across every section.

## Tasks

- Build a semantic navigation header.
- Add section anchors for all six areas.
- Implement a responsive desktop and mobile navigation pattern.
- Create shared page gutters and section spacing.
- Add a lightweight scroll progress or position indicator.
- Use restrained section entrance transitions.
- Preserve visible focus states and accessible landmarks.

## Main Sections

1. The Person Behind the Pixels
2. The Curious Mind
3. Things I've Brought to Life
4. Beyond the Screen
5. My Little Universe
6. Let's Connect

## Validation

- Every navigation link reaches a real section.
- The active section and reading progress are understandable on desktop and mobile.
- The mobile menu supports keyboard toggling, Escape-to-close and focus handoff.
- Tab navigation and visible focus states work correctly.
- Layout does not overflow at common mobile, tablet and desktop sizes.

---

# Phase 3 — The Person Behind the Pixels

**Goal:** Introduce Amirtha through a warm, personal narrative.

## Tasks

- Replace the professional-summary format with an editorial personal story.
- Create a portrait-inspired composition using the hero or a real portrait.
- Add small personality annotations around the portrait.
- Implement interactive words such as **curious**, **creator**, **leader** and **dreamer**.
- Provide click and keyboard alternatives for hover explanations.
- Introduce a visual thread that connects this section to the opening portrait.

## Content Focus

- Curiosity
- Outgoing nature
- Love of connecting with people
- Creativity
- Ambition
- Interest in technology

## Validation

- Desktop hover details and mobile tap details show the same information.
- Portrait composition remains legible on small screens.
- The narrative reads naturally without sounding overly promotional.

---

# Phase 4 — The Curious Mind

**Goal:** Present skills as an interconnected knowledge map rather than progress bars.

## Tasks

- Build an SVG or CSS-based visual knowledge system.
- Organise skills into meaningful clusters:
  - Programming
  - Frontend
  - Backend
  - Databases
  - Concepts
  - AI/ML and creative technology
- Add interactive nodes with short explanations or related tools.
- Visually separate primary and exploratory interests.
- Include C, C++, Java, Python, HTML, CSS, JavaScript, React, Django, FastAPI, REST APIs, MongoDB, SQL, PostgreSQL, DSA, OOP, DBMS, system design and distributed systems.
- Provide a semantic list for assistive technology and no-JavaScript fallback.

## Validation

- Nodes are usable by touch, pointer and keyboard.
- Lines and labels do not obscure one another on mobile.
- Skill relationships remain understandable without animation.

---

# Phase 5 — Things I've Brought to Life

**Goal:** Present projects as individual case studies without losing visual consistency.

## Tasks

- Create a reusable project-card/case-study component.
- Add detailed projects:
  - Accreditation Support System — NIT Calicut internship project
  - ThreatSIM
  - Neuroscope
  - Other full-stack and creative technology projects
- For each project include:
  - One-line positioning statement
  - Description
  - Technology stack
  - Key contributions
  - Visual mockup or illustration
  - Functional live/demo and source links when available
- Assign each project a distinct but compatible visual treatment.
- Use safe placeholders when screenshots or links are missing.

## Validation

- Every displayed link is verified or clearly marked as unavailable.
- Project cards use consistent content and accessibility patterns.
- The section supports one, several or many projects through data-driven rendering.

---

# Phase 6 — Beyond the Screen

**Goal:** Communicate leadership, communication and community involvement.

## Tasks

- Build an expressive editorial layout for Toastmasters leadership and club presidency.
- Cover public speaking, communication, teamwork, event organisation and networking.
- Use photographs, handwritten annotations and event memories where available.
- Add subtle hover or tap interactions for dates, roles and milestones.
- Create an intentionally less technical visual rhythm than the earlier sections.

## Validation

- All details are accurate and attributed to real experiences.
- Missing photographs do not create awkward empty areas.
- Leadership achievements are presented honestly, without inflated claims.

---

# Phase 7 — My Little Universe

**Goal:** Create an intimate journal-style personal section.

## Tasks

- Organise interests and inspirations into a personal scrapbook.
- Include nature, creativity, meaningful moments and small everyday interests.
- Mix photographs, notes, annotations and simple illustrations.
- Avoid random decorative elements; connect every item to personality or lived experience.
- Support optional filtering or an editorial collage layout.

## Validation

- Every entry is intentional and readable.
- The collage adapts without text or media collisions.
- Personal content remains inclusive and appropriate for public viewing.

---

# Phase 8 — Let's Connect

**Goal:** End with a warm, memorable and functional contact experience.

## Tasks

- Create a strong closing statement.
- Add a handwritten-style closing note.
- Animate Amirtha's signature in SVG or CSS.
- Add working LinkedIn, GitHub and email links.
- Include a simple copy-email interaction with visible feedback.
- Add an accessible footer and closing navigation.

## Validation

- Email, LinkedIn and GitHub URLs are correct.
- Copy-email feedback is announced to assistive technology.
- External links open safely and consistently.

---

# Phase 9 — Hidden Discoveries and Signature Interactions

**Goal:** Add a cohesive discovery layer without compromising usability.

## Planned Interactions

- **Unfinished portrait:** Continue the line portrait as a subtle recurring motif and progressively reveal detail on scroll.
- **Wandering butterfly:** Reappear occasionally and reveal a personal note when activated.
- **Personality words:** Reveal meaningful stories on hover, focus or tap.
- **Hidden paper layer:** Reveal a concealed note beneath a decorative paper mark.
- **Secret annotations:** Show additional details from scientific labels or handwritten notes.
- **Final letter:** Reveal a personal handwritten-style note and animated signature.
- **Discovery counter:** Count intentional discoveries without restarting unexpectedly.
- **Keyboard secret:** Add a subtle discoverable hint and a keyboard-triggered personal note.
- **Cursor response:** Add restrained connection effects that remain unobtrusive.
- **Scroll storytelling:** Let lines, masks and illustrations evolve as sections enter view.

## Interaction Rules

- Every effect must have a keyboard or touch equivalent.
- Hidden content must not contain essential information.
- Controls must have discernible labels.
- Motion must remain brief and respect reduced-motion settings.
- Pointer-following effects must never capture the cursor or interfere with reading.

## Validation

- Hidden interactions work with mouse, touch and keyboard.
- Discovery state survives normal navigation within the page if appropriate.
- No interaction is decorative with no actual response.
- Counter only changes for intentional discoveries.

---

# Phase 10 — Motion and Advanced Visual Layer

**Goal:** Unite all sections through a polished motion language.

## Tasks

- Integrate Tailwind CSS for layout and utility styling.
- Add Framer Motion for component transitions.
- Add GSAP and ScrollTrigger only for effects requiring timeline or scroll control.
- Use SVG path drawing, masks, clipping and organic shape transitions.
- Add lightweight parallax and scroll-linked line reveals.
- Use Three.js only if a genuinely useful visual effect is identified.

## Required Packages

```bash
npm install tailwindcss @tailwindcss/vite framer-motion gsap
```

Three.js should remain optional rather than being added by default.

## Validation

- Animation does not cause layout shifts or interaction lag.
- Scroll progress remains stable with browser back-navigation and resizing.
- Reduced-motion mode disables non-essential movement.
- Motion cleanup occurs on component unmount.

---

# Phase 11 — Responsive and Accessibility Pass

**Goal:** Preserve the experience across devices and for all visitors.

## Tasks

- Test desktop, tablet and mobile breakpoints.
- Replace hover-only behaviour with tap and focus equivalents.
- Provide mobile alternatives for knowledge maps and complex artwork.
- Maintain sufficient colour contrast.
- Add descriptive alternative text to meaningful images.
- Mark decorative artwork as presentational.
- Verify heading hierarchy and section labels.
- Support Escape for overlays and dialogs.
- Add visible focus states.

## Validation

- No horizontal scrolling at supported viewport widths.
- Opening artwork and illustrations scale without losing important details.
- Links and controls are usable with keyboard alone.
- Core content remains available with JavaScript unavailable or motion disabled.

---

# Phase 12 — Performance, Quality and Launch

**Goal:** Deliver a fast, reliable public portfolio.

## Tasks

- Optimise and resize images and SVG assets.
- Use lazy loading for below-the-fold media.
- Define social-sharing metadata and a page title.
- Add favicon and social preview assets.
- Add SEO descriptions and semantic page structure.
- Check for broken routes and external links.
- Run `npm run lint`.
- Run `npm run build`.
- Preview the production build.
- Test major interactions in the production build.

## Performance Targets

- Preserve a fast first paint.
- Keep the opening experience lightweight.
- Avoid blocking the main interface for the complete animation.
- Minimise unused libraries and visual assets.
- Avoid layout shift from fonts and images.

## Launch Checklist

- [ ] Name, title and profile details are final.
- [ ] Portrait and personal photographs are approved.
- [ ] Project descriptions and technology stacks are accurate.
- [ ] Project links are working.
- [ ] LinkedIn, GitHub and email are correct.
- [ ] Social sharing metadata is complete.
- [ ] Lighthouse and browser console checks pass.
- [ ] Desktop, tablet and mobile views are verified.
- [ ] Reduced-motion and keyboard experiences are verified.