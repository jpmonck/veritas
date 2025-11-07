interface PerformanceMetric {
  name: string
  duration: number
  timestamp: number
  context?: string
  metadata?: Record<string, any>
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = []
  private isEnabled = process.env.NODE_ENV === 'development'
  private maxMetrics = 100

  start(name: string, context?: string, metadata?: Record<string, any>) {
    if (!this.isEnabled) return null

    const startTime = performance.now()

    return {
      end: () => {
        const duration = performance.now() - startTime
        this.record({ name, duration, timestamp: Date.now(), context, metadata })

        // Log slow operations in development
        if (duration > 1000) {
          console.warn(`Slow operation: ${name} took ${duration.toFixed(2)}ms`, { context, metadata })
        }

        return duration
      },
    }
  }

  private record(metric: PerformanceMetric) {
    this.metrics.push(metric)

    // Keep only last N metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics)
    }
  }

  getMetrics() {
    return [...this.metrics]
  }

  getSlowOperations(threshold = 500) {
    return this.metrics.filter((m) => m.duration > threshold)
  }

  getAverageTime(name: string) {
    const relevant = this.metrics.filter((m) => m.name === name)
    if (relevant.length === 0) return 0
    const sum = relevant.reduce((acc, m) => acc + m.duration, 0)
    return sum / relevant.length
  }

  clear() {
    this.metrics = []
  }

  enable() {
    this.isEnabled = true
  }

  disable() {
    this.isEnabled = false
  }

  // Export metrics for debugging (only in development)
  exportMetrics() {
    if (!this.isEnabled) return null
    return {
      metrics: this.getMetrics(),
      slow: this.getSlowOperations(),
      summary: this.getSummary(),
    }
  }

  private getSummary() {
    const names = Array.from(new Set(this.metrics.map((m) => m.name)))
    return names.map((name) => ({
      name,
      count: this.metrics.filter((m) => m.name === name).length,
      avgTime: this.getAverageTime(name),
      totalTime: this.metrics
        .filter((m) => m.name === name)
        .reduce((acc, m) => acc + m.duration, 0),
    }))
  }
}

export const performanceMonitor = new PerformanceMonitor()

// Hook for React components
export function usePerformance() {
  const startMeasurement = (name: string, context?: string, metadata?: Record<string, any>) => {
    return performanceMonitor.start(name, context, metadata)
  }

  return { startMeasurement }
}

// Global performance helper (can be used outside React)
export function measurePerformance<T>(
  name: string,
  fn: () => T | Promise<T>,
  context?: string
): Promise<T> {
  const measurement = performanceMonitor.start(name, context)

  const result = fn()

  if (result instanceof Promise) {
    return result.finally(() => measurement?.end())
  }

  measurement?.end()
  return Promise.resolve(result)
}

