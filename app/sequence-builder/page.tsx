"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import {
  GridLoader,
  HoverGridLoader,
  SequenceGridLoader,
  loaderPatterns,
  type LoaderPattern,
  type SequenceStep,
} from "@/components/ui/grid-loader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Moon, Sun, Plus, Trash2, GripVertical, Copy, Check, Link, Upload, ArrowLeft, ChevronDown } from "lucide-react"
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible"
import NextLink from "next/link"

function serializeSequence(
  steps: SequenceStep[],
  transitionDuration: number,
  speed: number
): string {
  return JSON.stringify(
    {
      steps: steps.map((s) => ({
        pattern: typeof s.pattern === "string" ? s.pattern : "wave-lr",
        color: s.color,
        cycles: s.cycles ?? 3,
      })),
      transitionDuration,
      speed,
    },
    null,
    2
  )
}

function serializeToURL(
  steps: SequenceStep[],
  transitionDuration: number,
  speed: number
): string {
  const json = serializeSequence(steps, transitionDuration, speed)
  const encoded = btoa(json)
  const url = new URL(window.location.href.split("?")[0])
  url.searchParams.set("seq", encoded)
  return url.toString()
}

function deserializeSequence(
  json: string
): { steps: SequenceStep[]; transitionDuration: number; speed: number } | null {
  try {
    const parsed = JSON.parse(json)
    if (!Array.isArray(parsed.steps) || parsed.steps.length === 0) return null
    const validPatterns = Object.keys(loaderPatterns)
    const steps: SequenceStep[] = parsed.steps.map(
      (s: { pattern?: string; color?: string; cycles?: number }) => ({
        pattern: validPatterns.includes(s.pattern ?? "")
          ? (s.pattern as LoaderPattern)
          : "wave-lr",
        color: typeof s.color === "string" ? s.color : "#3b82f6",
        cycles:
          typeof s.cycles === "number" && s.cycles >= 1 && s.cycles <= 20
            ? s.cycles
            : 3,
      })
    )
    const transitionDuration =
      typeof parsed.transitionDuration === "number"
        ? Math.max(100, Math.min(1500, parsed.transitionDuration))
        : 400
    const speed =
      typeof parsed.speed === "number"
        ? Math.max(0.2, Math.min(3, parsed.speed))
        : 1
    return { steps, transitionDuration, speed }
  } catch {
    return null
  }
}

const colorPresets = [
  { name: "Blue", value: "#3b82f6" },
  { name: "Emerald", value: "#10b981" },
  { name: "Rose", value: "#f43f5e" },
  { name: "Amber", value: "#f59e0b" },
  { name: "Violet", value: "#8b5cf6" },
  { name: "Cyan", value: "#06b6d4" },
]

