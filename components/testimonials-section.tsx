import { Card, CardContent } from "@/components/ui/card"

const testimonials = [
  {
    name: "Dr. Michael Chen",
    role: "Theology Professor",
    affiliation: "Divinity University",
    content: "This platform bridges the gap between academic scholarship and faithful practice like nothing I've seen before.",
    avatar: "👨‍🏫",
  },
  {
    name: "Sarah Johnson",
    role: "Pastor",
    affiliation: "Grace Community Church",
    content: "Finally, a tool that helps me prepare sermons with both scholarly depth and spiritual insight.",
    avatar: "👩‍💼",
  },
  {
    name: "David Rodriguez",
    role: "PhD Candidate",
    affiliation: "Global Seminary",
    content: "The original language analysis has transformed my exegetical research process.",
    avatar: "👨‍🎓",
  },
]

export function TestimonialsSection() {
  return (
    <section className="py-24 px-4 bg-muted/20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-balance">Trusted by Scholars & Pastors</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Join a growing community of theologians discovering deeper biblical insights
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className="bg-card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-border"
              style={{ animationDelay: `${index * 200}ms` }}
            >
              <CardContent className="p-8 space-y-6">
                <div className="text-4xl">{testimonial.avatar}</div>
                <p className="text-muted-foreground italic leading-relaxed">"{testimonial.content}"</p>
                <div className="border-t border-border pt-4">
                  <h4 className="font-semibold text-foreground">{testimonial.name}</h4>
                  <p className="text-sm text-muted-foreground">{testimonial.role}, {testimonial.affiliation}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

