import { logger } from './logger'

interface ErrorContext {
  context?: string
  url?: string
  userId?: string
  userAgent?: string
  [key: string]: any
}

class ErrorTracker {
  private isInitialized = false
  private userContext: { id: string; email?: string } | null = null

  init() {
    if (this.isInitialized) return

    // Initialize browser tracking if in browser
    if (typeof window !== 'undefined') {
      this.initializeBrowserTracking()
    }

    this.isInitialized = true
    logger.info('Error tracking initialized')
  }

  private initializeBrowserTracking() {
    // Track unhandled errors
    window.addEventListener('error', (event) => {
      this.captureException(
        event.error || new Error(event.message),
        {
          context: 'unhandled-error',
          url: window.location.href,
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        }
      )
    })

    // Track unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      const error =
        event.reason instanceof Error
          ? event.reason
          : new Error(String(event.reason))
      this.captureException(error, {
        context: 'unhandled-rejection',
        url: window.location.href,
      })
    })

    // Track client-side navigation errors
    const originalPushState = history.pushState
    const originalReplaceState = history.replaceState

    history.pushState = (...args) => {
      const result = originalPushState.apply(history, args)
      this.trackNavigation('pushState', window.location.href)
      return result
    }

    history.replaceState = (...args) => {
      const result = originalReplaceState.apply(history, args)
      this.trackNavigation('replaceState', window.location.href)
      return result
    }
  }

  captureException(error: Error, context?: ErrorContext) {
    const errorData = {
      message: error.message,
      stack: error.stack,
      name: error.name,
      context: {
        ...context,
        userId: this.userContext?.id,
        userEmail: this.userContext?.email,
        timestamp: new Date().toISOString(),
        userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
      },
    }

    logger.error('Error captured', errorData)

    // Send to your error tracking service
    // Example: Sentry.captureException(error, { extra: context });
    
    // Store critical errors for debugging
    if (typeof window !== 'undefined') {
      try {
        const errors = JSON.parse(localStorage.getItem('tracked-errors') || '[]')
        errors.push(errorData)
        // Keep only last 20 errors
        localStorage.setItem('tracked-errors', JSON.stringify(errors.slice(-20)))
      } catch (e) {
        // Ignore localStorage errors
      }
    }
  }

  trackNavigation(action: string, url?: string) {
    logger.info('Client navigation', {
      action,
      url: url || (typeof window !== 'undefined' ? window.location.href : undefined),
    })
  }

  setUser(user: { id: string; email?: string }) {
    this.userContext = user
    logger.info('User context set', { userId: user.id })
  }

  clearUser() {
    this.userContext = null
    logger.info('User context cleared')
  }
}

export const errorTracker = new ErrorTracker()

