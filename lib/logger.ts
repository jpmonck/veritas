class ProductionLogger {
  private isDevelopment = process.env.NODE_ENV === 'development'
  private performanceTimers = new Map<string, number>()

  info(message: string, data?: any) {
    if (this.isDevelopment) {
      console.log(`ℹ️ INFO: ${message}`, data || '')
    }
    // In production, send to your logging service
  }

  warn(message: string, data?: any) {
    if (this.isDevelopment) {
      console.warn(`⚠️ WARN: ${message}`, data || '')
    }
    // Send to monitoring service in production
  }

  error(message: string, error?: any) {
    if (this.isDevelopment) {
      console.error(`❌ ERROR: ${message}`, error || '')
    }
    // Critical - always log errors (even in production)
    this.sendToMonitoring(message, error)
  }

  debug(message: string, data?: any) {
    if (this.isDevelopment) {
      console.debug(`🐛 DEBUG: ${message}`, data || '')
    }
  }

  start(label: string, context?: string): { end: () => number } {
    const key = context ? `${label}:${context}` : label
    const startTime = performance.now()
    this.performanceTimers.set(key, startTime)

    if (this.isDevelopment) {
      this.debug(`⏱️ START: ${key}`)
    }

    return {
      end: () => {
        const endTime = performance.now()
        const duration = endTime - startTime
        this.performanceTimers.delete(key)

        if (this.isDevelopment) {
          this.debug(`⏱️ END: ${key}`, { duration: `${duration.toFixed(2)}ms` })
        }

        // Log slow operations
        if (duration > 1000) {
          this.warn(`Slow operation: ${key}`, { duration: `${duration.toFixed(2)}ms` })
        }

        return duration
      },
    }
  }

  private sendToMonitoring(message: string, error?: any) {
    // Integrate with your monitoring service (Sentry, LogRocket, etc.)
    // Example: Sentry.captureException(error, { extra: { message } });
    
    // For now, we'll store critical errors for later integration
    if (typeof window !== 'undefined') {
      // Store in localStorage for debugging
      try {
        const errors = JSON.parse(localStorage.getItem('error-log') || '[]')
        errors.push({
          message,
          error: error?.message || error,
          timestamp: new Date().toISOString(),
          url: window.location.href,
        })
        // Keep only last 10 errors
        localStorage.setItem('error-log', JSON.stringify(errors.slice(-10)))
      } catch (e) {
        // Ignore localStorage errors
      }
    }
  }
}

export const logger = new ProductionLogger()

