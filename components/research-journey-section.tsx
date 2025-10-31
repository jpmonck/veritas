import { ArrowRight, BookOpen, Users, Scale, Library } from "lucide-react"

export function ResearchJourneySection() {
  return (
    <section className="py-24 px-4 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-balance animate-slide-up">Follow a Thread of Truth</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '100ms' }}>
            See how a single verse connects through history, theology, and doctrine
          </p>
        </div>

        {/* Journey Flow */}
        <div className="relative">
          {/* Connection Line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-accent/20 via-accent/50 to-accent/20 -translate-y-1/2 hidden md:block" />

          <div className="grid md:grid-cols-4 gap-6 relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center space-y-4 group animate-scale-in" style={{ animationDelay: '200ms' }}>
              <div className="w-20 h-20 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center relative z-10 bg-background transition-all duration-300 group-hover:scale-110 group-hover:bg-accent/20 group-hover:border-accent/80">
                <BookOpen className="h-9 w-9 text-accent transition-transform duration-300 group-hover:scale-110" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-medium group-hover:text-accent transition-colors">John 1:14</h3>
                <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors">"The Word became flesh"</p>
              </div>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center -mx-8 animate-fade-in" style={{ animationDelay: '300ms' }}>
              <ArrowRight className="h-6 w-6 text-accent/50" />
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center space-y-4 group animate-scale-in" style={{ animationDelay: '400ms' }}>
              <div className="w-20 h-20 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center relative z-10 bg-background transition-all duration-300 group-hover:scale-110 group-hover:bg-accent/20 group-hover:border-accent/80">
                <Users className="h-9 w-9 text-accent transition-transform duration-300 group-hover:scale-110" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-medium group-hover:text-accent transition-colors">Logos Theology</h3>
                <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors">Early Church Fathers</p>
              </div>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center -mx-8 animate-fade-in" style={{ animationDelay: '500ms' }}>
              <ArrowRight className="h-6 w-6 text-accent/50 group-hover:text-accent transition-colors" />
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center space-y-4 group animate-scale-in" style={{ animationDelay: '600ms' }}>
              <div className="w-20 h-20 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center relative z-10 bg-background transition-all duration-300 group-hover:scale-110 group-hover:bg-accent/20 group-hover:border-accent/80">
                <Scale className="h-9 w-9 text-accent transition-transform duration-300 group-hover:scale-110" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-medium group-hover:text-accent transition-colors">Council of Nicaea</h3>
                <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors">The Nicene Creed</p>
              </div>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center -mx-8 animate-fade-in" style={{ animationDelay: '700ms' }}>
              <ArrowRight className="h-6 w-6 text-accent/50 group-hover:text-accent transition-colors" />
            </div>

            {/* Step 4 */}
            <div className="flex flex-col items-center text-center space-y-4 group animate-scale-in" style={{ animationDelay: '800ms' }}>
              <div className="w-20 h-20 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center relative z-10 bg-background transition-all duration-300 group-hover:scale-110 group-hover:bg-accent/20 group-hover:border-accent/80">
                <Library className="h-9 w-9 text-accent transition-transform duration-300 group-hover:scale-110" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-medium group-hover:text-accent transition-colors">Systematic Theology</h3>
                <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors">The Incarnation</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
