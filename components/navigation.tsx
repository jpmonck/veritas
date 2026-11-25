"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { UserMenu } from "@/components/user-menu"
import { LanguageSwitcher } from "@/components/i18n-provider"
import { usePathname, useRouter } from "next/navigation"
import { Menu, X, BookOpen, ChevronDown, Compass, Users, PenTool } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CREATE_NAV } from "@/lib/create-tools"
import { useI18n } from "@/components/i18n-provider"

interface NavItem {
  /**
   * The item's stable identifier. It is the React `key` and the segment of the
   * catalogue key (`nav.<key>.name`), and it is never displayed. `name` and
   * `description` are the English sources that the catalogue translates; the
   * href is derived from neither.
   */
  key: string
  /** English display text, used as the `t()` fallback and in the English UI. */
  name: string
  /**
   * The surface the item opens. It never carries a query: `/search` and
   * `/create` each select a view from query state, and an anchor spelling that
   * state out is a crawlable duplicate of the one indexable page. Items whose
   * opening view is not the default put that state in `query` and render as a
   * button instead of an anchor.
   */
  href: string
  /**
   * Query state applied to `href` at activation time. Present only on the
   * items that are controls rather than addresses (the Explore search views
   * and the Create studio tabs); the URL is built on click, so no `?` is ever
   * in the server HTML or in a crawlable `href`.
   */
  query?: { category?: string; tab?: string }
  description?: string
  icon?: string
}

/** The URL an item opens, with its `query` applied. */
function itemHref(item: NavItem): string {
  if (!item.query) return item.href
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(item.query)) {
    if (value) params.set(key, value)
  }
  const query = params.toString()
  return query ? `${item.href}?${query}` : item.href
}

/**
 * The label/description block shared by the desktop and mobile items.
 *
 * It is spans rather than divs because the control form of the item is a
 * `<button>`, whose content model is phrasing content.
 */
function NavItemContent({ name, description }: { name: string; description: string }) {
  return (
    <span className="flex-1 min-w-0">
      <span className="block text-sm font-medium text-foreground group-hover/item:text-accent transition-colors">
        {name}
      </span>
      {description ? (
        <span className="block text-xs text-muted-foreground mt-0.5">{description}</span>
      ) : null}
    </span>
  )
}

interface NavCategory {
  name: string
  /** The catalogue key for the category heading; `name` is the English fallback. */
  key: string
  /**
   * Where the top-level label itself goes.
   *
   * The label is a real `<Link>` so the server HTML carries an anchor to a
   * section root. Before this the header emitted six `<button>` disclosures
   * and one logo anchor, so a crawl from `/` reached its first lexicon entry
   * at depth 5 (measured 2026-11-24) — the shape of a "Discovered — currently
   * not indexed" queue. The disclosure stays a separate sibling button, so
   * there is no interactive element nested inside another and no second tab
   * stop announcing the same label.
   */
  href: string
  icon: React.ReactNode
  items: NavItem[]
  /**
   * Lay the group out in two columns. A single column of eight described rows
   * is taller than a laptop viewport, so the Study group would have to scroll
   * inside the dropdown — and an overlay scrollbar is invisible until you
   * scroll, which made the last rows look like they did not exist.
   */
  twoColumn?: boolean
}

const navigationStructure: NavCategory[] = [
  {
    name: "Study",
    key: "nav.study",
    href: "/lexicon",
    twoColumn: true,
    icon: <BookOpen className="h-4 w-4" />,
    items: [
      { key: "lexicon", name: "Lexicon", href: "/lexicon", description: "Greek, Hebrew, Aramaic, and Latin words, sounds, and glosses" },
      { key: "wordStudy", name: "My word study", href: "/word-study", description: "Your starred words and private study notes" },
      { key: "bibleReader", name: "Bible Reader", href: "/word/read", description: "Read any translation with lexical tools" },
      { key: "translate", name: "Translate", href: "/translate", description: "Source words, lexicon glosses, and a published edition — or a labelled machine rendering" },
      { key: "learnGreek", name: "Learn Greek", href: "/education/greek", description: "Koine for the New Testament" },
      { key: "learnHebrew", name: "Learn Hebrew", href: "/education/hebrew", description: "Hebrew for the Old Testament" },
      { key: "learnAramaic", name: "Learn Aramaic", href: "/education/aramaic", description: "Aramaic for Daniel, Ezra, and a few New Testament words" },
      { key: "learnLatin", name: "Learn Latin", href: "/education/latin", description: "Ecclesiastical Latin for the Vulgate" },
    ],
  },
  {
    name: "Explore",
    key: "nav.explore",
    href: "/explore",
    icon: <Compass className="h-4 w-4" />,
    items: [
      { key: "library", name: "Library", href: "/explore", description: "Public-domain theology, shelf by shelf" },
      { key: "ask", name: "Ask", href: "/", description: "A biblical question, answered from the text and the lexicon" },
      { key: "systematicTheology", name: "Systematic Theology", href: "/search", query: { category: "explore", tab: "systematic" }, description: "How a doctrine is taught across Scripture" },
      { key: "conceptTracer", name: "Concept Tracer", href: "/search", query: { category: "explore", tab: "concept" }, description: "Follow a theme through the canon" },
      { key: "geography", name: "Geography", href: "/search", query: { category: "explore", tab: "geography" }, description: "Places, journeys, and events" },
    ],
  },
  {
    name: "Create",
    key: "nav.create",
    href: "/create",
    icon: <PenTool className="h-4 w-4" />,
    items: CREATE_NAV.map((tool) => ({
      key: tool.id,
      name: tool.name,
      href: "/create",
      query: { tab: tool.id },
      description: tool.description,
    })),
  },
  {
    name: "Community",
    key: "nav.community",
    href: "/community",
    icon: <Users className="h-4 w-4" />,
    items: [
      { key: "communityHub", name: "Community Hub", href: "/community", description: "Forums, study groups, and events" },
      { key: "studyGroups", name: "Study Groups", href: "/community#study-groups", description: "Reading groups you can join" },
      { key: "recentDiscussions", name: "Recent Discussions", href: "/community#trending", description: "What people have posted" },
      { key: "events", name: "Events", href: "/community#events", description: "Gatherings members have listed" },
    ],
  },
]

