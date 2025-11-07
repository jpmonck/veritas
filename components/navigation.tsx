"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { UserMenu } from "@/components/user-menu"
import { useI18n, LanguageSwitcher } from "@/components/i18n-provider"
import { usePathname } from "next/navigation"
import { Menu, X, Search, BookOpen, ChevronDown, Sparkles, GraduationCap, Users, Wrench, BookText } from "lucide-react"
import { Button } from "@/components/ui/button"

interface NavItem {
  name: string
  href: string
  description?: string
  icon?: string
}

interface NavCategory {
  name: string
  icon: React.ReactNode
  items: NavItem[]
}

const navigationStructure: NavCategory[] = [
  {
    name: "Research",
    icon: <Search className="h-4 w-4" />,
    items: [
      { name: "Quick Search", href: "/search?category=research&tab=results", description: "Main search interface" },
          { name: "Semantic Search", href: "/search/semantic", description: "Semantic search across original languages" },
          { name: "Universal Search", href: "/search/cosmic", description: "Search all sacred texts, apocrypha, church fathers" },
      { name: "Exegesis Lab", href: "/search?category=research&tab=exegesis", description: "Deep original language analysis" },
      { name: "Historical Timeline", href: "/search?category=research&tab=historical", description: "Doctrine development through history" },
      { name: "Systematic Explorer", href: "/search?category=research&tab=systematic", description: "Theological theme connections" },
      { name: "Cross-Reference Graph", href: "/search?category=research&tab=crossrefs", description: "Visual verse relationships" },
      { name: "Concept Tracer", href: "/search?category=research&tab=concept", description: "Trace concepts across Scripture" },
      { name: "Lexical Analysis", href: "/search?category=research&tab=results", description: "Word-by-word breakdown" },
      { name: "Greek Lexicon", href: "/words", description: "Search 5,625+ Greek words with advanced filters" },
    ],
  },
  {
    name: "Content",
    icon: <Sparkles className="h-4 w-4" />,
    items: [
      { name: "Sermon Generator", href: "/search?category=content&tab=sermon", description: "Generate 15-60 min sermons" },
      { name: "Blog Post Generator", href: "/search?category=content&tab=blog", description: "Theological blog articles" },
      { name: "Podcast Script", href: "/search?category=content&tab=podcast", description: "Audio content scripts" },
      { name: "Email Generator", href: "/search?category=content&tab=email", description: "Email content creation" },
      { name: "Social Media", href: "/search?category=content&tab=social", description: "Social platform content" },
      { name: "Devotional Generator", href: "/search?category=content&tab=devotional", description: "Daily devotionals" },
      { name: "Weekly Content Bundle", href: "/search?category=content&tab=weekly", description: "Complete weekly content" },
      { name: "Crisis Response", href: "/search?category=content&tab=crisis", description: "Crisis communication" },
      { name: "Email Series", href: "/search?category=content&tab=email-series", description: "Multi-email campaigns" },
      { name: "Content Calendar", href: "/search?category=content&tab=calendar", description: "Strategic planning" },
      { name: "Newsletter Builder", href: "/search?category=content&tab=newsletter", description: "Monthly newsletters" },
      { name: "Sermon to Content", href: "/search?category=content&tab=content", description: "Convert sermons to content" },
    ],
  },
  {
    name: "Study",
    icon: <GraduationCap className="h-4 w-4" />,
    items: [
      { name: "Daily Devotional", href: "/search?category=study&tab=devotional", description: "Personal spiritual growth" },
      { name: "Deep Exegesis", href: "/search?category=study&tab=exegesis", description: "Original language analysis" },
      { name: "Historical Context", href: "/search?category=study&tab=historical", description: "Historical understanding" },
      { name: "Systematic Theology", href: "/search?category=study&tab=systematic", description: "Doctrinal connections" },
      { name: "Concept Tracer", href: "/search?category=study&tab=concept", description: "Track themes across Bible" },
      { name: "Interactive Results", href: "/search?category=study&tab=results", description: "Click words for analysis" },
    ],
  },
  {
    name: "Word",
    icon: <BookText className="h-4 w-4" />,
    items: [
      { name: "Bible Reader", href: "/word/read", description: "Read the Bible with any translation" },
      { name: "Translation Selector", href: "/word", description: "Choose your Bible translation" },
      { name: "AI Source Translation", href: "/word/read?translation=AIV", description: "AI-powered from original texts" },
      { name: "Translation Comparison", href: "/word", description: "Compare translations side-by-side" },
      { name: "Translation Philosophy", href: "/documentation", description: "Learn about translation types" },
    ],
  },
  {
    name: "Tools",
    icon: <Wrench className="h-4 w-4" />,
    items: [
      { name: "Academic Tools", href: "/search?category=tools&tab=academic", description: "Abstracts, proposals, papers" },
      { name: "Content Calendar", href: "/search?category=tools&tab=calendar", description: "Strategic planning" },
      { name: "Cross-Reference Graph", href: "/search?category=tools&tab=crossrefs", description: "Visual relationships" },
      { name: "Verse Parser", href: "/", description: "Detect verses in text" },
      { name: "Chat with Theologians (AI)", href: "/search?category=theologians&tab=theologians", description: "Conversations with Augustine, Calvin, Luther, Aquinas, and more" },
    ],
  },
]

