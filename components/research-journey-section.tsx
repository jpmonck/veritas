import { ArrowRight, BookOpen, Users, Scale, Library } from "lucide-react"

export function ResearchJourneySection() {
  return (
    <section className="py-24 px-4 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-balance">Follow a Thread of Truth</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            See how a single verse connects through history, theology, and doctrine
          </p>
        </div>

        {/* Journey Flow */}
        <div className="relative">
          {/* Connection Line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-accent/20 via-accent/50 to-accent/20 -translate-y-1/2 hidden md:block" />

          <div className="grid md:grid-cols-4 gap-6 relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center relative z-10 bg-background">
                <BookOpen className="h-9 w-9 text-accent" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-medium">John 1:14</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">"The Word became flesh"</p>
              </div>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center -mx-8">
              <ArrowRight className="h-6 w-6 text-accent/50" />
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center relative z-10 bg-background">
                <Users className="h-9 w-9 text-accent" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-medium">Logos Theology</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">Early Church Fathers</p>
              </div>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center -mx-8">
              <ArrowRight className="h-6 w-6 text-accent/50" />
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center relative z-10 bg-background">
                <Scale className="h-9 w-9 text-accent" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-medium">Council of Nicaea</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">The Nicene Creed</p>
              </div>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center -mx-8">
              <ArrowRight className="h-6 w-6 text-accent/50" />
            </div>

            {/* Step 4 */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center relative z-10 bg-background">
                <Library className="h-9 w-9 text-accent" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-medium">Systematic Theology</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">The Incarnation</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
