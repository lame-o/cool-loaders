"use client"

import { useState, useEffect, useRef, useMemo, memo, type CSSProperties } from "react"
import { cn } from "@/lib/utils"

// Preset patterns - each defines delays for a 3x3 grid [0,1,2,3,4,5,6,7,8]
// Grid layout:
// [0] [1] [2]
// [3] [4] [5]
// [6] [7] [8]
//
// Optional properties:
// - active: which cells are visible (true/false or 1/0), defaults to all true
// - intensity: per-cell strength multiplier (0-1), affects max opacity proportionally

export interface PatternConfig {
  name?: string
  delays: number[]
  duration: number
  /** Which cells are active/visible. Use false/0 to hide a cell entirely */
  active?: (boolean | 0 | 1)[]
  /** Per-cell intensity multiplier (0-1). Affects the max opacity for each cell */
  intensity?: number[]
}

export const loaderPatterns: Record<string, PatternConfig> = {
  // Classic patterns - all cells active
  "wave-lr": {
    name: "Wave Left-Right",
    delays: [0, 100, 200, 0, 100, 200, 0, 100, 200],
    duration: 600,
  },
  "wave-rl": {
    name: "Wave Right-Left",
    delays: [200, 100, 0, 200, 100, 0, 200, 100, 0],
    duration: 600,
  },
  "wave-tb": {
    name: "Wave Top-Bottom",
    delays: [0, 0, 0, 100, 100, 100, 200, 200, 200],
    duration: 600,
  },
  "wave-bt": {
    name: "Wave Bottom-Top",
    delays: [200, 200, 200, 100, 100, 100, 0, 0, 0],
    duration: 600,
  },
  "diagonal-tl": {
    name: "Diagonal Top-Left",
    delays: [0, 50, 100, 50, 100, 150, 100, 150, 200],
    duration: 500,
  },
  "diagonal-br": {
    name: "Diagonal Bottom-Right",
    delays: [200, 150, 100, 150, 100, 50, 100, 50, 0],
    duration: 500,
  },
  spiral: {
    name: "Spiral",
    delays: [0, 50, 100, 250, 300, 150, 200, 350, 400],
    duration: 700,
  },
  "spiral-reverse": {
    name: "Spiral Reverse",
    delays: [400, 350, 200, 150, 300, 250, 100, 50, 0],
    duration: 700,
  },
  pulse: {
    name: "Pulse Center",
    delays: [200, 100, 200, 100, 0, 100, 200, 100, 200],
    duration: 500,
  },
  "pulse-out": {
    name: "Pulse Outward",
    delays: [0, 100, 0, 100, 200, 100, 0, 100, 0],
    duration: 500,
  },
  checkerboard: {
    name: "Checkerboard",
    delays: [0, 150, 0, 150, 0, 150, 0, 150, 0],
    duration: 400,
  },
  random: {
    name: "Random",
    delays: [120, 40, 180, 80, 200, 0, 160, 100, 60],
    duration: 500,
  },
  cascade: {
    name: "Cascade",
    delays: [0, 40, 80, 120, 160, 200, 240, 280, 320],
    duration: 600,
  },
  snake: {
    name: "Snake",
    delays: [0, 50, 100, 250, 200, 150, 300, 350, 400],
    duration: 700,
  },

  // Sparse patterns - not all cells lit
  "corners-only": {
    name: "Corners Only",
    delays: [0, 0, 100, 0, 0, 0, 100, 0, 200],
    duration: 500,
    active: [1, 0, 1, 0, 0, 0, 1, 0, 1],
  },
  "cross": {
    name: "Cross",
    delays: [0, 0, 0, 0, 50, 0, 0, 100, 0],
    duration: 400,
    active: [0, 1, 0, 1, 1, 1, 0, 1, 0],
  },
  "x-pattern": {
    name: "X Pattern",
    delays: [0, 0, 0, 0, 100, 0, 200, 0, 200],
    duration: 500,
    active: [1, 0, 1, 0, 1, 0, 1, 0, 1],
  },
  "l-shape": {
    name: "L Shape",
    delays: [0, 0, 0, 50, 0, 0, 100, 150, 200],
    duration: 500,
    active: [1, 0, 0, 1, 0, 0, 1, 1, 1],
  },
  "dots-vertical": {
    name: "Dots Vertical",
    delays: [0, 0, 0, 100, 0, 0, 200, 0, 0],
    duration: 500,
    active: [1, 0, 0, 1, 0, 0, 1, 0, 0],
  },
  "dots-horizontal": {
    name: "Dots Horizontal",
    delays: [0, 100, 200, 0, 0, 0, 0, 0, 0],
    duration: 500,
    active: [1, 1, 1, 0, 0, 0, 0, 0, 0],
  },
  "center-only": {
    name: "Center Only",
    delays: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    duration: 600,
    active: [0, 0, 0, 0, 1, 0, 0, 0, 0],
  },
  "ring": {
    name: "Ring",
    delays: [0, 50, 100, 250, 0, 150, 200, 300, 350],
    duration: 600,
    active: [1, 1, 1, 1, 0, 1, 1, 1, 1],
  },
  // Ring rotation variations — clockwise: 0→1→2→5→8→7→6→3
  "ring-slosh": {
    name: "Ring Slosh",
    // Original sloshy feel with gentle center
    delays: [0, 120, 240, 840, 480, 360, 720, 600, 480],
    duration: 600,
    active: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    intensity: [1, 0.7, 0.5, 0.5, 0.2, 0.7, 0.5, 0.7, 1],
  },
  "ring-flood": {
    name: "Ring Flood",
    // Very long duration = most of ring lit at once, looks full/flooded
    delays: [0, 100, 200, 700, 400, 300, 600, 500, 400],
    duration: 900,
    active: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    intensity: [1, 0.9, 0.8, 0.7, 0.35, 0.8, 0.7, 0.8, 0.9],
  },
  "ring-slow": {
    name: "Ring Slow",
    // Slow meditative rotation, ring stays mostly lit
    delays: [0, 200, 400, 1400, 800, 600, 1200, 1000, 800],
    duration: 1000,
    active: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    intensity: [1, 0.85, 0.7, 0.6, 0.25, 0.7, 0.6, 0.7, 0.85],
  },
  "ring-fast": {
    name: "Ring Fast",
    // Quick spin, still smooth, ~3-4 cells lit at once
    delays: [0, 60, 120, 420, 240, 180, 360, 300, 240],
    duration: 400,
    active: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    intensity: [1, 0.8, 0.6, 0.5, 0.15, 0.6, 0.5, 0.6, 0.8],
  },
  "ring-reverse": {
    name: "Ring Reverse",
    // Counter-clockwise: 0→3→6→7→8→5→2→1
    delays: [0, 700, 600, 100, 400, 500, 200, 300, 400],
    duration: 600,
    active: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    intensity: [1, 0.7, 0.5, 0.7, 0.2, 0.5, 0.7, 0.5, 0.7],
  },
  "ring-breathe": {
    name: "Ring Breathe",
    // Ring rotates while center breathes strongly
    delays: [0, 120, 240, 840, 0, 360, 720, 600, 480],
    duration: 800,
    active: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    intensity: [0.8, 0.7, 0.6, 0.5, 1, 0.6, 0.5, 0.6, 0.7],
  },
  "ring-chase": {
    name: "Ring Chase",
    // Two points chasing each other (opposite sides of ring)
    delays: [0, 100, 200, 700, 0, 300, 400, 500, 600],
    duration: 500,
    active: [1, 1, 1, 1, 0, 1, 1, 1, 1],
    intensity: [1, 0.5, 0.2, 0.5, 0, 0.2, 1, 0.5, 0.2],
  },
  "ring-thick": {
    name: "Ring Thick",
    // Extra long duration = almost entire ring lit, subtle rotation
    delays: [0, 80, 160, 560, 320, 240, 480, 400, 320],
    duration: 1200,
    active: [1, 1, 1, 1, 1, 1, 1, 1, 1],
    intensity: [1, 0.95, 0.9, 0.85, 0.4, 0.9, 0.85, 0.9, 0.95],
  },

  // Intensity patterns - varying strength per cell
  "fade-center": {
    name: "Fade to Center",
    delays: [0, 50, 0, 50, 100, 50, 0, 50, 0],
    duration: 600,
    intensity: [0.3, 0.5, 0.3, 0.5, 1, 0.5, 0.3, 0.5, 0.3],
  },
  "fade-corner": {
    name: "Fade from Corner",
    delays: [0, 50, 100, 50, 100, 150, 100, 150, 200],
    duration: 600,
    intensity: [1, 0.8, 0.6, 0.8, 0.6, 0.4, 0.6, 0.4, 0.2],
  },
  "gradient-lr": {
    name: "Gradient Left-Right",
    delays: [0, 50, 100, 0, 50, 100, 0, 50, 100],
    duration: 500,
    intensity: [1, 0.6, 0.3, 1, 0.6, 0.3, 1, 0.6, 0.3],
  },
  "gradient-tb": {
    name: "Gradient Top-Bottom",
    delays: [0, 0, 0, 50, 50, 50, 100, 100, 100],
    duration: 500,
    intensity: [1, 1, 1, 0.6, 0.6, 0.6, 0.3, 0.3, 0.3],
  },
  "spotlight": {
    name: "Spotlight",
    delays: [200, 100, 200, 100, 0, 100, 200, 100, 200],
    duration: 700,
    intensity: [0.15, 0.3, 0.15, 0.3, 1, 0.3, 0.15, 0.3, 0.15],
  },
  "heartbeat": {
    name: "Heartbeat",
    delays: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    duration: 400,
    active: [0, 1, 0, 1, 1, 1, 0, 1, 0],
    intensity: [0, 0.7, 0, 0.7, 1, 0.7, 0, 0.5, 0],
  },
  "radar": {
    name: "Radar",
    delays: [0, 100, 200, 0, 0, 0, 0, 0, 0],
    duration: 600,
    active: [1, 1, 1, 0, 0, 0, 0, 0, 0],
    intensity: [1, 0.6, 0.3, 0, 0, 0, 0, 0, 0],
  },
  "breathing": {
    name: "Breathing",
    delays: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    duration: 1200,
    intensity: [0.4, 0.6, 0.4, 0.6, 1, 0.6, 0.4, 0.6, 0.4],
  },

  // Creative patterns — varied duration/delay ratios for distinct motion feels

  // === One-at-a-time chasers (short duration, wide delay spread) ===
  "fireflies": {
    name: "Fireflies",
    // duration 150 across 1200ms of delays → only ~1 cell lit at a time
    delays: [0, 400, 900, 200, 1100, 600, 100, 800, 500],
    duration: 150,
    active: [1, 0, 1, 1, 1, 0, 0, 1, 1],
    intensity: [0.6, 0, 1, 0.4, 0.8, 0, 0, 1, 0.5],
  },
  "wanderer": {
    name: "Wanderer",
    // single dot bouncing across non-adjacent cells
    delays: [0, 500, 200, 800, 400, 1000, 600, 300, 900],
    duration: 160,
  },
  "lone-blink": {
    name: "Lone Blink",
    // one cell blinks, then another far away, then another
    delays: [0, 0, 700, 0, 350, 0, 0, 0, 1050],
    duration: 180,
    active: [1, 0, 1, 0, 1, 0, 0, 0, 1],
    intensity: [1, 0, 0.6, 0, 0.8, 0, 0, 0, 0.4],
  },

  // === Staccato bursts (very short duration, moderate spread) ===
  "glitch": {
    name: "Glitch",
    // 100ms flashes scattered randomly — chaotic strobing
    delays: [30, 270, 80, 350, 0, 190, 420, 130, 310],
    duration: 100,
    intensity: [1, 0.4, 0.8, 0.2, 0.6, 1, 0.3, 0.9, 0.5],
  },
  "popcorn": {
    name: "Popcorn",
    // short pops on non-adjacent edge cells only
    delays: [0, 250, 600, 400, 0, 150, 500, 0, 350],
    duration: 120,
    active: [0, 1, 0, 1, 0, 1, 0, 1, 0],
    intensity: [0, 1, 0, 0.5, 0, 0.8, 0, 0.3, 0],
  },
  "static": {
    name: "Static",
    // every cell fires with tiny 80ms flash, all scrambled
    delays: [50, 310, 130, 400, 0, 220, 170, 350, 90],
    duration: 80,
    intensity: [0.6, 1, 0.3, 0.8, 0.5, 0.4, 1, 0.2, 0.7],
  },

  // === Grouped clusters (cells fire in distinct batches) ===
  "two-step": {
    name: "Two Step",
    // group A (top-right, mid-left, bottom-center) fires, then group B
    delays: [600, 0, 0, 0, 600, 600, 0, 0, 600],
    duration: 300,
    active: [1, 1, 0, 0, 1, 1, 1, 0, 1],
    intensity: [0.4, 1, 0, 0, 0.7, 0.4, 1, 0, 0.7],
  },
  "scatter": {
    name: "Scatter",
    // three groups staggered: corners → edges → stragglers
    delays: [0, 400, 0, 400, 800, 400, 0, 800, 0],
    duration: 200,
    active: [1, 0, 1, 1, 1, 0, 1, 1, 1],
    intensity: [1, 0, 0.5, 0.7, 0.3, 0, 0.5, 0.3, 1],
  },
  "volley": {
    name: "Volley",
    // left column fires together, then right, then center
    delays: [0, 500, 250, 0, 500, 250, 0, 500, 250],
    duration: 200,
    intensity: [1, 0.5, 0.8, 0.7, 0.5, 0.8, 1, 0.5, 0.8],
  },

  // === Sparse shapes with chase motion ===
  "orbit": {
    name: "Orbit",
    // ring cells fire one at a time in scrambled order
    delays: [0, 200, 400, 1000, 0, 600, 1200, 1400, 800],
    duration: 180,
    active: [1, 1, 1, 1, 0, 1, 1, 1, 1],
    intensity: [1, 0.7, 0.4, 0.4, 0, 0.7, 0.2, 0.3, 1],
  },
  "slash": {
    name: "Slash",
    // diagonal cells fire one after another with long gaps
    delays: [0, 0, 0, 0, 350, 0, 700, 0, 0],
    duration: 180,
    active: [0, 0, 1, 0, 1, 0, 1, 0, 0],
  },
  "backslash": {
    name: "Backslash",
    delays: [0, 0, 0, 0, 350, 0, 0, 0, 700],
    duration: 180,
    active: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  },
  "drops": {
    name: "Drops",
    // only 3 cells, widely spaced in time — drip... drip... drip
    delays: [0, 0, 0, 600, 0, 0, 0, 0, 1200],
    duration: 250,
    active: [1, 0, 0, 0, 0, 1, 0, 0, 1],
    intensity: [1, 0, 0, 0, 0, 0.6, 0, 0, 0.3],
  },

  // === Slow organic (long duration, varied intensity) ===
  "embers": {
    name: "Embers",
    // everything pulses slowly but at very different brightness
    delays: [0, 300, 100, 500, 200, 400, 150, 350, 250],
    duration: 1400,
    active: [1, 0, 1, 1, 0, 1, 0, 1, 0],
    intensity: [0.2, 0, 1, 0.5, 0, 0.3, 0, 0.8, 0],
  },
  "deep-breath": {
    name: "Deep Breath",
    // all 9 cells, zero delay, very long duration — unified slow pulse
    delays: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    duration: 2000,
    intensity: [0.3, 0.5, 0.3, 0.5, 1, 0.5, 0.3, 0.5, 0.3],
  },
  "lava": {
    name: "Lava",
    // slow, slightly staggered, sparse — organic ooze
    delays: [0, 600, 0, 200, 0, 400, 0, 800, 0],
    duration: 1200,
    active: [1, 1, 0, 0, 1, 1, 0, 1, 0],
    intensity: [0.8, 0.3, 0, 0, 1, 0.5, 0, 0.2, 0],
  },

  // === Pair/minimal (2-3 cells only, interesting positions) ===
  "seesaw": {
    name: "Seesaw",
    // opposite corners alternate
    delays: [0, 0, 0, 0, 0, 0, 0, 0, 400],
    duration: 300,
    active: [1, 0, 0, 0, 0, 0, 0, 0, 1],
  },
  "pingpong": {
    name: "Ping Pong",
    // left edge → right edge with gap
    delays: [0, 0, 500, 0, 0, 500, 0, 0, 500],
    duration: 200,
    active: [1, 0, 1, 1, 0, 1, 1, 0, 1],
    intensity: [1, 0, 0.5, 0.6, 0, 0.6, 0.5, 0, 1],
  },
  "triplet": {
    name: "Triplet",
    // three isolated cells fire one at a time
    delays: [0, 0, 0, 0, 500, 0, 1000, 0, 0],
    duration: 200,
    active: [0, 0, 1, 0, 1, 0, 1, 0, 0],
  },
  "confetti": {
    name: "Confetti",
    // every cell with wildly different delays and intensities, short flash
    delays: [200, 50, 550, 0, 400, 150, 650, 300, 500],
    duration: 130,
    intensity: [0.5, 1, 0.2, 0.9, 0.35, 0.7, 0.15, 0.8, 0.4],
  },
}

