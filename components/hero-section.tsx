"use client"

import { useState, FormEvent, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { SearchAutocomplete } from "@/components/search-autocomplete"
import { searchHistory } from "@/lib/utils/search-history"

export function HeroSection() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [book, setBook] = useState<string>('Genesis')
  const [chapter, setChapter] = useState<string>('1')
  const [verse, setVerse] = useState<string>('1')
  const [showAutocomplete, setShowAutocomplete] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setShowAutocomplete(false)
    try {
      // Save to history
      searchHistory.add(query)
      // Navigate to search page with query
      router.push(`/search?q=${encodeURIComponent(query)}`)
    } catch (error) {
      console.error('Search navigation error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (selectedQuery: string) => {
    setQuery(selectedQuery)
    setShowAutocomplete(false)
  }

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center px-4 py-20 texture-paper overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-accent rounded-full blur-xl animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-24 h-24 bg-primary rounded-full blur-lg animate-bounce" style={{ animationDuration: '3s' }} />
        <div className="absolute top-1/2 right-1/3 w-16 h-16 bg-accent/50 rounded-full blur-md animate-pulse" style={{ animationDelay: '1s', animationDuration: '2s' }} />
      </div>

      {/* Subtle light effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8">
        {/* Latin Motto */}
        <h1 className="font-serif text-6xl md:text-7xl lg:text-8xl font-light tracking-tight text-balance text-accent animate-fade-in">
          Veritas ex omnia
        </h1>

        {/* English Translation */}
        <p className="font-serif text-xl md:text-2xl text-muted-foreground font-light italic animate-fade-in" style={{ animationDelay: '100ms' }}>
          The Truth from All Things
        </p>

        {/* Tagline */}
        <p className="text-lg md:text-xl text-foreground/80 max-w-2xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '200ms' }}>
          Uncovering Foundational Truth from Interconnected Sources
        </p>

               {/* Search Bar */}
               <div className="pt-8 max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: '300ms' }}>
                 <form onSubmit={handleSearch}>
                   <div className="relative group" ref={searchRef}>
                     <div className="absolute inset-0 bg-accent/20 rounded-lg blur-xl group-hover:bg-accent/30 transition-all duration-300" />
                     <div className="relative flex items-center gap-2 bg-card border-2 border-border rounded-lg p-2 shadow-lg glow-gold transition-all duration-300 group-hover:scale-[1.02]">
                       <Search className="ml-3 h-5 w-5 text-muted-foreground transition-colors group-hover:text-accent" aria-hidden="true" />
                       <Input
                         type="text"
                         aria-label="Search across Scripture, creeds, commentaries, and history"
                         placeholder="Search across Scripture, creeds, commentaries, and history..."
                         className="flex-1 border-0 bg-transparent text-base focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/60"
                         value={query}
                         onChange={(e) => {
                           setQuery(e.target.value)
                           setShowAutocomplete(true)
                         }}
                         onFocus={() => setShowAutocomplete(true)}
                         disabled={loading}
                       />
                       <Button
                         type="submit"
                         size="lg"
                         className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg"
                         disabled={loading}
                       >
                         {loading ? 'Searching...' : 'Search'}
                       </Button>
                     </div>
                     <SearchAutocomplete
                       query={query}
                       onSelect={handleSelect}
                       show={showAutocomplete && query.length >= 0}
                       onClose={() => setShowAutocomplete(false)}
                     />
                   </div>
                 </form>
               </div>

        {/* Scroll indicator moved to EnhancedPathways */}

        {/* Quick Passage Picker */}
        <div className="max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: '400ms' }}>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-5 gap-2 text-left">
            <div className="sm:col-span-2">
              <label htmlFor="hero-passage-book" className="block text-xs text-muted-foreground mb-1.5 font-medium">Book</label>
              <div className="relative">
                <select
                  id="hero-passage-book"
                  className="w-full h-10 rounded-md border border-input bg-card px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none cursor-pointer transition-colors hover:bg-accent/5"
                  value={book}
                  onChange={(e) => setBook(e.target.value)}
                  disabled={loading}
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.5rem center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '1.5em 1.5em',
                    paddingRight: '2.5rem'
                  }}
                >
                  <optgroup label="Old Testament">
                    {['Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth','1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah','Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon','Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi'].map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </optgroup>
                  <optgroup label="New Testament">
                    {['Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians','Philippians','Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon','Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation'].map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="hero-passage-chapter" className="block text-xs text-muted-foreground mb-1.5 font-medium">Chapter</label>
              <Input
                id="hero-passage-chapter"
                type="number"
                min={1}
                className="w-full"
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                disabled={loading}
              />
            </div>
            <div>
              <label htmlFor="hero-passage-verse" className="block text-xs text-muted-foreground mb-1.5 font-medium">Verse</label>
              <Input
                id="hero-passage-verse"
                type="number"
                min={1}
                className="w-full"
                value={verse}
                onChange={(e) => setVerse(e.target.value)}
                disabled={loading}
              />
            </div>
            <div className="flex items-end">
              <Button
                className="w-full"
                disabled={loading}
                onClick={() => {
                  const ref = `${book} ${chapter}:${verse}`.trim()
                  if (!chapter || !verse) return
                  router.push(`/search?q=${encodeURIComponent(ref)}`)
                }}
              >
                Go
              </Button>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground text-center">Tip: You can also type a passage like "John 3:16" in the search box.</p>

          {/* Scroll indicator placed under tip */}
          <div
            className="mt-4 flex justify-center animate-bounce cursor-pointer group"
            onClick={() => {
              const el = document.getElementById('pathways')
              if (el) el.scrollIntoView({ behavior: 'smooth' })
              else window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
            }}
          >
            <div className="flex flex-col items-center gap-1">
              <span className="text-xs text-muted-foreground group-hover:text-accent transition-colors">Scroll to explore</span>
              <svg className="w-5 h-5 text-accent/70 group-hover:text-accent transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
