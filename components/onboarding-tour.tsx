'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { logger } from '@/lib/logger'

interface TourStep {
  target: string
  title: string
  content: string
  position?: 'top' | 'bottom' | 'left' | 'right'
}

interface OnboardingTourProps {
  tourId: string
  steps: TourStep[]
  onComplete?: () => void
}

export function OnboardingTour({ tourId, steps, onComplete }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isActive, setIsActive] = useState(false)
  const [completedTours, setCompletedTours] = useState<Set<string>>(new Set())
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Check if user has completed this tour
    if (typeof window === 'undefined') return

    const completed = localStorage.getItem('completed-tours')
    // Check the set parsed here, not the `completedTours` state: on the first
    // run that state is still the initial empty Set, so testing it would
    // auto-start a tour the visitor has already completed.
    let completedFromStorage = new Set<string>()
    if (completed) {
      try {
        completedFromStorage = new Set(JSON.parse(completed))
        setCompletedTours(completedFromStorage)
      } catch (e) {
        // Invalid JSON, ignore
      }
    }

    // Auto-start tour if not completed (with delay)
    if (!completedFromStorage.has(tourId)) {
      const timer = setTimeout(() => {
        setIsActive(true)
        updateTargetPosition()
      }, 1000)

      return () => clearTimeout(timer)
    }
  }, [tourId])

  useEffect(() => {
    if (isActive) {
      updateTargetPosition()
      window.addEventListener('resize', updateTargetPosition)
      window.addEventListener('scroll', updateTargetPosition, true)

      return () => {
        window.removeEventListener('resize', updateTargetPosition)
        window.removeEventListener('scroll', updateTargetPosition, true)
      }
    }
  }, [isActive, currentStep])

  const updateTargetPosition = () => {
    const currentStepData = steps[currentStep]
    if (!currentStepData) return

    try {
      // Try to find the target element
      // Handle multiple selectors (comma-separated)
      const selectors = currentStepData.target.split(',').map(s => s.trim())
      let targetElement: Element | null = null

      for (const selector of selectors) {
        try {
          targetElement = document.querySelector(selector)
          if (targetElement) break
        } catch (e) {
          // Invalid selector, try next one
          continue
        }
      }

      if (targetElement) {
        const rect = targetElement.getBoundingClientRect()
        setTargetRect(rect)
      } else {
        // Element not found, skip to next step after a short delay
        setTimeout(() => {
          if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1)
          } else {
            completeTour()
          }
        }, 500)
      }
    } catch (error) {
      // Invalid selector, skip this step
      logger.warn('Invalid selector in onboarding tour', { selector: currentStepData.target, error })
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1)
      } else {
        completeTour()
      }
    }
  }

  const completeTour = () => {
    if (typeof window === 'undefined') return

    const newCompleted = new Set(completedTours)
    newCompleted.add(tourId)
    setCompletedTours(newCompleted)
    
    try {
      localStorage.setItem('completed-tours', JSON.stringify([...newCompleted]))
    } catch (e) {
      // Ignore localStorage errors
    }

    setIsActive(false)
    setTargetRect(null)
    onComplete?.()
  }

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
      setTimeout(updateTargetPosition, 100) // Small delay for UI update
    } else {
      completeTour()
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
      setTimeout(updateTargetPosition, 100)
    }
  }

  const currentStepData = steps[currentStep]

  if (!isActive || !currentStepData || !targetRect) return null

  const position = currentStepData.position || 'bottom'
  
  // Calculate tooltip position
  const tooltipStyles: React.CSSProperties = {}
  if (position === 'top') {
    tooltipStyles.bottom = `${window.innerHeight - targetRect.top + 8}px`
    tooltipStyles.left = `${targetRect.left + targetRect.width / 2}px`
    tooltipStyles.transform = 'translateX(-50%)'
  } else if (position === 'bottom') {
    tooltipStyles.top = `${targetRect.bottom + 8}px`
    tooltipStyles.left = `${targetRect.left + targetRect.width / 2}px`
    tooltipStyles.transform = 'translateX(-50%)'
  } else if (position === 'left') {
    tooltipStyles.right = `${window.innerWidth - targetRect.left + 8}px`
    tooltipStyles.top = `${targetRect.top + targetRect.height / 2}px`
    tooltipStyles.transform = 'translateY(-50%)'
  } else {
    tooltipStyles.left = `${targetRect.right + 8}px`
    tooltipStyles.top = `${targetRect.top + targetRect.height / 2}px`
    tooltipStyles.transform = 'translateY(-50%)'
  }

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/70 pointer-events-auto" />

      {/* Highlighted Element Border */}
      <div
        className="absolute border-2 border-accent rounded-lg shadow-2xl shadow-accent/50 pointer-events-auto animate-pulse"
        style={{
          top: targetRect.top - 4,
          left: targetRect.left - 4,
          width: targetRect.width + 8,
          height: targetRect.height + 8,
        }}
      />

      {/* Tooltip */}
      <Card
        className="absolute pointer-events-auto min-w-64 max-w-sm"
        style={tooltipStyles}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-foreground text-base">{currentStepData.title}</h3>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 -mt-1 -mr-1"
              onClick={completeTour}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mb-4">{currentStepData.content}</p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {currentStep + 1} of {steps.length}
            </span>
            <div className="flex gap-2">
              {currentStep > 0 && (
                <Button variant="outline" size="sm" onClick={prevStep}>
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
              )}
              <Button size="sm" onClick={nextStep}>
                {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
                {currentStep < steps.length - 1 && <ChevronRight className="h-4 w-4 ml-1" />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Skip Tour Button */}
      <div className="absolute top-4 right-4 pointer-events-auto">
        <Button
          variant="outline"
          size="sm"
          onClick={completeTour}
          className="bg-background/90 backdrop-blur-sm"
        >
          Skip Tour
        </Button>
      </div>
    </div>
  )
}

