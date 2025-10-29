import { Layers, Clock, Network } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const pathways = [
  {
    icon: Layers,
    title: "Exegetical Depth",
    description: "Trace a verse through its original language, context, and direct cross-references.",
  },
  {
    icon: Clock,
    title: "Historical Harmony",
    description:
      "See how doctrine has been understood across centuries, from the early Church Fathers to the Reformers.",
  },
  {
    icon: Network,
    title: "Systematic Connection",
    description: "Discover how themes of grace, covenant, and salvation intertwine across the biblical canon.",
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
                className="group hover:shadow-xl hover:border-accent/50 transition-all duration-300 hover:-translate-y-1 bg-card"
              >
                <CardContent className="p-8 space-y-4">
                  <div className="w-14 h-14 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                    <Icon className="h-7 w-7 text-accent" />
                  </div>
                  <h3 className="font-serif text-2xl font-medium">{pathway.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{pathway.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
