export interface TourConfig {
  id: string
  steps: Array<{
    target: string
    title: string
    content: string
    position?: 'top' | 'bottom' | 'left' | 'right'
  }>
}

export const searchOnboardingTour: TourConfig = {
  id: 'search-tour',
  steps: [
    {
      target: '[data-tour-target="search-input"]',
      title: 'Search Scripture',
      content:
        "Search for any Bible passage, topic, or theological concept. Try 'John 3:16' or 'grace in Paul's letters'.",
      position: 'bottom',
    },
    {
      target: '[data-tour-target="exegesis"]',
      title: 'Deep Analysis',
      content: 'Click here for detailed grammatical analysis and original language insights.',
      position: 'bottom',
    },
    {
      target: '[data-tour-target="theologians"]',
      title: 'Historical Perspectives',
      content: "Consult AI theologians like Augustine and Calvin for historical insights.",
      position: 'bottom',
    },
    {
      target: '[data-tour-target="export"], button[aria-label*="Export"], button[title*="Export"]',
      title: 'Export Your Research',
      content: 'Save and share your findings in multiple formats including PDF and Word.',
      position: 'left',
    },
  ],
}

export const theologianOnboardingTour: TourConfig = {
  id: 'theologian-tour',
  steps: [
    {
      target: 'input[placeholder*="Ask"], input[placeholder*="ask"]',
      title: 'Chat with AI Theologians',
      content:
        "Ask historical theologians like Augustine, Calvin, or Luther about passages, doctrines, or theological questions.",
      position: 'bottom',
    },
    {
      target: 'button[type="submit"]:has-text("Send"), button:has-text("Send")',
      title: 'Start a Conversation',
      content: 'Type your question and click Send to begin your theological discussion.',
      position: 'top',
    },
  ],
}

export const wordStudyOnboardingTour: TourConfig = {
  id: 'word-study-tour',
  steps: [
    {
      target: 'button:has-text("Word Studies")',
      title: 'Explore Word Studies',
      content:
        'Click here to see detailed analysis of Greek and Hebrew words in your passage, with semantic connections and biblical references.',
      position: 'left',
    },
  ],
}

