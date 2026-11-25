import Link from 'next/link'
import { SearchControl } from '@/components/search-control'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-accent/5 via-background to-accent/5 flex items-center justify-center px-4">
      <div className="max-w-2xl mx-auto text-center">
        {/* Logo */}
        <div className="flex items-center justify-center space-x-2 mb-8">
          <div className="w-10 h-10 bg-accent rounded-xl"></div>
          <span className="text-3xl font-serif font-bold text-foreground">Veritas</span>
          <span className="text-xl font-serif text-muted-foreground">ex omnia</span>
        </div>

        {/* Main Content */}
        <div className="bg-card rounded-2xl shadow-lg border border-border p-8 mb-8">
          <div className="text-center mb-8">
            <div className="text-6xl font-serif font-bold text-accent mb-4">404</div>
            <h1 className="text-3xl font-serif font-bold text-foreground mb-4">
              Page Not Found
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
              The page you're looking for seems to have wandered off into theological obscurity. 
              Let's get you back to solid ground.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Link href="/">
              <Button className="w-full">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Return Home
              </Button>
            </Link>
            
            <Link href="/search">
              <Button variant="outline" className="w-full">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Search Scripture
              </Button>
            </Link>
          </div>

          {/* Popular Links */}
          <div className="border-t border-border pt-8">
            <h3 className="font-semibold text-foreground mb-4">Popular Resources</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <Link href="/documentation" className="text-accent hover:text-accent/80 transition-colors">
                Documentation →
              </Link>
              <SearchControl category="research">
                <button type="submit" className="text-left text-accent hover:text-accent/80 transition-colors">
                  Research Tools →
                </button>
              </SearchControl>
              <SearchControl category="theologians">
                <button type="submit" className="text-left text-accent hover:text-accent/80 transition-colors">
                  AI Theologians →
                </button>
              </SearchControl>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-card rounded-2xl shadow-lg border border-border p-6">
          <h3 className="font-semibold text-foreground mb-4">Search Veritas</h3>
          <form action="/search" method="GET" className="flex gap-2">
            <input
              type="text"
              name="q"
              placeholder="Search for passages, topics, or theologians..."
              className="flex-1 px-4 py-3 border border-input bg-background rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <Button type="submit">
              Search
            </Button>
          </form>
        </div>

        {/* Help Text */}
        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            Still lost? <Link href="/community" className="text-accent hover:text-accent/80 transition-colors">Visit our community</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

