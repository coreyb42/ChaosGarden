"use client"

import type React from "react"

import { useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"

const PRESET_COLORS = [
  { name: "rainbow", colors: ["#FF0000", "#FF7F00", "#FFFF00", "#00FF00", "#0000FF", "#4B0082", "#9400D3"] },
  { name: "sunset", colors: ["#FF7E5F", "#FEB47B", "#FFD56B", "#FF9966", "#FF5E62"] },
  { name: "neon", colors: ["#00FFFF", "#FF00FF", "#00FF00", "#FFFF00", "#FF0000"] },
  { name: "psychedelic", colors: ["#FF00FF", "#FF00CC", "#CC00FF", "#9900FF", "#6600FF", "#3300FF", "#0000FF"] },
  { name: "cosmic", colors: ["#0B0B3B", "#3B0B39", "#0B3B36", "#3B230B", "#3B0B0B"] },
]

interface ColorPickerProps {
  value: string
  onChange: (value: string) => void
}

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [customColor, setCustomColor] = useState("#FF00FF")

  const handlePresetClick = (preset: string) => {
    onChange(preset)
  }

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomColor(e.target.value)
  }

  const handleCustomColorApply = () => {
    onChange(customColor)
  }

  // Find the current preset or use custom
  const currentPreset = PRESET_COLORS.find((preset) => preset.name === value)

  // Display color for the button
  const displayColors = currentPreset ? currentPreset.colors : [customColor]

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full h-10 p-1 flex justify-start overflow-hidden">
          <div className="flex-1 flex">
            {displayColors.map((color, i) => (
              <div key={i} className="h-full flex-1" style={{ backgroundColor: color }} />
            ))}
          </div>
          <span className="ml-2 text-sm">{currentPreset?.name || "Custom"}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {PRESET_COLORS.map((preset) => (
              <Button
                key={preset.name}
                variant="outline"
                className="h-8 p-1 flex justify-start overflow-hidden"
                onClick={() => handlePresetClick(preset.name)}
              >
                <div className="flex-1 flex">
                  {preset.colors.map((color, i) => (
                    <div key={i} className="h-full flex-1" style={{ backgroundColor: color }} />
                  ))}
                </div>
                <span className="ml-2 text-xs">{preset.name}</span>
              </Button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-sm font-medium">Custom Color</div>
            <div className="flex gap-2">
              <input
                type="color"
                value={customColor}
                onChange={handleCustomColorChange}
                className="w-10 h-10 p-0 border-0"
              />
              <input
                type="text"
                value={customColor}
                onChange={handleCustomColorChange}
                className="flex-1 h-10 px-3 py-2 bg-black/20 border border-gray-700 rounded-md"
              />
            </div>
            <Button variant="secondary" size="sm" className="w-full" onClick={handleCustomColorApply}>
              Apply Custom
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
