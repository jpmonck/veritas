"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { UserMenu } from "@/components/user-menu"
import { LanguageSwitcher } from "@/components/i18n-provider"
import { usePathname } from "next/navigation"
import { Menu, X, BookOpen, ChevronDown, Compass, Users, PenTool } from "lucide-react"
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
    name: "Study",
    icon: <BookOpen className="h-4 w-4" />,
    items: [
      { name: "Lexicon", href: "/lexicon", description: "Greek, Hebrew, and Aramaic words, sounds, and glosses" },
      { name: "Bible Reader", href: "/word/read", description: "Read any translation with lexical tools" },
      { name: "Original Languages", href: "/search?category=study&tab=exegesis", description: "Greek and Hebrew parsing for a passage" },
      { name: "Cross References", href: "/search?category=study&tab=crossrefs", description: "Connections across the canon" },
      { name: "Context", href: "/search?category=study&tab=historical", description: "The world behind the passage" },
      { name: "Learn Greek", href: "/education/greek-basics", description: "Koine for reading the New Testament" },
      { name: "Learn Hebrew", href: "/education/hebrew-basics", description: "Hebrew for reading the Old Testament" },
    ],
  },
  {
    name: "Explore",
    icon: <Compass className="h-4 w-4" />,
    items: [
      { name: "Ask", href: "/", description: "A biblical question, answered from the text and the lexicon" },
      { name: "Systematic Theology", href: "/search?category=explore&tab=systematic", description: "How a doctrine is taught across Scripture" },
      { name: "Concept Tracer", href: "/search?category=explore&tab=concept", description: "Follow a theme through the canon" },
      { name: "Geography", href: "/search?category=explore&tab=geography", description: "Places, journeys, and events" },
    ],
  },
  {
    name: "Create",
    icon: <PenTool className="h-4 w-4" />,
    items: [
      { name: "Sermon Generator", href: "/search?category=create&tab=sermon", description: "15–60 minute manuscripts and outlines" },
      { name: "Devotional Generator", href: "/search?category=create&tab=devotional", description: "Daily readings and reflections" },
      { name: "Content Repurposer", href: "/search?category=create&tab=content", description: "Turn research into blogs, social, and more" },
      { name: "Blog & Articles", href: "/search?category=create&tab=blog", description: "Long-form writing assistance" },
      { name: "Newsletter Builder", href: "/search?category=create&tab=newsletter", description: "Keep your congregation updated" },
      { name: "Crisis Response", href: "/search?category=create&tab=crisis", description: "Sensitive communication templates" },
      { name: "Academic Tools", href: "/search?category=create&tab=academic", description: "Abstracts, proposals, and footnotes" },
    ],
  },
  {
    name: "Community",
    icon: <Users className="h-4 w-4" />,
    items: [
      { name: "Community Hub", href: "/community", description: "See trending discussions and initiatives" },
      { name: "Study Groups", href: "/community#study-groups", description: "Join active cohorts and reading groups" },
      { name: "Trending Discussions", href: "/community#trending", description: "Hot topics theologians are debating" },
      { name: "Live Events", href: "/community#events", description: "Webinars, Q&A sessions, and workshops" },
    ],
  },
]

export function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const pathname = usePathname()
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({})
  const mobileMenuRef = useRef<HTMLDivElement | null>(null)
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    setMobileMenuOpen(false)
    setOpenDropdown(null)
  }, [pathname])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openDropdown) {
        const target = event.target as Node
        if (mobileMenuRef.current?.contains(target)) return
        const ref = dropdownRefs.current[openDropdown]
        if (ref && !ref.contains(target)) {
          setOpenDropdown(null)
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current)
      }
    }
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
                onMouseEnter={() => {
                  if (hoverTimeoutRef.current) {
                    clearTimeout(hoverTimeoutRef.current)
                  }
                  setOpenDropdown(category.name)
                }}
                onMouseLeave={() => {
                  // Add small delay to allow moving to dropdown
                  hoverTimeoutRef.current = setTimeout(() => {
                    setOpenDropdown(null)
                  }, 150)
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === category.name ? null : category.name)}
                  className={`flex items-center px-4 py-2 text-sm font-medium transition-colors rounded-lg ${
                    openDropdown === category.name || category.items.some((item) => isActive(item.href))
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
                  <div
                    className="absolute left-0 top-full w-96 pt-2"
                    onMouseEnter={() => {
                      if (hoverTimeoutRef.current) {
                        clearTimeout(hoverTimeoutRef.current)
                      }
                    }}
                  >
                    <div className="rounded-lg border border-border/50 bg-background p-4 shadow-xl">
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
        <div ref={mobileMenuRef} className="lg:hidden border-t border-border/40 bg-background/98 backdrop-blur-sm max-h-[calc(100vh-4rem)] overflow-y-auto" style={{ touchAction: 'manipulation' }}>
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navigationStructure.map((category) => (
              <div key={category.name}>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setOpenDropdown(openDropdown === category.name ? null : category.name)
                  }}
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
                        style={{ touchAction: 'manipulation' }}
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
            <div className="mt-2 pt-2 border-t border-border/40 px-3">
              <UserMenu />
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
