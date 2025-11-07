'use client'

import { ErrorBoundary } from './error-boundary'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'

export function SearchErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      context="Search functionality"
      fallback={
        <Card className="border-yellow-500/50 bg-yellow-50/50 dark:bg-yellow-950/20">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="h-8 w-8 text-yellow-600 dark:text-yellow-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Search Temporarily Unavailable
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              Our search system is experiencing issues. Please try again in a moment.
            </p>
            <Button
              onClick={() => window.location.reload()}
              variant="default"
            >
              Reload Page
            </Button>
          </CardContent>
        </Card>
      }
    >
      {children}
    </ErrorBoundary>
  )
}

export function TheologianErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      context="AI Theologian chat"
      fallback={
        <Card className="border-blue-500/50 bg-blue-50/50 dark:bg-blue-950/20">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="h-8 w-8 text-blue-600 dark:text-blue-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Theologian Chat Unavailable
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              This theologian is currently unavailable. Please try another or check back later.
            </p>
          </CardContent>
        </Card>
      }
    >
      {children}
    </ErrorBoundary>
  )
}

export function ExportErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      context="Export functionality"
      fallback={
        <Card className="border-orange-500/50 bg-orange-50/50 dark:bg-orange-950/20">
          <CardContent className="p-4 text-center">
            <AlertTriangle className="h-6 w-6 text-orange-600 dark:text-orange-500 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              Export temporarily unavailable. Your data is safe - please try again later.
            </p>
          </CardContent>
        </Card>
      }
    >
      {children}
    </ErrorBoundary>
  )
}

export function MapErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      context="3D Semantic Map"
      fallback={
        <Card className="border-purple-500/50 bg-purple-50/50 dark:bg-purple-950/20">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="h-8 w-8 text-purple-600 dark:text-purple-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              3D Map Unavailable
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              The semantic map is experiencing issues. Please try again later or use other research tools.
            </p>
          </CardContent>
        </Card>
      }
    >
      {children}
    </ErrorBoundary>
  )
}

