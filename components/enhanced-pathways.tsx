import React from 'react'

export function EnhancedPathways() {
  const pathways = [
    {
      icon: '📜',
      title: 'Exegetical Depth',
      description:
        'Trace a verse through its original language, context, and cross-references.',
      preview: 'Analyze John 1:1 in Greek with lexical parsing',
      gradient: 'from-orange-500 to-amber-500',
    },
    {
      icon: '⏳',
      title: 'Historical Harmony',
      description:
        'See how doctrine developed across centuries—from Fathers to Reformers.',
      preview: 'Track the development of Trinity doctrine',
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      icon: '🕸️',
      title: 'Systematic Connection',
      description:
        'Discover how themes of grace, covenant, and salvation intertwine.',
      preview: 'Map salvation themes from Genesis to Revelation',
      gradient: 'from-green-500 to-emerald-500',
    },
  ]

  return (
    <section id="pathways" className="py-20 bg-muted/30 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none bg-[radial-gradient(ellipse_at_top,theme(colors.accent/40),transparent_45%),radial-gradient(ellipse_at_bottom,theme(colors.accent/40),transparent_45%)]" />
      <div className="container mx-auto px-6 relative z-10">
        
        <h2 className="text-4xl font-serif text-center mb-3 animate-slide-up">Pathways to Truth</h2>
        <p className="text-lg text-muted-foreground text-center mb-12 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
          Multiple scholarly approaches to uncover deep biblical insights
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pathways.map((p, i) => (
            <div
              key={p.title}
              className="group relative bg-card rounded-2xl border border-border/80 p-6 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden animate-scale-in"
              style={{ animationDelay: `${150 + i * 100}ms`, transitionDelay: `${i * 50}ms` }}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${p.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
              <div className="text-5xl mb-4 transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                {p.icon}
              </div>
              <h3 className="text-2xl font-serif mb-2">{p.title}</h3>
              <p className="text-muted-foreground leading-relaxed mb-3">{p.description}</p>
              <div className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                <p className="text-sm text-accent font-medium">Preview: {p.preview}</p>
              </div>
              <div className={`absolute bottom-0 left-0 h-1 w-0 group-hover:w-full bg-gradient-to-r ${p.gradient} transition-all duration-500`} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
