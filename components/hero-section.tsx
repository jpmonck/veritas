"use client"

import { useState, FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function HeroSection() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    try {
      // Navigate to search page with query
      router.push(`/search?q=${encodeURIComponent(query)}`)
    } catch (error) {
      console.error('Search navigation error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center px-4 py-20 texture-paper">
      {/* Subtle light effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
        {/* Latin Motto */}
        <h1 className="font-serif text-6xl md:text-7xl lg:text-8xl font-light tracking-tight text-balance">
          Veritas Ex Omnia
        </h1>

        {/* English Translation */}
        <p className="font-serif text-xl md:text-2xl text-muted-foreground font-light italic">
          The Truth from All Things
        </p>

        {/* Tagline */}
        <p className="text-lg md:text-xl text-foreground/80 max-w-2xl mx-auto leading-relaxed">
          Uncovering Foundational Truth from Interconnected Sources
        </p>

        {/* Search Bar */}
        <div className="pt-8 max-w-3xl mx-auto">
          <form onSubmit={handleSearch}>
            <div className="relative group">
              <div className="absolute inset-0 bg-accent/20 rounded-lg blur-xl group-hover:bg-accent/30 transition-all duration-300" />
              <div className="relative flex items-center gap-2 bg-card border-2 border-border rounded-lg p-2 shadow-lg glow-gold">
                <Search className="ml-3 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search across Scripture, creeds, commentaries, and history..."
                  className="flex-1 border-0 bg-transparent text-base focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/60"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={loading}
                />
                <Button 
                  type="submit"
                  size="lg" 
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
                  disabled={loading}
                >
                  {loading ? 'Searching...' : 'Search'}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
