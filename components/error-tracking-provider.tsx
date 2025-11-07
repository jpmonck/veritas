'use client'

import { useEffect } from 'react'
import { errorTracker } from '@/lib/error-tracking'

export function ErrorTrackingProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Initialize error tracking on client-side only
    errorTracker.init()
  }, [])

  return <>{children}</>
}

