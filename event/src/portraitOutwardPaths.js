// Exact connection vertices & outward-flowing technical curves in 768x768 portrait space.
// Each outward path begins directly at a facial junction from PORTRAIT_STROKES so the
// portrait lines appear to extend and evolve outward across the entire viewport.

export const PORTRAIT_PALETTE = {
  ivory: '#f4f0e8',
  ink: '#35383b',
  charcoal: '#262422',
  lavender: '#8d7f93',
  lavenderSoft: '#c9c4d8',
  blush: '#c38160',
  blushSoft: '#e5c9c8',
  sage: '#8fa189',
  sageSoft: '#c7d0c0',
  blue: '#8aa4b5',
  blueSoft: '#a8bbc8',
}

export const PORTRAIT_NODES = [
  { id: 'temple-left', x: 213.0, y: 308.25, color: PORTRAIT_PALETTE.lavender, radius: 5.2 },
  { id: 'brow-bridge', x: 351.75, y: 257.25, color: PORTRAIT_PALETTE.blush, radius: 5.0 },
  { id: 'crown-origin', x: 444.0, y: 150.0, color: PORTRAIT_PALETTE.lavender, radius: 4.8 },
  { id: 'ear-upper', x: 510.75, y: 332.25, color: PORTRAIT_PALETTE.blue, radius: 4.6 },
  { id: 'jaw-ear', x: 508.88, y: 393.38, color: PORTRAIT_PALETTE.blush, radius: 5.2 },
  { id: 'cheek-left', x: 232.54, y: 482.97, color: PORTRAIT_PALETTE.sage, radius: 4.4 },
  { id: 'chin-apex', x: 399.75, y: 615.75, color: PORTRAIT_PALETTE.lavender, radius: 5.4 },
  { id: 'mouth-left', x: 326.25, y: 493.88, color: PORTRAIT_PALETTE.blue, radius: 4.4 },
  { id: 'mouth-right', x: 449.25, y: 496.75, color: PORTRAIT_PALETTE.blush, radius: 4.8 },
]

export const OUTWARD_FLOW_PATHS = [
  {
    id: 'flow-crown-ne',
    d: 'M444.00 150.00 C468.00 32.00 596.00 -142.00 1120.00 -440.00',
    color: PORTRAIT_PALETTE.lavender,
    strokeWidth: 1.8,
    maskWidth: 360,
    delay: 0.0,
  },
  {
    id: 'flow-crown-nw',
    d: 'M444.00 150.00 C392.00 18.00 220.00 -150.00 -420.00 -410.00',
    color: PORTRAIT_PALETTE.blue,
    strokeWidth: 1.5,
    maskWidth: 320,
    delay: 0.05,
  },
  {
    id: 'flow-brow-nw',
    d: 'M351.75 257.25 C270.00 144.00 56.00 -24.00 -740.00 -280.00',
    color: PORTRAIT_PALETTE.blush,
    strokeWidth: 1.7,
    maskWidth: 350,
    delay: 0.04,
  },
  {
    id: 'flow-temple-w',
    d: 'M213.00 308.25 C64.00 282.00 -260.00 176.00 -1060.00 72.00',
    color: PORTRAIT_PALETTE.ink,
    strokeWidth: 1.9,
    maskWidth: 380,
    delay: 0.02,
  },
  {
    id: 'flow-temple-sw',
    d: 'M213.00 308.25 C78.00 398.00 -210.00 572.00 -1020.00 920.00',
    color: PORTRAIT_PALETTE.sage,
    strokeWidth: 1.5,
    maskWidth: 330,
    delay: 0.08,
  },
  {
    id: 'flow-cheek-sw',
    d: 'M232.54 482.97 C96.00 598.00 -180.00 820.00 -880.00 1280.00',
    color: PORTRAIT_PALETTE.lavender,
    strokeWidth: 1.6,
    maskWidth: 340,
    delay: 0.1,
  },
  {
    id: 'flow-chin-sw',
    d: 'M399.75 615.75 C354.00 790.00 180.00 1050.00 -220.00 1460.00',
    color: PORTRAIT_PALETTE.blush,
    strokeWidth: 1.75,
    maskWidth: 360,
    delay: 0.06,
  },
  {
    id: 'flow-chin-se',
    d: 'M399.75 615.75 C468.00 796.00 720.00 1040.00 1340.00 1440.00',
    color: PORTRAIT_PALETTE.ink,
    strokeWidth: 1.85,
    maskWidth: 390,
    delay: 0.05,
  },
  {
    id: 'flow-mouth-se',
    d: 'M449.25 496.75 C648.00 554.00 990.00 740.00 1760.00 1160.00',
    color: PORTRAIT_PALETTE.lavender,
    strokeWidth: 1.7,
    maskWidth: 370,
    delay: 0.07,
  },
  {
    id: 'flow-jaw-e',
    d: 'M508.88 393.38 C710.00 416.00 1060.00 490.00 1880.00 660.00',
    color: PORTRAIT_PALETTE.blush,
    strokeWidth: 1.8,
    maskWidth: 400,
    delay: 0.03,
  },
  {
    id: 'flow-ear-e',
    d: 'M510.75 332.25 C712.00 256.00 1090.00 148.00 1920.00 -20.00',
    color: PORTRAIT_PALETTE.blue,
    strokeWidth: 1.65,
    maskWidth: 370,
    delay: 0.04,
  },
  {
    id: 'flow-ear-ne',
    d: 'M544.87 361.59 C740.00 320.00 1120.00 278.00 1880.00 270.00',
    color: PORTRAIT_PALETTE.sage,
    strokeWidth: 1.45,
    maskWidth: 340,
    delay: 0.11,
  },
]

export const OUTWARD_HARMONIC_ARCS = [
  {
    id: 'harmonic-arc-inner',
    d: 'M140.00 140.00 C320.00 28.00 590.00 54.00 680.00 240.00 C768.00 422.00 660.00 656.00 460.00 712.00',
    color: PORTRAIT_PALETTE.lavenderSoft,
    delay: 0.14,
  },
  {
    id: 'harmonic-arc-outer',
    d: 'M-60.00 580.00 C80.00 840.00 480.00 920.00 760.00 770.00 C1040.00 620.00 1140.00 240.00 960.00 -40.00',
    color: PORTRAIT_PALETTE.blushSoft,
    delay: 0.18,
  },
  {
    id: 'harmonic-arc-sweep',
    d: 'M-240.00 120.00 C120.00 -180.00 780.00 -140.00 1240.00 260.00',
    color: PORTRAIT_PALETTE.blueSoft,
    delay: 0.22,
  },
]
