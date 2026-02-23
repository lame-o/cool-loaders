"use client"

import { useState, useEffect } from "react"
import {
  GridLoader,
  HoverGridLoader,
  loaderPatterns,
  type LoaderPattern,
} from "@/components/ui/grid-loader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Moon, Sun, Layers } from "lucide-react"
import NextLink from "next/link"

const colorPresets = [
  { name: "Blue", value: "#3b82f6" },
  { name: "Emerald", value: "#10b981" },
  { name: "Rose", value: "#f43f5e" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Violet", value: "#8b5cf6" },
  { name: "Cyan", value: "#06b6d4" },
]

export default function LoaderDemo() {
  const [selectedPattern, setSelectedPattern] =
    useState<LoaderPattern>("wave-lr")
  const [cellSize, setCellSize] = useState(10)
  const [minOpacity, setMinOpacity] = useState(0.15)
  const [maxOpacity, setMaxOpacity] = useState(1)
  const [color, setColor] = useState("#3b82f6")
  const [blur, setBlur] = useState(4)
  const [glowSize, setGlowSize] = useState(1.5)
  const [glowIntensity, setGlowIntensity] = useState(0.6)
  const [speed, setSpeed] = useState(1)
  const [trail, setTrail] = useState(0)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    setIsDark(prefersDark)
    if (prefersDark) {
      document.documentElement.classList.add("dark")
    }
  }, [])

  const toggleDarkMode = () => {
    setIsDark(!isDark)
    document.documentElement.classList.toggle("dark")
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground text-balance">
              Grid Loader Component
            </h1>
            <p className="text-muted-foreground">
              No keyframes. Just per-pixel delay arrays + duration.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <NextLink href="/sequence-builder">
              <Button variant="outline" size="sm">
                <Layers className="h-4 w-4 mr-1.5" />
                Sequence Builder
              </Button>
            </NextLink>
            <Button variant="outline" size="icon" onClick={toggleDarkMode}>
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span className="sr-only">Toggle dark mode</span>
            </Button>
          </div>
        </div>

        {/* Interactive Playground */}
        <Card>
          <CardHeader>
            <CardTitle>Playground</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-center py-16 rounded-lg bg-muted/50">
              <GridLoader
                pattern={selectedPattern}
                cellSize={cellSize}
                minOpacity={minOpacity}
                maxOpacity={maxOpacity}
                color={color}
                blur={blur}
                glowSize={glowSize}
                glowIntensity={glowIntensity}
                speed={speed}
                trail={trail}
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Pattern</Label>
                <Select
                  value={selectedPattern}
                  onValueChange={(v) => setSelectedPattern(v as LoaderPattern)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(loaderPatterns).map(([key, { name }]) => (
                      <SelectItem key={key} value={key}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex flex-wrap items-center gap-2">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setColor(preset.value)}
                      className={`w-8 h-8 rounded-md border-2 transition-colors transition-transform ${
                        color === preset.value
                          ? "border-foreground scale-110"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: preset.value }}
                      aria-label={`Select ${preset.name} color`}
                    />
                  ))}
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-8 h-8 rounded-md border border-border cursor-pointer"
                    aria-label="Pick a custom color"
                  />
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => {
                      const val = e.target.value
                      if (/^#[0-9A-Fa-f]{0,6}$/.test(val) || val === "") {
                        setColor(val || "#")
                      }
                    }}
                    onBlur={() => {
                      if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
                        setColor("#3b82f6")
                      }
                    }}
                    className="w-20 h-8 text-sm font-mono tabular-nums text-center rounded-md border bg-background px-2"
                    aria-label="Hex color value"
                    placeholder="#hex\u2026"
                    autoComplete="off"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="tabular-nums">Cell Size: {cellSize}px</Label>
                <Slider
                  value={[cellSize]}
                  onValueChange={([v]) => setCellSize(v)}
                  min={4}
                  max={24}
                  step={1}
                />
              </div>

              <div className="space-y-2">
                <Label className="tabular-nums">
                  Opacity Range: {minOpacity.toFixed(2)} &ndash; {maxOpacity.toFixed(2)}
                </Label>
                <Slider
                  value={[minOpacity, maxOpacity]}
                  onValueChange={([min, max]) => {
                    setMinOpacity(min)
                    setMaxOpacity(max)
                  }}
                  min={0}
                  max={1}
                  step={0.05}
                />
              </div>

              <div className="space-y-2">
                <Label className="tabular-nums">Speed: {speed.toFixed(1)}x</Label>
                <Slider
                  value={[speed]}
                  onValueChange={([v]) => setSpeed(v)}
                  min={0.2}
                  max={3}
                  step={0.1}
                />
              </div>

              <div className="space-y-2">
                <Label className="tabular-nums">Trail: {(trail * 100).toFixed(0)}%</Label>
                <Slider
                  value={[trail]}
                  onValueChange={([v]) => setTrail(v)}
                  min={0}
                  max={1}
                  step={0.05}
                />
              </div>
            </div>

            {/* Glow Controls */}
            <div className="pt-4 border-t">
              <Label className="text-base font-semibold mb-4 block">Glow Effects</Label>
              <div className="grid gap-6 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label className="tabular-nums">Blur: {blur}px</Label>
                  <Slider
                    value={[blur]}
                    onValueChange={([v]) => setBlur(v)}
                    min={0}
                    max={20}
                    step={1}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="tabular-nums">Glow Size: {glowSize.toFixed(1)}x</Label>
                  <Slider
                    value={[glowSize]}
                    onValueChange={([v]) => setGlowSize(v)}
                    min={1}
                    max={3}
                    step={0.1}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="tabular-nums">Glow Intensity: {(glowIntensity * 100).toFixed(0)}%</Label>
                  <Slider
                    value={[glowIntensity]}
                    onValueChange={([v]) => setGlowIntensity(v)}
                    min={0}
                    max={1}
                    step={0.05}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-md bg-muted p-4">
              <p className="text-xs font-mono text-muted-foreground mb-2">
                Current config:
              </p>
              <pre className="text-xs font-mono text-foreground overflow-x-auto">
{`<GridLoader
  pattern="${selectedPattern}"
  cellSize={${cellSize}}
  minOpacity={${minOpacity}}
  maxOpacity={${maxOpacity}}
  color="${color}"
  blur={${blur}}
  glowSize={${glowSize}}
  glowIntensity={${glowIntensity}}
  speed={${speed}}
  trail={${trail}}
/>`}
              </pre>
            </div>
          </CardContent>
        </Card>

        {/* All Patterns Gallery */}
        <Card>
          <CardHeader>
            <CardTitle>All Patterns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {Object.entries(loaderPatterns).map(([key, { name }]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedPattern(key as LoaderPattern)}
                  className={`gallery-item flex flex-col items-center gap-3 p-6 rounded-lg border transition-colors focus-visible:ring-2 focus-visible:ring-ring hover:bg-muted/50 ${
                    selectedPattern === key
                      ? "border-primary bg-muted/30"
                      : "border-border"
                  }`}
                >
                  <HoverGridLoader
                    pattern={key as LoaderPattern}
                    color={color}
                    cellSize={cellSize}
                    minOpacity={minOpacity}
                    maxOpacity={maxOpacity}
                    blur={blur}
                    glowSize={glowSize}
                    glowIntensity={glowIntensity}
                    speed={speed}
                    trail={trail}
                  />
                  <span className="text-sm font-medium text-foreground">
                    {name}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Sparse Patterns - Not All Cells Lit */}
        <Card>
          <CardHeader>
            <CardTitle>Sparse Patterns</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Not all cells need to be active. Use the <code className="text-xs bg-muted px-1 py-0.5 rounded">active</code> array to control which cells are visible:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {(["corners-only", "cross", "x-pattern", "l-shape", "ring", "center-only", "dots-vertical", "dots-horizontal"] as LoaderPattern[]).map((key) => (
                <div key={key} className="flex flex-col items-center gap-3 p-4 rounded-lg bg-muted/50">
                  <HoverGridLoader
                    pattern={key}
                    color={color}
                    cellSize={cellSize}
                    minOpacity={minOpacity}
                    maxOpacity={maxOpacity}
                    blur={blur}
                    glowSize={glowSize}
                    glowIntensity={glowIntensity}
                    speed={speed}
                    trail={trail}
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    {loaderPatterns[key].name}
                  </span>
                </div>
              ))}
            </div>
            <div className="rounded-md bg-muted p-4">
              <pre className="text-xs font-mono text-foreground overflow-x-auto">
{`// Only corners are visible
<GridLoader
  pattern={{
    delays: [0, 0, 100, 0, 0, 0, 100, 0, 200],
    duration: 500,
    active: [1, 0, 1, 0, 0, 0, 1, 0, 1],
  }}
/>`}
              </pre>
            </div>
          </CardContent>
        </Card>

        {/* Intensity Patterns */}
        <Card>
          <CardHeader>
            <CardTitle>Intensity Patterns</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Use <code className="text-xs bg-muted px-1 py-0.5 rounded">intensity</code> to vary the strength of each cell proportionally:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {(["fade-center", "fade-corner", "gradient-lr", "gradient-tb", "spotlight", "heartbeat", "radar", "breathing"] as LoaderPattern[]).map((key) => (
                <div key={key} className="flex flex-col items-center gap-3 p-4 rounded-lg bg-muted/50">
                  <HoverGridLoader
                    pattern={key}
                    color={color}
                    cellSize={cellSize}
                    minOpacity={minOpacity}
                    maxOpacity={maxOpacity}
                    blur={blur}
                    glowSize={glowSize}
                    glowIntensity={glowIntensity}
                    speed={speed}
                    trail={trail}
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    {loaderPatterns[key].name}
                  </span>
                </div>
              ))}
            </div>
            <div className="rounded-md bg-muted p-4">
              <pre className="text-xs font-mono text-foreground overflow-x-auto">
{`// Center is brightest, corners are dimmer
<GridLoader
  pattern={{
    delays: [200, 100, 200, 100, 0, 100, 200, 100, 200],
    duration: 700,
    intensity: [0.15, 0.3, 0.15, 0.3, 1, 0.3, 0.15, 0.3, 0.15],
  }}
/>`}
              </pre>
            </div>
          </CardContent>
        </Card>

        {/* Custom Pattern Example */}
        <Card>
          <CardHeader>
            <CardTitle>Custom Patterns</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Combine delays, active, and intensity for complex effects:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8">
              <div className="flex flex-col items-center gap-3 p-6 rounded-lg bg-muted/50">
                <HoverGridLoader
                  pattern={{
                    delays: [0, 100, 200, 100, 200, 300, 200, 300, 400],
                    duration: 800,
                    active: [1, 1, 1, 0, 1, 0, 1, 1, 1],
                    intensity: [1, 0.7, 0.4, 0, 1, 0, 0.4, 0.7, 1],
                  }}
                  color="#10b981"
                  cellSize={12}
                />
                <span className="text-xs font-mono text-muted-foreground">
                  Diagonal fade
                </span>
              </div>
              <div className="flex flex-col items-center gap-3 p-6 rounded-lg bg-muted/50">
                <HoverGridLoader
                  pattern={{
                    delays: [0, 0, 0, 100, 100, 100, 0, 0, 0],
                    duration: 600,
                    active: [1, 0, 1, 1, 1, 1, 1, 0, 1],
                    intensity: [0.5, 0, 0.5, 0.8, 1, 0.8, 0.5, 0, 0.5],
                  }}
                  color="#f43f5e"
                  cellSize={12}
                />
                <span className="text-xs font-mono text-muted-foreground">
                  Diamond pulse
                </span>
              </div>
              <div className="flex flex-col items-center gap-3 p-6 rounded-lg bg-muted/50">
                <HoverGridLoader
                  pattern={{
                    delays: [0, 50, 100, 0, 0, 0, 0, 0, 0],
                    duration: 400,
                    active: [1, 1, 1, 0, 0, 0, 0, 0, 0],
                    intensity: [1, 0.5, 0.25, 0, 0, 0, 0, 0, 0],
                  }}
                  color="#f59e0b"
                  cellSize={12}
                />
                <span className="text-xs font-mono text-muted-foreground">
                  Comet trail
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Creative Patterns */}
        <Card>
          <CardHeader>
            <CardTitle>Creative Patterns</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Organic, sparse, and randomized movements. Not every cell needs to light up.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {(["ring-slosh", "ring-flood", "ring-slow", "ring-fast", "ring-reverse", "ring-breathe", "ring-chase", "ring-thick", "fireflies", "wanderer", "lone-blink", "glitch", "popcorn", "static", "two-step", "scatter", "volley", "orbit", "slash", "backslash", "drops", "embers", "deep-breath", "lava", "seesaw", "pingpong", "triplet", "confetti"] as LoaderPattern[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedPattern(key)}
                  className={`gallery-item flex flex-col items-center gap-3 p-4 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-ring hover:bg-muted/70 ${
                    selectedPattern === key
                      ? "border border-primary bg-muted/30"
                      : "bg-muted/50"
                  }`}
                >
                  <HoverGridLoader
                    pattern={key}
                    color={color}
                    cellSize={cellSize}
                    minOpacity={minOpacity}
                    maxOpacity={maxOpacity}
                    blur={blur}
                    glowSize={glowSize}
                    glowIntensity={glowIntensity}
                    speed={speed}
                    trail={trail}
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    {loaderPatterns[key].name}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Size Variants */}
        <Card>
          <CardHeader>
            <CardTitle>Size Variants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-center gap-12">
              <div className="flex flex-col items-center gap-3">
                <HoverGridLoader cellSize={4} color="#3b82f6" />
                <span className="text-xs text-muted-foreground">Small</span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <HoverGridLoader cellSize={8} color="#10b981" />
                <span className="text-xs text-muted-foreground">Default</span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <HoverGridLoader cellSize={12} color="#f43f5e" />
                <span className="text-xs text-muted-foreground">Medium</span>
              </div>
              <div className="flex flex-col items-center gap-3">
                <HoverGridLoader cellSize={16} color="#f59e0b" />
                <span className="text-xs text-muted-foreground">Large</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