export function Navigation() {
  const { t } = useI18n()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const pathname = usePathname()
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({})

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openDropdown) {
        const ref = dropdownRefs.current[openDropdown]
        if (ref && !ref.contains(event.target as Node)) {
          setOpenDropdown(null)
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [openDropdown])

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/"
    }
    return pathname?.includes(href.split("?")[0])
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2 group">
              <BookOpen className="h-6 w-6 text-accent group-hover:text-accent/80 transition-colors" />
              <span className="font-serif text-xl font-semibold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Veritas ex omnia
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:items-center lg:space-x-1">
            {navigationStructure.map((category) => (
              <div
                key={category.name}
                className="relative"
                ref={(el) => (dropdownRefs.current[category.name] = el)}
                onMouseEnter={() => setOpenDropdown(category.name)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  className={`flex items-center px-4 py-2 text-sm font-medium transition-colors rounded-lg ${
                    openDropdown === category.name || isActive(category.items[0]?.href || "")
                      ? "text-accent bg-accent/10"
                      : "text-foreground/70 hover:text-accent hover:bg-accent/5"
                  }`}
                >
                  <span className="mr-2">{category.icon}</span>
                  {category.name}
                  <ChevronDown
                    className={`ml-1 h-4 w-4 transition-transform ${
                      openDropdown === category.name ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Mega Dropdown */}
                {openDropdown === category.name && (
                  <div className="absolute left-0 mt-2 w-96 bg-background rounded-lg shadow-xl border border-border/50 backdrop-blur-sm animate-in fade-in-0 zoom-in-95 duration-200">
                    <div className="p-4">
                      <div className="flex items-center mb-4 pb-3 border-b border-border/50">
                        <span className="mr-2 text-accent">{category.icon}</span>
                        <h3 className="text-sm font-semibold text-foreground">{category.name} Tools</h3>
                      </div>
                      <div className="space-y-1 max-h-[400px] overflow-y-auto">
                        {category.items.map((item) => (
                          <Link
                            key={item.name}
                            href={item.href}
                            className="flex items-start p-3 rounded-md hover:bg-accent/5 transition-colors group/item"
                            onClick={() => setOpenDropdown(null)}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-foreground group-hover/item:text-accent transition-colors">
                                {item.name}
                              </div>
                              {item.description && (
                                <div className="text-xs text-muted-foreground mt-0.5">
                                  {item.description}
                                </div>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* CTA / Actions */}
          <div className="hidden lg:flex lg:items-center lg:space-x-3">
            <Link href="/search">
              <Button variant="ghost" size="sm" className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                <span>{t('nav.search', 'Search')}</span>
              </Button>
            </Link>
            <LanguageSwitcher className="border rounded px-2 py-1 text-sm" />
            <UserMenu />
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border/40 bg-background/98 backdrop-blur-sm max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navigationStructure.map((category) => (
              <div key={category.name}>
                <button
                  onClick={() =>
                    setOpenDropdown(openDropdown === category.name ? null : category.name)
                  }
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    openDropdown === category.name
                      ? "bg-accent/10 text-accent"
                      : "text-foreground/70 hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center">
                    <span className="mr-2">{category.icon}</span>
                    {category.name}
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      openDropdown === category.name ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openDropdown === category.name && (
                  <div className="ml-4 mt-1 space-y-1 border-l-2 border-accent/20 pl-4">
                    {category.items.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => {
                          setMobileMenuOpen(false)
                          setOpenDropdown(null)
                        }}
                        className="block px-3 py-2 rounded-md text-sm text-foreground/70 hover:bg-accent/5 hover:text-accent transition-colors"
                      >
                        <div className="font-medium">{item.name}</div>
                        {item.description && (
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {item.description}
                          </div>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <Link
              href="/search"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-foreground/70 hover:bg-muted hover:text-foreground mt-2 pt-2 border-t border-border/40"
            >
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                <span>Search</span>
              </div>
            </Link>
            <div className="mt-2 pt-2 border-t border-border/40 px-3">
              <UserMenu />
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
