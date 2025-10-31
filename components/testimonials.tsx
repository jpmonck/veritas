import React from 'react'

export function Testimonials() {
  const testimonials = [
    {
      name: 'Dr. Michael Chen',
      role: 'Theology Professor',
      affiliation: 'Divinity University',
      content:
        'This platform bridges the gap between academic scholarship and faithful practice like nothing I\'ve seen before.',
      avatar: '👨‍🏫',
    },
    {
      name: 'Sarah Johnson',
      role: 'Pastor',
      affiliation: 'Grace Community Church',
      content:
        'Finally, a tool that helps me prepare sermons with both scholarly depth and spiritual insight.',
      avatar: '👩‍💼',
    },
    {
      name: 'David Rodriguez',
      role: 'PhD Candidate',
      affiliation: 'Global Seminary',
      content:
        'The original language analysis has transformed my exegetical research process.',
      avatar: '👨‍🎓',
    },
  ]

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <h2 className="text-4xl font-serif text-center mb-3 animate-slide-up">Trusted by Scholars & Pastors</h2>
        <p className="text-lg text-muted-foreground text-center mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
          Join a growing community discovering deeper biblical insights
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div
              key={t.name}
              className="bg-card rounded-2xl border border-border/80 p-6 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 animate-scale-in"
              style={{ animationDelay: `${150 + i * 100}ms` }}
            >
              <div className="text-4xl mb-4">{t.avatar}</div>
              <p className="text-foreground/80 italic mb-6 leading-relaxed">“{t.content}”</p>
              <div className="border-t border-border pt-4">
                <h4 className="font-semibold">{t.name}</h4>
                <p className="text-sm text-muted-foreground">
                  {t.role}, {t.affiliation}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
