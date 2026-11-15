"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSearchParams } from "next/navigation"
import { ChevronRight, Home } from "lucide-react"
import { useI18n } from "@/components/i18n-provider"

interface BreadcrumbItem {
  label: string
  href?: string
}

export function Breadcrumbs() {
  const { t } = useI18n()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab')

  // Build breadcrumb items based on path
  const items: BreadcrumbItem[] = []

  // Always start with Home
  items.push({ label: t("nav.home", "Home"), href: "/" })

  if (pathname === "/search") {
    items.push({ label: "Research", href: "/search" })

    // Add tab-specific breadcrumb if tab is specified
    if (tab) {
      const tabLabels: { [key: string]: string } = {
        results: "Interactive Results",
        content: "Sermon to Content",
        weekly: "Weekly Content Bundle",
        crisis: "Crisis Response",
        "email-series": "Email Series",
        calendar: "Content Calendar",
        newsletter: "Newsletter Builder",
        academic: "Academic Tools",
        blog: "Blog Generator",
        podcast: "Podcast Generator",
        email: "Email Generator",
        social: "Social Media Generator",
        sermon: "Sermon Generator",
        devotional: "Devotional Generator",
        concept: "Concept Tracer",
        exegesis: "Deep Exegesis",
        historical: "Historical Timeline",
        systematic: "Systematic Analysis",
        crossrefs: "Cross-References",
        theologians: "Theologians",
      }

      const tabLabel = tabLabels[tab] || tab
      items.push({ label: tabLabel })
    } else {
      const query = searchParams.get('q')
      if (query) {
        items.push({ label: `"${query}"` })
      }
    }
  }

  // Don't show breadcrumbs on home page
  if (pathname === "/" && items.length === 1) {
    return null
  }

  return (
    <nav
      aria-label={t("nav.breadcrumb", "Breadcrumb")}
      className="bg-background/50 backdrop-blur-sm border-b border-border/40 py-3"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-2 text-sm">
          {items.map((item, index) => (
            <div key={index} className="flex items-center space-x-2">
              {index > 0 && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
              {item.href && index < items.length - 1 ? (
                <Link
                  href={item.href}
                  className="text-muted-foreground hover:text-accent transition-colors"
                >
                  {index === 0 ? (
                    <span className="flex items-center gap-1">
                      <Home className="h-3 w-3" />
                      {item.label}
                    </span>
                  ) : (
                    item.label
                  )}
                </Link>
              ) : (
                <span className={index === items.length - 1 ? "text-accent font-medium" : "text-muted-foreground"}>
                  {item.label}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </nav>
  )
}