export type LoaderPattern = keyof typeof loaderPatterns

/** Wrapper that only animates the loader on hover of the nearest interactive/card ancestor */
export const HoverGridLoader = memo(function HoverGridLoader(props: GridLoaderProps) {
  const [isHovered, setIsHovered] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Walk up the DOM to find the nearest card-like container
    const container = el.closest("button, [data-hover-target], .rounded-lg, [class*='Card'], [role='option']") as HTMLElement | null
    const target = container || el
    const win = el.ownerDocument.defaultView ?? window

    const onEnter = () => setIsHovered(true)
    const onLeave = () => setIsHovered(false)

    target.addEventListener("mouseenter", onEnter)
    target.addEventListener("mouseleave", onLeave)

    // Check prefers-reduced-motion from the correct window context
    const mql = win.matchMedia("(prefers-reduced-motion: reduce)")
    if (mql.matches) setIsHovered(false)

    return () => {
      target.removeEventListener("mouseenter", onEnter)
      target.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <div ref={ref}>
      <GridLoader {...props} paused={!isHovered} />
    </div>
  )
})

interface GridLoaderProps {
  /** Preset pattern name or custom config */
  pattern?: LoaderPattern | PatternConfig
  /** Size of each cell in pixels */
  cellSize?: number
  /** Custom class for the container */
  className?: string
  /** Custom class for each cell */
  cellClassName?: string
  /** Min opacity value (0-1) */
  minOpacity?: number
  /** Max opacity value (0-1) */
  maxOpacity?: number
  /** Color of the cells (any valid CSS color) */
  color?: string
  /** Per-cell color overrides (length 9). Takes precedence over color. */
  cellColors?: string[]
  /** Blur amount in pixels for glow effect */
  blur?: number
  /** Glow spread/size multiplier (1 = same size, 2 = double) */
  glowSize?: number
  /** Glow intensity/opacity (0-1) */
  glowIntensity?: number
  /** Pause the animation */
  paused?: boolean
  /** Speed multiplier (0.5 = half speed, 2 = double speed) */
  speed?: number
  /** Trail/persistence amount (0 = cells go dark between pulses, 1 = cells stay lit at minOpacity) */
  trail?: number
}

