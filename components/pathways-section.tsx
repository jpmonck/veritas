import { Layers, Clock, Network } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const pathways = [
  {
    icon: Layers,
    title: "Exegetical Depth",
    description: "Trace a verse through its original language, context, and direct cross-references.",
    preview: "Analyze John 1:1 in Greek with lexical parsing",
    color: "from-orange-500 to-amber-500",
  },
  {
    icon: Clock,
    title: "Historical Harmony",
    description:
      "See how doctrine has been understood across centuries, from the early Church Fathers to the Reformers.",
    preview: "Track the development of Trinity doctrine",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Network,
    title: "Systematic Connection",
    description: "Discover how themes of grace, covenant, and salvation intertwine across the biblical canon.",
    preview: "Map salvation themes from Genesis to Revelation",
    color: "from-green-500 to-emerald-500",
  },
]

export function PathwaysSection() {
  return (
    <section className="py-24 px-4 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-balance">Pathways to Truth</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            A methodology rooted in rigorous scholarship and faithful practice
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {pathways.map((pathway, index) => {
            const Icon = pathway.icon
            return (
              <Card
                key={index}
                className="group relative hover:shadow-2xl hover:border-accent/50 transition-all duration-500 hover:-translate-y-2 bg-card overflow-hidden cursor-pointer"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Hover gradient overlay */}
                <div className={`absolute inset-0 bg-gradient-to-br ${pathway.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                
                {/* Animated border on hover */}
                <div className={`absolute bottom-0 left-0 w-0 group-hover:w-full h-1 bg-gradient-to-r ${pathway.color} transition-all duration-500`} />
                
                <CardContent className="p-8 space-y-4 relative z-10">
                  <div className="w-14 h-14 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <Icon className="h-7 w-7 text-accent" />
                  </div>
                  <h3 className="font-serif text-2xl font-medium group-hover:text-foreground transition-colors">{pathway.title}</h3>
                  <p className="text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors">{pathway.description}</p>
                  
                  {/* Preview text that appears on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 pt-2">
                    <p className="text-sm text-accent font-semibold">Preview: {pathway.preview}</p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
