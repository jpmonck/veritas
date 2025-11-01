import { Shield, BookOpen, Users, Layers, Clock, Network, Languages, Book } from "lucide-react"
import { FeatureTooltip } from "@/components/feature-tooltip"

const features = [
  "Original Language Analysis",
  "Historical Theology Integration",
  "Systematic Theology Connections",
  "Cross-Reference Mapping",
  "Scholarly Commentary Access",
  "Multiple Bible Translations",
]

export function TrustFooter() {
  return (
    <footer className="bg-primary text-primary-foreground py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2">
            <h3 className="text-3xl font-serif mb-4 text-primary-foreground">Veritas ex omnia</h3>
            <p className="text-primary-foreground/80 mb-6 max-w-md leading-relaxed">
              Uncovering foundational truth from interconnected sources through rigorous scholarship and faithful practice.
            </p>
            <div className="flex flex-wrap gap-2">
              {features.map((feature) => (
                <FeatureTooltip key={feature} feature={feature}>
                  <span
                    className="bg-primary-foreground/10 px-3 py-1 rounded-full text-sm text-primary-foreground/80 border border-primary-foreground/20 cursor-help hover:bg-primary-foreground/20 transition-colors"
                  >
                    {feature}
                  </span>
                </FeatureTooltip>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary-foreground">Resources</h4>
            <ul className="space-y-2 text-primary-foreground/70">
              <li>
                <a href="/documentation" className="hover:text-primary-foreground transition-colors">
                  Documentation
                </a>
              </li>
              <li>
                <a href="/research-guides" className="hover:text-primary-foreground transition-colors">
                  Research Guides
                </a>
              </li>
              <li>
                <a href="/api-access" className="hover:text-primary-foreground transition-colors">
                  API Access
                </a>
              </li>
              <li>
                <a href="/scholarly-papers" className="hover:text-primary-foreground transition-colors">
                  Scholarly Papers
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary-foreground">Community</h4>
            <ul className="space-y-2 text-primary-foreground/70">
              <li>
                <a href="/for-scholars" className="hover:text-primary-foreground transition-colors">
                  For Scholars
                </a>
              </li>
              <li>
                <a href="/for-pastors" className="hover:text-primary-foreground transition-colors">
                  For Pastors
                </a>
              </li>
              <li>
                <a href="/for-students" className="hover:text-primary-foreground transition-colors">
                  For Students
                </a>
              </li>
              <li>
                <a href="/contributing" className="hover:text-primary-foreground transition-colors">
                  Contributing
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 pt-8">
          <div className="text-center space-y-4">
            <p className="text-lg font-serif italic text-primary-foreground/90">
              "Built for rigorous scholarship and faithful practice."
            </p>
            <p className="text-primary-foreground/70">A tool for the Church, by the Church. © 2025 Veritas ex omnia</p>
            <div className="flex flex-wrap justify-center gap-4 mt-6 text-sm">
              <div className="bg-primary-foreground/10 px-4 py-2 rounded-lg backdrop-blur-sm border border-primary-foreground/20">
                Divinity University
              </div>
              <div className="bg-primary-foreground/10 px-4 py-2 rounded-lg backdrop-blur-sm border border-primary-foreground/20">
                Global Seminary Network
              </div>
              <div className="bg-primary-foreground/10 px-4 py-2 rounded-lg backdrop-blur-sm border border-primary-foreground/20">
                Theological Research Institute
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