/** A step in a loader sequence */
export interface SequenceStep {
  pattern: LoaderPattern | PatternConfig
  color: string
  /** How many animation cycles to run before moving to next step */
  cycles?: number
}

interface SequenceGridLoaderProps extends Omit<GridLoaderProps, 'pattern' | 'color'> {
  /** Array of pattern/color combinations to cycle through */
  sequence: SequenceStep[]
  /** Transition duration in ms between steps */
  transitionDuration?: number
}

export const GridLoader = memo(function GridLoader({
  pattern = "wave-lr",
  cellSize = 8,
  className,
  cellClassName,
  minOpacity = 0.2,
  maxOpacity = 1,
  color = "#3b82f6",
  cellColors,
  blur = 0,
  glowSize = 1,
  glowIntensity = 0.5,
  paused = false,
  speed = 1,
  trail = 0,
}: GridLoaderProps) {
  const config =
    typeof pattern === "string" ? loaderPatterns[pattern] : pattern

  // Normalize active array (convert 0/1 to boolean, default to all true)
  const activeArray = useMemo(() => {
    if (!config.active) return Array(9).fill(true)
    return config.active.map((v) => Boolean(v))
  }, [config.active])

  // Normalize intensity array (default to all 1)
  const intensityArray = useMemo(() => {
    if (!config.intensity) return Array(9).fill(1)
    return config.intensity
  }, [config.intensity])

  // Compute resting opacities that reflect the pattern's active/intensity layout
  const restingOpacities = useMemo(() => {
    return Array.from({ length: 9 }, (_, i) => {
      if (!activeArray[i]) return 0
      return minOpacity * intensityArray[i]
    })
  }, [activeArray, intensityArray, minOpacity])

  const [opacities, setOpacities] = useState<number[]>(restingOpacities)

  // Reset opacities to resting state when pattern changes and we're paused
  useEffect(() => {
    setOpacities(restingOpacities)
  }, [restingOpacities])

  // Clamp speed to a sensible range
  const clampedSpeed = Math.max(0.1, Math.min(speed, 5))

  useEffect(() => {
    if (paused) return

    // Honor prefers-reduced-motion
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (mql.matches) return

    const { delays, duration } = config
    // Apply speed multiplier — higher speed = shorter timings
    const scaledDelays = delays.map((d) => d / clampedSpeed)
    const scaledDuration = duration / clampedSpeed
    const halfDuration = scaledDuration / 2
    const startTimes = scaledDelays.map((d) => performance.now() + d)

    // Find the total cycle time (max delay + full duration)
    const maxDelay = Math.max(...scaledDelays)
    const cycleTime = maxDelay + scaledDuration

    let animationFrame: number

    const animate = () => {
      const now = performance.now()

      const newOpacities = scaledDelays.map((_, i) => {
        // If cell is not active, return 0 opacity
        if (!activeArray[i]) return 0

        // Calculate the cell's max opacity based on intensity
        const cellMaxOpacity = minOpacity + (maxOpacity - minOpacity) * intensityArray[i]
        const cellMinOpacity = minOpacity * intensityArray[i]

        // Calculate position in the cycle
        const elapsed = (now - startTimes[i]) % cycleTime
        const cellStart = scaledDelays[i]

        // Adjust for the delay within the cycle
        const adjustedElapsed = (elapsed - cellStart + cycleTime) % cycleTime

        if (adjustedElapsed < halfDuration) {
          // Fading in
          const progress = adjustedElapsed / halfDuration
          return cellMinOpacity + (cellMaxOpacity - cellMinOpacity) * progress
        } else if (adjustedElapsed < scaledDuration) {
          // Fading out
          const progress = (adjustedElapsed - halfDuration) / halfDuration
          return cellMaxOpacity - (cellMaxOpacity - cellMinOpacity) * progress
        } else {
          // Waiting for next cycle — trail controls how much cells stay lit
          return cellMinOpacity * trail
        }
      })

      setOpacities(newOpacities)
      animationFrame = requestAnimationFrame(animate)
    }

    animationFrame = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(animationFrame)
  }, [config, minOpacity, maxOpacity, activeArray, intensityArray, paused, clampedSpeed, trail])

  return (
    <div
      className={cn("inline-grid grid-cols-3", className)}
      role="status"
      aria-label="Loading"
    >
{opacities.map((opacity, i) => {
        const cellColor = cellColors?.[i] ?? color
        const hasGlow = blur > 0 || glowSize > 1
        const glowOffset = (cellSize * glowSize - cellSize) / 2

        return (
          <div
            key={i}
            className="relative"
            style={{
              width: `${cellSize}px`,
              height: `${cellSize}px`,
            }}
          >
            {/* Glow layer (behind) */}
            {hasGlow && (
              <div
                className={cn("absolute pointer-events-none", cellClassName)}
                style={{
                  width: `${cellSize * glowSize}px`,
                  height: `${cellSize * glowSize}px`,
                  top: `-${glowOffset}px`,
                  left: `-${glowOffset}px`,
                  backgroundColor: cellColor,
                  opacity: opacity * glowIntensity,
                  filter: `blur(${blur}px)`,
                }}
              />
            )}
            {/* Main cell */}
            <div
              className={cn("absolute inset-0", cellClassName)}
              style={{
                backgroundColor: cellColor,
                opacity,
              }}
            />
          </div>
        )
      })}
      <span className="sr-only">{"Loading\u2026"}</span>
    </div>
  )
})