export default function SequenceBuilderPage() {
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

  // Sequence builder state
  const [sequenceSteps, setSequenceSteps] = useState<SequenceStep[]>([
    { pattern: "wave-lr", color: "#3b82f6", cycles: 3 },
    { pattern: "spiral", color: "#10b981", cycles: 3 },
    { pattern: "pulse", color: "#f43f5e", cycles: 3 },
  ])
  const [transitionDuration, setTransitionDuration] = useState(400)

  // Copy/import state
  const [copiedJson, setCopiedJson] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [importText, setImportText] = useState("")
  const [importError, setImportError] = useState("")

  // Drag state
  const dragIndex = useRef<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const handleCopyJson = useCallback(async () => {
    const json = serializeSequence(sequenceSteps, transitionDuration, speed)
    await navigator.clipboard.writeText(json)
    setCopiedJson(true)
    setTimeout(() => setCopiedJson(false), 2000)
  }, [sequenceSteps, transitionDuration, speed])

  const handleCopyLink = useCallback(async () => {
    const url = serializeToURL(sequenceSteps, transitionDuration, speed)
    await navigator.clipboard.writeText(url)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2000)
  }, [sequenceSteps, transitionDuration, speed])

  const handleImport = useCallback(() => {
    const result = deserializeSequence(importText)
    if (!result) {
      setImportError("Invalid JSON. Check format and try again.")
      return
    }
    setSequenceSteps(result.steps)
    setTransitionDuration(result.transitionDuration)
    setSpeed(result.speed)
    setImportText("")
    setImportError("")
    setShowImport(false)
  }, [importText])

  useEffect(() => {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    setIsDark(prefersDark)
    if (prefersDark) {
      document.documentElement.classList.add("dark")
    }

    // Load sequence from URL params
    const params = new URLSearchParams(window.location.search)
    const seq = params.get("seq")
    if (seq) {
      try {
        const json = atob(seq)
        const result = deserializeSequence(json)
        if (result) {
          setSequenceSteps(result.steps)
          setTransitionDuration(result.transitionDuration)
          setSpeed(result.speed)
        }
      } catch {
        // invalid base64, ignore
      }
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
          <div className="flex items-center gap-4">
            <NextLink href="/">
              <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
                <span className="sr-only">Back to gallery</span>
              </Button>
            </NextLink>
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight text-foreground text-balance">
                Sequence Builder
              </h1>
              <p className="text-muted-foreground">
                Chain patterns and colors together into animated sequences.
              </p>
            </div>
          </div>
          <Button variant="outline" size="icon" onClick={toggleDarkMode}>
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span className="sr-only">Toggle dark mode</span>
          </Button>
        </div>

        {/* Sequence Builder */}
        <Card>
          <CardHeader>
            <CardTitle>Sequence Builder</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Chain patterns and colors together. The loader will cycle through each step, transitioning smoothly between them.
            </p>

            {/* Live Preview */}
            <div className="flex items-center justify-center py-16 rounded-lg bg-muted/50">
              {sequenceSteps.length > 0 ? (
                <SequenceGridLoader
                  sequence={sequenceSteps}
                  transitionDuration={transitionDuration}
                  cellSize={cellSize}
                  minOpacity={minOpacity}
                  maxOpacity={maxOpacity}
                  blur={blur}
                  glowSize={glowSize}
                  glowIntensity={glowIntensity}
                  speed={speed}
                  trail={trail}
                />
              ) : (
                <span className="text-sm text-muted-foreground">Add steps to preview</span>
              )}
            </div>

            {/* Playground Controls */}
            <Collapsible className="border-t pt-4">
              <CollapsibleTrigger className="flex w-full items-center justify-between">
                <Label className="text-base font-semibold pointer-events-none">Preview Controls</Label>
                <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform [[data-state=open]>&]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-4">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Color</Label>
                    <div className="flex flex-wrap gap-2">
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
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Glow Controls */}
            <Collapsible className="border-t pt-4">
              <CollapsibleTrigger className="flex w-full items-center justify-between">
                <Label className="text-base font-semibold pointer-events-none">Glow Effects</Label>
                <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform [[data-state=open]>&]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-4">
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
              </CollapsibleContent>
            </Collapsible>

            {/* Steps List */}
            <div className="space-y-3">
              {sequenceSteps.map((step, i) => (
                <div
                  key={i}
                  draggable
                  onDragStart={() => {
                    dragIndex.current = i
                    document.body.style.userSelect = "none"
                  }}
                  onDragOver={(e) => { e.preventDefault(); setDragOverIndex(i) }}
                  onDragEnd={() => {
                    document.body.style.userSelect = ""
                    if (dragIndex.current !== null && dragOverIndex !== null && dragIndex.current !== dragOverIndex) {
                      const updated = [...sequenceSteps]
                      const [moved] = updated.splice(dragIndex.current, 1)
                      updated.splice(dragOverIndex, 0, moved)
                      setSequenceSteps(updated)
                    }
                    dragIndex.current = null
                    setDragOverIndex(null)
                  }}
                  className={`flex items-center gap-3 p-3 rounded-lg border bg-card transition-colors touch-manipulation ${
                    dragOverIndex === i ? "border-primary bg-muted/50" : ""
                  }`}
                >
                  <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 cursor-grab active:cursor-grabbing" />

                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="text-xs font-mono text-muted-foreground w-5 shrink-0">
                      {i + 1}.
                    </span>

                    {/* Pattern select */}
                    <Select
                      value={typeof step.pattern === "string" ? step.pattern : "wave-lr"}
                      onValueChange={(v) => {
                        const updated = [...sequenceSteps]
                        updated[i] = { ...updated[i], pattern: v as LoaderPattern }
                        setSequenceSteps(updated)
                      }}
                    >
                      <SelectTrigger className="h-8 text-xs flex-1 min-w-[140px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(loaderPatterns).map(([key, { name }]) => (
                          <SelectItem key={key} value={key} className="py-2">
                            <div className="flex items-center justify-between w-full gap-3">
                              <span className="text-sm">{name}</span>
                              <HoverGridLoader
                                pattern={key as LoaderPattern}
                                cellSize={5}
                                color={step.color}
                              />
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Color picker */}
                    <div className="flex items-center gap-1 shrink-0">
                      {colorPresets.map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          onClick={() => {
                            const updated = [...sequenceSteps]
                            updated[i] = { ...updated[i], color: preset.value }
                            setSequenceSteps(updated)
                          }}
                          className={`w-5 h-5 rounded border transition-colors transition-transform ${
                            step.color === preset.value
                              ? "border-foreground scale-110"
                              : "border-transparent"
                          }`}
                          style={{ backgroundColor: preset.value }}
                          aria-label={`Set step ${i + 1} to ${preset.name}`}
                        />
                      ))}
                      <input
                        type="color"
                        value={step.color}
                        onChange={(e) => {
                          const updated = [...sequenceSteps]
                          updated[i] = { ...updated[i], color: e.target.value }
                          setSequenceSteps(updated)
                        }}
                        className="w-5 h-5 rounded border border-border cursor-pointer"
                        aria-label={`Pick custom color for step ${i + 1}`}
                      />
                      <input
                        type="text"
                        value={step.color}
                        onChange={(e) => {
                          const val = e.target.value
                          if (/^#[0-9A-Fa-f]{0,6}$/.test(val) || val === "") {
                            const updated = [...sequenceSteps]
                            updated[i] = { ...updated[i], color: val || "#" }
                            setSequenceSteps(updated)
                          }
                        }}
                        onBlur={(e) => {
                          if (!/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                            const updated = [...sequenceSteps]
                            updated[i] = { ...updated[i], color: "#3b82f6" }
                            setSequenceSteps(updated)
                          }
                        }}
                        className="w-16 h-5 text-xs font-mono tabular-nums text-center rounded border bg-background px-1"
                        aria-label={`Hex color for step ${i + 1}`}
                        placeholder={"#hex\u2026"}
                        autoComplete="off"
                      />
                    </div>

                    {/* Cycles */}
                    <div className="flex items-center gap-1 shrink-0">
                      <Label className="text-xs text-muted-foreground whitespace-nowrap">
                        Cycles:
                      </Label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={step.cycles ?? 3}
                        onChange={(e) => {
                          const updated = [...sequenceSteps]
                          updated[i] = {
                            ...updated[i],
                            cycles: Math.max(1, parseInt(e.target.value) || 1),
                          }
                          setSequenceSteps(updated)
                        }}
                        className="w-12 h-8 text-xs tabular-nums text-center rounded border bg-background"
                        aria-label={`Cycles for step ${i + 1}`}
                        autoComplete="off"
                      />
                    </div>
                  </div>

                  {/* Remove button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onClick={() => {
                      setSequenceSteps(sequenceSteps.filter((_, j) => j !== i))
                    }}
                    aria-label={`Remove step ${i + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Add Step + Transition Controls */}
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSequenceSteps([
                    ...sequenceSteps,
                    {
                      pattern: "wave-lr",
                      color: colorPresets[sequenceSteps.length % colorPresets.length].value,
                      cycles: 3,
                    },
                  ])
                }}
              >
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Add Step
              </Button>

              <div className="flex items-center gap-2 flex-1 max-w-xs">
                <Label className="text-xs tabular-nums whitespace-nowrap shrink-0">
                  Transition: {transitionDuration}ms
                </Label>
                <Slider
                  value={[transitionDuration]}
                  onValueChange={([v]) => setTransitionDuration(v)}
                  min={100}
                  max={1500}
                  step={50}
                />
              </div>
            </div>

            {/* Share / Import */}
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleCopyJson}>
                {copiedJson ? (
                  <Check className="h-3.5 w-3.5 mr-1.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5 mr-1.5" />
                )}
                {copiedJson ? "Copied!" : "Copy JSON"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopyLink}>
                {copiedLink ? (
                  <Check className="h-3.5 w-3.5 mr-1.5" />
                ) : (
                  <Link className="h-3.5 w-3.5 mr-1.5" />
                )}
                {copiedLink ? "Copied!" : "Copy Link"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowImport(!showImport)
                  setImportError("")
                }}
              >
                <Upload className="h-3.5 w-3.5 mr-1.5" />
                Import JSON
              </Button>
            </div>

            {showImport && (
              <div className="space-y-2 rounded-lg border p-3">
                <textarea
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value)
                    setImportError("")
                  }}
                  placeholder={"Paste sequence JSON here\u2026"}
                  className="w-full h-28 text-xs font-mono rounded-md border bg-background p-2 resize-none"
                  aria-label="Sequence JSON to import"
                />
                {importError && (
                  <p className="text-xs text-destructive">{importError}</p>
                )}
                <Button size="sm" onClick={handleImport}>
                  Load
                </Button>
              </div>
            )}

            {/* Code preview */}
            <div className="rounded-md bg-muted p-4">
              <p className="text-xs font-mono text-muted-foreground mb-2">
                Sequence config:
              </p>
              <pre className="text-xs font-mono text-foreground overflow-x-auto">
{`<SequenceGridLoader
  sequence={${JSON.stringify(
    sequenceSteps.map((s) => ({
      pattern: typeof s.pattern === "string" ? s.pattern : "custom",
      color: s.color,
      cycles: s.cycles ?? 3,
    })),
    null,
    4
  )}}
  transitionDuration={${transitionDuration}}
  speed={${speed}}
  trail={${trail}}
/>`}
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
