"use client"

import { useState } from "react"

interface FeatureTooltipProps {
  /** The visible chip text, already in the reader's language. */
  label: string
  /**
   * The explanation behind the chip, already in the reader's language. The
   * caller owns the copy — it reads it from the catalogue — so this component
   * renders no English of its own. Without a description there is nothing to
   * reveal and the child renders bare.
   */
  description?: string
  children: React.ReactNode
}

export function FeatureTooltip({ label, description, children }: FeatureTooltipProps) {
  const [isHovered, setIsHovered] = useState(false)

  if (!description) {
    return <>{children}</>
  }

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      {isHovered && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 z-50 w-80">
          <div className="bg-popover border border-border rounded-lg shadow-xl p-4 animate-in fade-in-0 zoom-in-95">
            <h4 className="font-semibold text-accent mb-2 text-sm">{label}</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-popover border-r border-b border-border rotate-45"></div>
          </div>
        </div>
      )}
    </div>
  )
}
