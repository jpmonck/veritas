"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export function LiveDemoSection() {
  const router = useRouter()

  return (
    <section className="py-24 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-balance">Experience the Research Journey</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            See how Veritas Ex Omnia connects Scripture, history, and theology in one seamless interface
          </p>
        </div>

        <Card className="bg-card shadow-2xl border-border">
          <CardContent className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Research Steps */}
              <div className="lg:col-span-1 space-y-6">
                <Card className="bg-muted/50 border-l-4 border-accent">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-accent mb-2">1. Start with Scripture</h4>
                    <p className="text-sm text-muted-foreground">John 1:14 - "The Word became flesh"</p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/30 border-l-4 border-blue-500 opacity-70">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-blue-400 mb-2">2. Original Languages</h4>
                    <p className="text-sm text-muted-foreground">Greek: λόγος (logos) - Word, Reason, Principle</p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/20 border-l-4 border-green-500 opacity-50">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-green-400 mb-2">3. Historical Context</h4>
                    <p className="text-sm text-muted-foreground">Early Church Fathers on Logos Theology</p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/10 border-l-4 border-purple-500 opacity-30">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-purple-400 mb-2">4. Systematic Theology</h4>
                    <p className="text-sm text-muted-foreground">Doctrine of the Incarnation</p>
                  </CardContent>
                </Card>
              </div>

              {/* Interactive Preview */}
              <div className="lg:col-span-3 bg-muted/30 rounded-lg p-6 border border-border">
                <div className="flex space-x-2 mb-4">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>

                <div className="bg-card rounded p-6 mb-4 border border-border">
                  <h3 className="text-xl font-serif text-accent mb-3">John 1:14 (ESV)</h3>
                  <p className="text-lg leading-relaxed">
                    And the{' '}
                    <span className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-1 rounded cursor-pointer hover:bg-yellow-200 dark:hover:bg-yellow-800 transition-colors">
                      Word
                    </span>{' '}
                    became{' '}
                    <span className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-1 rounded cursor-pointer hover:bg-yellow-200 dark:hover:bg-yellow-800 transition-colors">
                      flesh
                    </span>{' '}
                    and dwelt among us, and we have seen his{' '}
                    <span className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-1 rounded cursor-pointer hover:bg-yellow-200 dark:hover:bg-yellow-800 transition-colors">
                      glory
                    </span>
                    , glory as of the only Son from the Father, full of grace and truth.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-muted/50">
                    <CardContent className="p-4">
                      <h4 className="font-semibold text-blue-400 mb-2">Greek Analysis</h4>
                      <p className="text-sm text-muted-foreground">
                        λόγος (logos) - More than "word"; implies reason, principle, divine expression
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/50">
                    <CardContent className="p-4">
                      <h4 className="font-semibold text-green-400 mb-2">Cross References</h4>
                      <p className="text-sm text-muted-foreground">Genesis 1:1, Colossians 1:15-20, Revelation 19:13</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-8">
          <Button
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 hover:scale-105 hover:shadow-lg"
            onClick={() => router.push('/search?q=John+1:14')}
          >
            Start Your Research Journey
          </Button>
        </div>
      </div>
    </section>
  )
}

