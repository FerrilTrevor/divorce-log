// BIFF Helper - Brief, Informative, Friendly, and Firm communication
// Helps users compose professional messages while avoiding inflammatory language

export interface BIFFSuggestion {
  type: 'warning' | 'suggestion' | 'improvement'
  message: string
  original?: string
  suggested?: string
}

export interface BIFFAnalysis {
  score: number // 0-100, higher is better
  suggestions: BIFFSuggestion[]
  improvedText?: string
}

// Inflammatory words and phrases to avoid
const INFLAMMATORY_WORDS = [
  'always', 'never', 'you always', 'you never', 'stupid', 'idiot', 'crazy',
  'insane', 'ridiculous', 'pathetic', 'disgusting', 'hate', 'despise',
  'can\'t stand', 'sick of', 'fed up', 'furious', 'livid', 'outraged'
]

// Emotional language that should be made more neutral
const EMOTIONAL_PHRASES = [
  { pattern: /you make me (angry|mad|furious)/gi, suggestion: 'I feel concerned when' },
  { pattern: /you\'re being (ridiculous|stupid|crazy)/gi, suggestion: 'I see this differently' },
  { pattern: /i can\'t believe you/gi, suggestion: 'I was surprised that' },
  { pattern: /you always/gi, suggestion: 'In my experience, you often' },
  { pattern: /you never/gi, suggestion: 'I haven\'t seen you' },
  { pattern: /this is (stupid|ridiculous|insane)/gi, suggestion: 'I have concerns about this approach' },
  { pattern: /i hate (it )?when you/gi, suggestion: 'I prefer when you' },
  { pattern: /you\'re wrong/gi, suggestion: 'I see it differently' },
  { pattern: /that\'s a lie/gi, suggestion: 'I have different information' }
]

// Professional alternatives for common phrases
const PROFESSIONAL_ALTERNATIVES = [
  { pattern: /can you please/gi, suggestion: 'Would you be able to' },
  { pattern: /i need you to/gi, suggestion: 'It would be helpful if you could' },
  { pattern: /you have to/gi, suggestion: 'Please consider' },
  { pattern: /you should/gi, suggestion: 'I suggest' },
  { pattern: /you must/gi, suggestion: 'It\'s important that' }
]

// BIFF principles
const BIFF_PRINCIPLES = {
  brief: 'Keep messages concise and to the point',
  informative: 'Include necessary facts and information',
  friendly: 'Maintain a respectful, neutral tone',
  firm: 'Be clear about boundaries and expectations'
}

// Analyze text for BIFF compliance
export function analyzeBIFF(text: string): BIFFAnalysis {
  const suggestions: BIFFSuggestion[] = []
  let score = 100
  let improvedText = text

  // Check for inflammatory words
  INFLAMMATORY_WORDS.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi')
    if (regex.test(text)) {
      suggestions.push({
        type: 'warning',
        message: `Avoid inflammatory language: "${word}". Consider more neutral phrasing.`,
        original: word
      })
      score -= 15
    }
  })

  // Check for emotional phrases and suggest alternatives
  EMOTIONAL_PHRASES.forEach(({ pattern, suggestion }) => {
    const matches = text.match(pattern)
    if (matches) {
      matches.forEach(match => {
        suggestions.push({
          type: 'improvement',
          message: `Consider rephrasing for a more neutral tone`,
          original: match,
          suggested: suggestion
        })
        improvedText = improvedText.replace(pattern, suggestion)
        score -= 10
      })
    }
  })

  // Suggest professional alternatives
  PROFESSIONAL_ALTERNATIVES.forEach(({ pattern, suggestion }) => {
    const matches = text.match(pattern)
    if (matches) {
      matches.forEach(match => {
        suggestions.push({
          type: 'suggestion',
          message: `Consider more professional phrasing`,
          original: match,
          suggested: suggestion
        })
        improvedText = improvedText.replace(pattern, suggestion)
        score -= 5
      })
    }
  })

  // Check message length (BRIEF principle)
  const wordCount = text.split(/\s+/).length
  if (wordCount > 100) {
    suggestions.push({
      type: 'suggestion',
      message: `Message is quite long (${wordCount} words). Consider being more brief and focused.`
    })
    score -= 10
  }

  // Check for questions (INFORMATIVE principle)
  const questionCount = (text.match(/\?/g) || []).length
  if (questionCount > 3) {
    suggestions.push({
      type: 'suggestion',
      message: 'Consider limiting questions to the most essential ones for clarity.'
    })
    score -= 5
  }

  // Check for excessive punctuation
  if (/[!]{2,}/.test(text)) {
    suggestions.push({
      type: 'warning',
      message: 'Avoid excessive exclamation marks. Use single punctuation for professional tone.'
    })
    score -= 10
  }

  // Check for ALL CAPS
  if (/[A-Z]{5,}/.test(text)) {
    suggestions.push({
      type: 'warning',
      message: 'Avoid writing in ALL CAPS as it can appear aggressive.'
    })
    score -= 15
  }

  // Ensure score doesn't go below 0
  score = Math.max(0, score)

  return {
    score,
    suggestions,
    improvedText: improvedText !== text ? improvedText : undefined
  }
}

// Generate BIFF-compliant message templates
export const BIFF_TEMPLATES = {
  scheduleChange: {
    title: 'Schedule Change Request',
    template: `Hi [Name],

I need to request a change to our scheduled [event/pickup] on [date] at [time].

[Reason - keep brief and factual]

Would [alternative date/time] work for you instead?

Please let me know by [deadline] so I can make the necessary arrangements.

Thank you,
[Your name]`
  },
  
  missedPickup: {
    title: 'Missed Pickup Documentation',
    template: `Hi [Name],

I wanted to document that the scheduled pickup on [date] at [time] at [location] did not occur.

I waited until [time] and then returned home with [child/children].

Please let me know when you would like to reschedule.

[Your name]`
  },
  
  informationRequest: {
    title: 'Information Request',
    template: `Hi [Name],

I need the following information regarding [child/children]:

• [Specific item 1]
• [Specific item 2]
• [Specific item 3]

Please provide this information by [date] as it's needed for [reason].

Thank you,
[Your name]`
  },
  
  boundaryReminder: {
    title: 'Boundary Reminder',
    template: `Hi [Name],

I want to remind you that [specific boundary/agreement].

Going forward, please [specific request].

This helps ensure [benefit for children/situation].

Thank you for your cooperation,
[Your name]`
  },
  
  emergencyNotification: {
    title: 'Emergency Notification',
    template: `Hi [Name],

I need to inform you that [child/children] [situation] and [action taken].

[Current status and location]

[Next steps or what you need from them]

I will keep you updated.

[Your name]`
  }
}

// Get template by key
export function getBIFFTemplate(key: keyof typeof BIFF_TEMPLATES) {
  return BIFF_TEMPLATES[key]
}

// Get all available templates
export function getAllBIFFTemplates() {
  return Object.entries(BIFF_TEMPLATES).map(([key, template]) => ({
    key,
    ...template
  }))
}

// Validate message against BIFF principles
export function validateBIFFMessage(text: string): { isValid: boolean; issues: string[] } {
  const issues: string[] = []
  
  // Check if message is too long (not brief)
  if (text.split(/\s+/).length > 150) {
    issues.push('Message may be too long. Consider being more brief.')
  }
  
  // Check for inflammatory language
  const hasInflammatory = INFLAMMATORY_WORDS.some(word => 
    new RegExp(`\\b${word}\\b`, 'i').test(text)
  )
  if (hasInflammatory) {
    issues.push('Contains inflammatory language that should be avoided.')
  }
  
  // Check for excessive emotion
  const hasExcessiveEmotion = EMOTIONAL_PHRASES.some(({ pattern }) => 
    pattern.test(text)
  )
  if (hasExcessiveEmotion) {
    issues.push('Contains emotional language that could be made more neutral.')
  }
  
  // Check for missing key information (very basic check)
  if (text.length < 20) {
    issues.push('Message may be too brief and lack necessary information.')
  }
  
  return {
    isValid: issues.length === 0,
    issues
  }
}

// Generate suggestions for improving message tone
export function generateToneSuggestions(text: string): string[] {
  const suggestions: string[] = []
  
  if (/\byou\b/gi.test(text)) {
    suggestions.push('Consider using "I" statements instead of "you" statements when possible')
  }
  
  if (!/please|thank you|thanks/i.test(text)) {
    suggestions.push('Consider adding polite language like "please" or "thank you"')
  }
  
  if (!/\?/.test(text) && text.length > 50) {
    suggestions.push('Consider ending with a clear question or request for response')
  }
  
  return suggestions
}

