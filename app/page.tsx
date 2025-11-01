import { HeroSection } from "@/components/hero-section"
import { PathwaysSection } from "@/components/pathways-section"
import { ResearchJourneySection } from "@/components/research-journey-section"
import { LiveDemoSection } from "@/components/live-demo-section"
import { EnhancedPathways } from "@/components/enhanced-pathways"
import { TestimonialsSection } from "@/components/testimonials-section"
import { InteractiveResultsPanel } from "@/components/interactive-results-panel"
export default function Home() {
  return (
    <>
      <HeroSection />
      <PathwaysSection />
      <ResearchJourneySection />
      <LiveDemoSection />
      <EnhancedPathways />
      <TestimonialsSection />
      <InteractiveResultsPanel />
    </>
  )
}