export function Navigation() {
  const { t } = useI18n()
  const router = useRouter()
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

    // Escape closes whichever menu is open. The dropdown triggers are buttons,
    // so they are reachable by keyboard and must be dismissible without a mouse.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpenDropdown(null)
      setMobileMenuOpen(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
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

  /**
   * Item display text. The catalogue key is built from `item.key`, never from
   * the label or the href, so a translation can never move a link.
   */
  const itemName = (item: NavItem) => t(`nav.${item.key}.name`, item.name)
  const itemDescription = (item: NavItem) =>
    item.description ? t(`nav.${item.key}.description`, item.description) : ""
  /**
   * The disclosure's accessible name. It names the action, not the section a
   * second time: the label beside it is already a link called "Study", and two
   * tab stops that announce the same word leave a screen-reader user guessing
   * which one navigates and which one opens the menu.
   */
  const sectionMenuLabel = (category: NavCategory) =>
    t("nav.sectionMenu", "{section} menu").replace(
      "{section}",
      t(category.key, category.name),
    )

  return (
    <>
      {/*
        The first focusable element on every page. The header is a fixed nav
        with two dozen links, so without this a keyboard reader tabs through all
        of them before reaching the page they asked for. `sr-only` until focused,
        then a real button at the top-left; the target is the layout's `<main>`,
        which carries `id="main-content"` and `tabindex="-1"` so the jump moves
        focus as well as scroll.
      */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-accent"
      >
        {t('nav.skipToContent', 'Skip to content')}
      </a>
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
                className={`relative flex items-center rounded-lg transition-colors ${
                  openDropdown === category.name || category.items.some((item) => isActive(item.href))
                    ? "bg-accent/10 text-accent"
                    : "text-foreground/70"
                }`}
                ref={(el) => {
                  dropdownRefs.current[category.name] = el
                }}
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
                {/*
                  The label is the link; the chevron beside it is the
                  disclosure. Rendering the link inside the button would nest
                  one interactive element in another (invalid HTML, and the
                  inner link is unreachable by keyboard), so they are siblings.
                */}
                <Link
                  href={category.href}
                  aria-current={isActive(category.href) ? "page" : undefined}
                  onClick={() => setOpenDropdown(null)}
                  className="flex items-center rounded-l-lg py-2 pl-4 pr-1 text-sm font-medium hover:bg-accent/5 hover:text-accent"
                >
                  <span className="mr-2">{category.icon}</span>
                  {t(category.key, category.name)}
                </Link>
                <button
                  type="button"
                  aria-expanded={openDropdown === category.name}
                  aria-haspopup="true"
                  aria-controls={`nav-panel-${category.key}`}
                  aria-label={sectionMenuLabel(category)}
                  onClick={() => setOpenDropdown(openDropdown === category.name ? null : category.name)}
                  className="rounded-r-lg py-2 pl-1 pr-3 hover:bg-accent/5 hover:text-accent"
                >
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 transition-transform ${
                      openDropdown === category.name ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Mega Dropdown */}
                {openDropdown === category.name && (
                  <div
                    id={`nav-panel-${category.key}`}
                    className={`absolute left-0 top-full pt-2 ${category.twoColumn ? "w-[44rem]" : "w-96"}`}
                    onMouseEnter={() => {
                      if (hoverTimeoutRef.current) {
                        clearTimeout(hoverTimeoutRef.current)
                      }
                    }}
                  >
                    <div className="rounded-lg border border-border/50 bg-background p-4 shadow-xl">
                      <div className="flex items-center mb-4 pb-3 border-b border-border/50">
                        <span className="mr-2 text-accent">{category.icon}</span>
                        <h3 className="text-sm font-semibold text-foreground">
                          {t("nav.tools", "{category} Tools").replace(
                            "{category}",
                            t(category.key, category.name),
                          )}
                        </h3>
                      </div>
                      {/*
                       * The cap is a viewport guard, not a design height: it
                       * only engages when the window is too short to hold the
                       * group. It used to be a flat 400px, which clipped the
                       * last rows of the Study group behind a scrollbar that an
                       * overlay-scrollbar platform hides until you scroll — so
                       * Learn Hebrew, Learn Aramaic and Learn Latin looked
                       * absent rather than below the fold.
                       */}
                      <div
                        className={`grid gap-1 max-h-[calc(100vh-10rem)] overflow-y-auto ${
                          category.twoColumn ? "grid-cols-2" : "grid-cols-1"
                        }`}
                      >
                        {category.items.map((item) =>
                          item.query ? (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => router.push(itemHref(item))}
                              className="flex w-full items-start p-3 rounded-md text-left hover:bg-accent/5 transition-colors group/item"
                            >
                              <NavItemContent
                                name={itemName(item)}
                                description={itemDescription(item)}
                              />
                            </button>
                          ) : (
                            <Link
                              key={item.key}
                              href={item.href}
                              className="flex items-start p-3 rounded-md hover:bg-accent/5 transition-colors group/item"
                            >
                              <NavItemContent
                                name={itemName(item)}
                                description={itemDescription(item)}
                              />
                            </Link>
                          ),
                        )}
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
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={
                mobileMenuOpen
                  ? t("nav.closeMenu", "Close menu")
                  : t("nav.openMenu", "Open menu")
              }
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
        <div
          id="mobile-nav-menu"
          ref={mobileMenuRef}
          className="lg:hidden border-t border-border/40 bg-background/98 backdrop-blur-sm max-h-[calc(100vh-4rem)] overflow-y-auto"
          style={{ touchAction: 'manipulation' }}
        >
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navigationStructure.map((category) => (
              <div key={category.name}>
                <div
                  className={`flex items-stretch rounded-md transition-colors ${
                    openDropdown === category.name
                      ? "bg-accent/10 text-accent"
                      : "text-foreground/70"
                  }`}
                >
                  <Link
                    href={category.href}
                    onClick={() => {
                      setMobileMenuOpen(false)
                      setOpenDropdown(null)
                    }}
                    className="flex flex-1 items-center rounded-l-md px-3 py-2 text-base font-medium hover:bg-muted hover:text-foreground"
                  >
                    <span className="mr-2">{category.icon}</span>
                    {t(category.key, category.name)}
                  </Link>
                  <button
                    type="button"
                    aria-expanded={openDropdown === category.name}
                    aria-haspopup="true"
                    aria-controls={`mobile-nav-panel-${category.key}`}
                    aria-label={sectionMenuLabel(category)}
                    onClick={(e) => {
                      e.stopPropagation()
                      setOpenDropdown(openDropdown === category.name ? null : category.name)
                    }}
                    className="rounded-r-md px-3 py-2 hover:bg-muted hover:text-foreground"
                  >
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 transition-transform ${
                        openDropdown === category.name ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>
                {openDropdown === category.name && (
                  <div
                    id={`mobile-nav-panel-${category.key}`}
                    className="ml-4 mt-1 space-y-1 border-l-2 border-accent/20 pl-4"
                  >
                    {category.items.map((item) =>
                      item.query ? (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            router.push(itemHref(item))
                            setMobileMenuOpen(false)
                          }}
                          style={{ touchAction: 'manipulation' }}
                          className="block w-full rounded-md px-3 py-2 text-left text-sm text-foreground/70 hover:bg-accent/5 hover:text-accent transition-colors"
                        >
                          <span className="block font-medium">{itemName(item)}</span>
                          {item.description && (
                            <span className="block text-xs text-muted-foreground mt-0.5">
                              {itemDescription(item)}
                            </span>
                          )}
                        </button>
                      ) : (
                        <Link
                          key={item.key}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          style={{ touchAction: 'manipulation' }}
                          className="block px-3 py-2 rounded-md text-sm text-foreground/70 hover:bg-accent/5 hover:text-accent transition-colors"
                        >
                          <span className="block font-medium">{itemName(item)}</span>
                          {item.description && (
                            <span className="block text-xs text-muted-foreground mt-0.5">
                              {itemDescription(item)}
                            </span>
                          )}
                        </Link>
                      ),
                    )}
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
    </>
  )
}
