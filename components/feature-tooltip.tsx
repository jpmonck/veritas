"use client"

import { useState } from "react"

interface FeatureTooltipProps {
  feature: string
  children: React.ReactNode
}

const featureDescriptions: Record<string, string> = {
  "Original Language Analysis": "Deep exegesis using Greek, Hebrew, and Aramaic texts with morphological parsing, lexical definitions, and grammatical analysis powered by multiple scholarly sources.",
  "Historical Theology Integration": "Trace doctrinal development from Early Church Fathers through Reformation to modern theologians with contextual commentary and historical timeline visualization.",
  "Systematic Theology Connections": "Map theological themes across Scripture with interconnected doctrine studies, thematic tracing, and systematic framework analysis.",
  "Cross-Reference Mapping": "Interactive visual networks showing Scripture connections, intertextual relationships, and thematic links across the biblical canon.",
  "Scholarly Commentary Access": "Curated insights from trusted theologians across centuries with AI-powered analysis of Augustine, Calvin, Luther, Aquinas, and modern scholars.",
  "Multiple Bible Translations": "Read the editions this app actually serves: ESV, KJV, WEB, the Latin Clementine Vulgate, and NLT/NIV through API.Bible — plus a machine-generated AIV that is labelled as such. NASB and CSB have no text source; selecting either reads WEB and says so. NRSVue is listed as unavailable because this deployment has no licence for it.",
}

export function FeatureTooltip({ feature, children }: FeatureTooltipProps) {
  const [isHovered, setIsHovered] = useState(false)
  const description = featureDescriptions[feature]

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
            <h4 className="font-semibold text-accent mb-2 text-sm">{feature}</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-popover border-r border-b border-border rotate-45"></div>
          </div>
        </div>
      )}
    </div>
  )
}

