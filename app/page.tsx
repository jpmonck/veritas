import { HeroSection } from "@/components/hero-section"
import { PathwaysSection } from "@/components/pathways-section"
import { ResearchJourneySection } from "@/components/research-journey-section"
import { EnhancedPathways } from "@/components/enhanced-pathways"
import { Testimonials } from "@/components/testimonials"
import { InteractiveResultsPanel } from "@/components/interactive-results-panel"
import { TrustFooter } from "@/components/trust-footer"

export default function Home() {
  return (
    <main className="min-h-screen">
      <HeroSection />
      <PathwaysSection />
      <ResearchJourneySection />
      <EnhancedPathways />
      <Testimonials />
      <InteractiveResultsPanel />
      <TrustFooter />
    </main>
  )
}
