"use client"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

interface WaveformSelectorProps {
  value: string
  onChange: (value: string) => void
}

export default function WaveformSelector({ value, onChange }: WaveformSelectorProps) {
  const waveforms = [
    { id: "circular", label: "Circular", icon: "⭕" },
    { id: "linear", label: "Linear", icon: "〰️" },
    { id: "spiral", label: "Spiral", icon: "🌀" },
    { id: "bars", label: "Bars", icon: "📊" },
  ]

  return (
    <RadioGroup value={value} onValueChange={onChange} className="grid grid-cols-2 gap-2">
      {waveforms.map((waveform) => (
        <div key={waveform.id}>
          <RadioGroupItem value={waveform.id} id={`waveform-${waveform.id}`} className="peer sr-only" />
          <Label
            htmlFor={`waveform-${waveform.id}`}
            className="flex flex-col items-center justify-center rounded-md border-2 border-gray-700 bg-black/20 p-2 hover:bg-black/30 peer-data-[state=checked]:border-white peer-data-[state=checked]:bg-black/40"
          >
            <span className="text-2xl">{waveform.icon}</span>
            <span className="mt-1 text-xs">{waveform.label}</span>
          </Label>
        </div>
      ))}
    </RadioGroup>
  )
}
