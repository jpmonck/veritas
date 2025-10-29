"use client"

import { useState } from "react"
import { Book, History, Library, Languages, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

export function InteractiveResultsPanel() {
  const [selectedWord, setSelectedWord] = useState<string | null>("Word")

  return (
    <section className="py-24 px-4 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-balance">The Research Experience</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            A multi-dimensional view connecting text, context, and tradition
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Panel - Source Explorer */}
          <Card className="lg:col-span-3 bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-serif">Source Explorer</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Book className="h-4 w-4 text-accent" />
                      <span>Scripture</span>
                    </div>
                    <div className="ml-6 space-y-1 text-sm text-muted-foreground">
                      <div className="hover:text-foreground cursor-pointer">Old Testament</div>
                      <div className="hover:text-foreground cursor-pointer">New Testament</div>
                      <div className="hover:text-foreground cursor-pointer">Apocrypha</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <History className="h-4 w-4 text-accent" />
                      <span>Historical Theology</span>
                    </div>
                    <div className="ml-6 space-y-1 text-sm text-muted-foreground">
                      <div className="hover:text-foreground cursor-pointer">Church Fathers</div>
                      <div className="hover:text-foreground cursor-pointer">Medieval Period</div>
                      <div className="hover:text-foreground cursor-pointer">Reformation</div>
                      <div className="hover:text-foreground cursor-pointer">Modern Era</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Library className="h-4 w-4 text-accent" />
                      <span>Systematic Theology</span>
                    </div>
                    <div className="ml-6 space-y-1 text-sm text-muted-foreground">
                      <div className="hover:text-foreground cursor-pointer">Theology Proper</div>
                      <div className="hover:text-foreground cursor-pointer">Christology</div>
                      <div className="hover:text-foreground cursor-pointer">Soteriology</div>
                      <div className="hover:text-foreground cursor-pointer">Ecclesiology</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Languages className="h-4 w-4 text-accent" />
                      <span>Original Languages</span>
                    </div>
                    <div className="ml-6 space-y-1 text-sm text-muted-foreground">
                      <div className="hover:text-foreground cursor-pointer">Hebrew</div>
                      <div className="hover:text-foreground cursor-pointer">Greek</div>
                      <div className="hover:text-foreground cursor-pointer">Aramaic</div>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Center Panel - Primary Text Viewer */}
          <Card className="lg:col-span-5 bg-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-serif">John 1:1-14</CardTitle>
                <Badge variant="secondary" className="font-sans text-xs">
                  ESV
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-4 font-serif text-base leading-relaxed">
                  <p>
                    <sup className="text-xs text-muted-foreground mr-1">1</sup>
                    In the beginning was the{" "}
                    <span
                      className="underline decoration-accent/50 decoration-2 underline-offset-4 cursor-pointer hover:decoration-accent transition-colors"
                      onClick={() => setSelectedWord("Word")}
                    >
                      Word
                    </span>
                    , and the Word was with God, and the Word was God.
                  </p>

                  <p>
                    <sup className="text-xs text-muted-foreground mr-1">2</sup>
                    He was in the beginning with God.
                  </p>

                  <p>
                    <sup className="text-xs text-muted-foreground mr-1">3</sup>
                    All things were made through him, and without him was not any thing made that was made.
                  </p>

                  <p>
                    <sup className="text-xs text-muted-foreground mr-1">4</sup>
                    In him was{" "}
                    <span
                      className="underline decoration-accent/50 decoration-2 underline-offset-4 cursor-pointer hover:decoration-accent transition-colors"
                      onClick={() => setSelectedWord("life")}
                    >
                      life
                    </span>
                    , and the life was the light of men.
                  </p>

                  <p>
                    <sup className="text-xs text-muted-foreground mr-1">5</sup>
                    The light shines in the darkness, and the darkness has not overcome it.
                  </p>

                  <p className="text-muted-foreground italic text-sm">[Verses 6-13 continue...]</p>

                  <p className="pt-4">
                    <sup className="text-xs text-muted-foreground mr-1">14</sup>
                    And the Word became{" "}
                    <span
                      className="underline decoration-accent/50 decoration-2 underline-offset-4 cursor-pointer hover:decoration-accent transition-colors"
                      onClick={() => setSelectedWord("flesh")}
                    >
                      flesh
                    </span>{" "}
                    and dwelt among us, and we have seen his glory, glory as of the only Son from the Father, full of
                    grace and truth.
                  </p>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Right Panel - Connections & Context */}
          <Card className="lg:col-span-4 bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-serif">
                {selectedWord ? `"${selectedWord}"` : "Connections & Context"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                {selectedWord === "Word" && (
                  <div className="space-y-6">
                    {/* Lexical Data */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <Languages className="h-4 w-4 text-accent" />
                        Lexical Data
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Greek:</span>
                          <span className="font-medium">λόγος (logos)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Strong's:</span>
                          <span className="font-medium">G3056</span>
                        </div>
                        <p className="text-muted-foreground leading-relaxed pt-2">
                          <span className="font-medium text-foreground">Definition:</span> Word, speech, divine
                          utterance, reason. In Johannine theology, the pre-existent divine Logos through whom all
                          things were created.
                        </p>
                      </div>
                    </div>

                    {/* Cross-References */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <Book className="h-4 w-4 text-accent" />
                        Cross-References
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2 text-sm group cursor-pointer">
                          <ChevronRight className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-medium group-hover:text-accent transition-colors">Genesis 1:1</span>
                            <p className="text-muted-foreground text-xs mt-1">Creation through divine speech</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-sm group cursor-pointer">
                          <ChevronRight className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-medium group-hover:text-accent transition-colors">Psalm 33:6</span>
                            <p className="text-muted-foreground text-xs mt-1">By the word of the LORD</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-sm group cursor-pointer">
                          <ChevronRight className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-medium group-hover:text-accent transition-colors">Hebrews 1:1-3</span>
                            <p className="text-muted-foreground text-xs mt-1">God has spoken by his Son</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Commentary */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <History className="h-4 w-4 text-accent" />
                        Historical Insight
                      </h4>
                      <div className="bg-muted/50 p-4 rounded-lg border border-border">
                        <p className="text-sm leading-relaxed text-muted-foreground italic">
                          "The Logos is not merely God's utterance, but God's very self-expression, the divine reason
                          incarnate. John bridges Greek philosophy and Hebrew revelation."
                        </p>
                        <p className="text-xs text-muted-foreground mt-3">
                          — Augustine of Hippo, <span className="italic">Tractates on John</span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {!selectedWord && (
                  <div className="flex items-center justify-center h-full text-center text-muted-foreground">
                    <p className="text-sm">Click on a highlighted word in the text to explore its connections</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