/** Parse a hex color string to [r, g, b] */
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "")
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ]
}

/** Interpolate between two hex colors by t (0-1) */
function interpolateColor(from: string, to: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(from)
  const [r2, g2, b2] = hexToRgb(to)
  const r = Math.round(r1 + (r2 - r1) * t)
  const g = Math.round(g1 + (g2 - g1) * t)
  const b = Math.round(b1 + (b2 - b1) * t)
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`
}

// Order in which cells flip color during a staggered transition (spiral outward from center)
const CELL_TRANSITION_ORDER = [4, 1, 3, 5, 7, 0, 2, 6, 8]

/** Loader that cycles through a sequence of pattern/color steps with smooth transitions */
export const SequenceGridLoader = memo(function SequenceGridLoader({
  sequence,
  transitionDuration = 400,
  cellSize = 8,
  className,
  cellClassName,
  minOpacity = 0.2,
  maxOpacity = 1,
  blur = 0,
  glowSize = 1,
  glowIntensity = 0.5,
  paused = false,
  speed = 1,
  trail = 0,
}: SequenceGridLoaderProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [nextIndex, setNextIndex] = useState<number | null>(null)
  // Per-cell blend: 0 = current color, 1 = next color
  const [cellBlends, setCellBlends] = useState<number[]>(Array(9).fill(0))
  const cycleCountRef = useRef(0)
  const lastCycleTimeRef = useRef(performance.now())

  // Clamp index when sequence shrinks (e.g. step deleted)
  const safeIndex = Math.min(currentIndex, sequence.length - 1)
  useEffect(() => {
    if (safeIndex !== currentIndex) {
      setCurrentIndex(safeIndex)
      setNextIndex(null)
    }
  }, [safeIndex, currentIndex])

  const currentStep = sequence[safeIndex]

  const currentConfig =
    currentStep == null
      ? null
      : typeof currentStep.pattern === "string"
        ? loaderPatterns[currentStep.pattern]
        : currentStep.pattern

  // Track animation cycles to know when to advance
  const clampedSpeed = Math.max(0.1, Math.min(speed, 5))
  const cycleDuration = useMemo(() => {
    if (!currentConfig) return 1000
    const { delays, duration } = currentConfig
    const maxDelay = Math.max(...delays)
    return (maxDelay + duration) / clampedSpeed
  }, [currentConfig, clampedSpeed])

  const targetCycles = currentStep?.cycles ?? 3

  // The color transition spans multiple full animation cycles so intermediary
  // colors are visible for several rotations. We guarantee at least 3 cycles
  // worth of time, scaled by the transitionDuration slider.
  const transitionTime = useMemo(() => {
    const minCycles = 3
    const sliderCycles = Math.max(minCycles, Math.round(transitionDuration / cycleDuration * 3))
    return sliderCycles * cycleDuration
  }, [transitionDuration, cycleDuration])

  useEffect(() => {
    if (paused || sequence.length <= 1) return

    cycleCountRef.current = 0
    lastCycleTimeRef.current = performance.now()

    let frame: number
    let transitioning = false

    const tick = () => {
      const now = performance.now()

      if (!transitioning) {
        const elapsed = now - lastCycleTimeRef.current

        if (elapsed >= cycleDuration) {
          cycleCountRef.current += 1
          lastCycleTimeRef.current = now

          if (cycleCountRef.current >= targetCycles) {
            // Begin the staggered per-cell color transition
            const next = (safeIndex + 1) % sequence.length
            setNextIndex(next)
            transitioning = true

            const transStart = performance.now()
            // Wide stagger: each cell starts blending at a different point in the
            // transition window.  The first cell begins immediately; the last cell
            // starts ~40% in.  Each cell's individual fade lasts ~70% of the total
            // transition time, so there is heavy overlap and many intermediary colors
            // are visible simultaneously across cells for several animation rotations.
            const staggerWindow = transitionTime * 0.4
            const cellFadeDuration = transitionTime * 0.7
            const cellStagger = Array(9).fill(0)
            CELL_TRANSITION_ORDER.forEach((cellIdx, rank) => {
              cellStagger[cellIdx] =
                (rank / (CELL_TRANSITION_ORDER.length - 1)) * staggerWindow
            })

            const animateBlend = () => {
              const now = performance.now()
              const globalElapsed = now - transStart

              const blends = Array.from({ length: 9 }, (_, i) => {
                const cellElapsed = globalElapsed - cellStagger[i]
                if (cellElapsed <= 0) return 0
                const t = Math.min(cellElapsed / cellFadeDuration, 1)
                // Smooth ease-in-out per cell for a gradual color shift
                return t < 0.5
                  ? 2 * t * t
                  : 1 - Math.pow(-2 * t + 2, 2) / 2
              })

              setCellBlends(blends)

              if (globalElapsed < transitionTime) {
                frame = requestAnimationFrame(animateBlend)
              } else {
                // Transition complete — swap
                setCurrentIndex(next)
                setNextIndex(null)
                setCellBlends(Array(9).fill(0))
                cycleCountRef.current = 0
                lastCycleTimeRef.current = performance.now()
                transitioning = false
                frame = requestAnimationFrame(tick)
              }
            }
            frame = requestAnimationFrame(animateBlend)
            return
          }
        }
      }

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [
    safeIndex,
    cycleDuration,
    targetCycles,
    transitionTime,
    paused,
    sequence,
  ])

  if (sequence.length === 0) return null

  // Build per-cell colors: interpolate between current and next color per cell
  const nextStep = nextIndex !== null ? sequence[nextIndex] : null
  const perCellColors = useMemo(() => {
    if (!nextStep) return undefined
    return Array.from({ length: 9 }, (_, i) => {
      const blend = cellBlends[i]
      if (blend <= 0) return currentStep.color
      if (blend >= 1) return nextStep.color
      return interpolateColor(currentStep.color, nextStep.color, blend)
    })
  }, [currentStep.color, nextStep?.color, cellBlends, nextStep])

  // Use the next pattern once a cell has fully transitioned
  const activePattern = useMemo(() => {
    if (!nextStep || !nextIndex) return currentStep.pattern
    // Once more than half the cells have flipped, switch to the next pattern
    const flippedCount = cellBlends.filter(b => b >= 1).length
    return flippedCount > 4 ? nextStep.pattern : currentStep.pattern
  }, [currentStep.pattern, nextStep, nextIndex, cellBlends])

  // Fixed-size wrapper to prevent height changes during transitions
  const containerStyle: CSSProperties = {
    width: `${cellSize * 3}px`,
    height: `${cellSize * 3}px`,
  }

  return (
    <div className={cn("relative", className)} style={containerStyle}>
      <div className="absolute inset-0">
        <GridLoader
          pattern={activePattern}
          color={currentStep.color}
          cellColors={perCellColors}
          cellSize={cellSize}
          cellClassName={cellClassName}
          minOpacity={minOpacity}
          maxOpacity={maxOpacity}
          blur={blur}
          glowSize={glowSize}
          glowIntensity={glowIntensity}
          speed={speed}
          trail={trail}
        />
      </div>
    </div>
  )
})
