import { Database } from '@/types/database'
import { format, isAfter, isBefore, isWithinInterval, startOfDay, endOfDay } from 'date-fns'

type Incident = Database['public']['Tables']['incidents']['Row']
type Message = Database['public']['Tables']['messages']['Row']
type Expense = Database['public']['Tables']['expenses']['Row']
type Contact = Database['public']['Tables']['contacts']['Row']

export interface TimelineEvent {
  id: string
  type: 'incident' | 'message' | 'expense'
  title: string
  description: string
  date: string
  severity?: 'low' | 'moderate' | 'high' | 'critical'
  status?: string
  amount?: number
  contact?: Contact
  tags?: string[]
  metadata?: any
  originalData: Incident | Message | Expense
}

export interface TimelineFilters {
  dateRange?: {
    start: Date
    end: Date
  }
  types?: ('incident' | 'message' | 'expense')[]
  severity?: ('low' | 'moderate' | 'high' | 'critical')[]
  contacts?: string[]
  tags?: string[]
  searchTerm?: string
}

export interface TimelineStats {
  totalEvents: number
  incidents: number
  messages: number
  expenses: number
  totalExpenseAmount: number
  dateRange: {
    earliest: string
    latest: string
  }
}

// Convert incidents to timeline events
export function incidentsToTimelineEvents(incidents: Incident[], contacts: Contact[]): TimelineEvent[] {
  return incidents.map(incident => {
    const contact = contacts.find(c => c.id === incident.contact_id)
    
    return {
      id: `incident-${incident.id}`,
      type: 'incident' as const,
      title: incident.title,
      description: incident.description,
      date: incident.incident_date,
      severity: incident.severity as 'low' | 'moderate' | 'high' | 'critical',
      status: incident.status,
      contact,
      tags: incident.tags || [],
      metadata: {
        location: incident.location,
        witnesses: incident.witnesses
      },
      originalData: incident
    }
  })
}

// Convert messages to timeline events
export function messagesToTimelineEvents(messages: Message[], contacts: Contact[]): TimelineEvent[] {
  return messages.map(message => {
    const contact = contacts.find(c => c.phone_number && message.phone_number.includes(c.phone_number.replace(/\D/g, '')))
    
    return {
      id: `message-${message.id}`,
      type: 'message' as const,
      title: `${message.message_type === 'incoming' ? 'Received' : 'Sent'} message`,
      description: message.body_original.length > 100 
        ? message.body_original.substring(0, 100) + '...'
        : message.body_original,
      date: message.sent_at,
      contact,
      tags: message.tags || [],
      metadata: {
        messageType: message.message_type,
        phoneNumber: message.phone_number,
        threadId: message.thread_id,
        fullBody: message.body_original
      },
      originalData: message
    }
  })
}

// Convert expenses to timeline events
export function expensesToTimelineEvents(expenses: Expense[], contacts: Contact[]): TimelineEvent[] {
  return expenses.map(expense => {
    const contact = contacts.find(c => c.id === expense.contact_id)
    
    return {
      id: `expense-${expense.id}`,
      type: 'expense' as const,
      title: expense.description,
      description: `${expense.category} - $${expense.amount.toFixed(2)}`,
      date: expense.expense_date,
      amount: expense.amount,
      contact,
      tags: expense.tags || [],
      metadata: {
        category: expense.category,
        receiptUrl: expense.receipt_url,
        isReimbursable: expense.is_reimbursable
      },
      originalData: expense
    }
  })
}

// Aggregate all data into timeline events
export function aggregateTimelineEvents(
  incidents: Incident[],
  messages: Message[],
  expenses: Expense[],
  contacts: Contact[]
): TimelineEvent[] {
  const incidentEvents = incidentsToTimelineEvents(incidents, contacts)
  const messageEvents = messagesToTimelineEvents(messages, contacts)
  const expenseEvents = expensesToTimelineEvents(expenses, contacts)
  
  const allEvents = [...incidentEvents, ...messageEvents, ...expenseEvents]
  
  // Sort by date (newest first)
  return allEvents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

// Filter timeline events
export function filterTimelineEvents(events: TimelineEvent[], filters: TimelineFilters): TimelineEvent[] {
  return events.filter(event => {
    // Date range filter
    if (filters.dateRange) {
      const eventDate = new Date(event.date)
      const { start, end } = filters.dateRange
      
      if (!isWithinInterval(eventDate, { 
        start: startOfDay(start), 
        end: endOfDay(end) 
      })) {
        return false
      }
    }
    
    // Type filter
    if (filters.types && filters.types.length > 0) {
      if (!filters.types.includes(event.type)) {
        return false
      }
    }
    
    // Severity filter (only applies to incidents)
    if (filters.severity && filters.severity.length > 0 && event.type === 'incident') {
      if (!event.severity || !filters.severity.includes(event.severity)) {
        return false
      }
    }
    
    // Contact filter
    if (filters.contacts && filters.contacts.length > 0) {
      if (!event.contact || !filters.contacts.includes(event.contact.id)) {
        return false
      }
    }
    
    // Tags filter
    if (filters.tags && filters.tags.length > 0) {
      if (!event.tags || !filters.tags.some(tag => event.tags!.includes(tag))) {
        return false
      }
    }
    
    // Search term filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase()
      const searchableText = [
        event.title,
        event.description,
        event.contact?.name || '',
        ...(event.tags || [])
      ].join(' ').toLowerCase()
      
      if (!searchableText.includes(searchLower)) {
        return false
      }
    }
    
    return true
  })
}

// Generate timeline statistics
export function generateTimelineStats(events: TimelineEvent[]): TimelineStats {
  const incidents = events.filter(e => e.type === 'incident').length
  const messages = events.filter(e => e.type === 'message').length
  const expenses = events.filter(e => e.type === 'expense').length
  
  const totalExpenseAmount = events
    .filter(e => e.type === 'expense')
    .reduce((sum, e) => sum + (e.amount || 0), 0)
  
  const dates = events.map(e => new Date(e.date)).sort((a, b) => a.getTime() - b.getTime())
  const earliest = dates.length > 0 ? dates[0].toISOString() : new Date().toISOString()
  const latest = dates.length > 0 ? dates[dates.length - 1].toISOString() : new Date().toISOString()
  
  return {
    totalEvents: events.length,
    incidents,
    messages,
    expenses,
    totalExpenseAmount,
    dateRange: {
      earliest,
      latest
    }
  }
}

// Group events by date
export function groupEventsByDate(events: TimelineEvent[]): Record<string, TimelineEvent[]> {
  return events.reduce((groups, event) => {
    const dateKey = format(new Date(event.date), 'yyyy-MM-dd')
    
    if (!groups[dateKey]) {
      groups[dateKey] = []
    }
    
    groups[dateKey].push(event)
    return groups
  }, {} as Record<string, TimelineEvent[]>)
}

// Get unique tags from all events
export function getUniqueTagsFromEvents(events: TimelineEvent[]): string[] {
  const tagSet = new Set<string>()
  
  events.forEach(event => {
    if (event.tags) {
      event.tags.forEach(tag => tagSet.add(tag))
    }
  })
  
  return Array.from(tagSet).sort()
}

// Get unique contacts from all events
export function getUniqueContactsFromEvents(events: TimelineEvent[]): Contact[] {
  const contactMap = new Map<string, Contact>()
  
  events.forEach(event => {
    if (event.contact) {
      contactMap.set(event.contact.id, event.contact)
    }
  })
  
  return Array.from(contactMap.values()).sort((a, b) => a.name.localeCompare(b.name))
}

// Export timeline data for court packets
export function exportTimelineForCourt(
  events: TimelineEvent[],
  dateRange?: { start: Date; end: Date }
): {
  events: TimelineEvent[]
  summary: string
  stats: TimelineStats
} {
  let filteredEvents = events
  
  if (dateRange) {
    filteredEvents = filterTimelineEvents(events, { dateRange })
  }
  
  const stats = generateTimelineStats(filteredEvents)
  
  const summary = `Timeline Summary (${format(new Date(stats.dateRange.earliest), 'MMM d, yyyy')} - ${format(new Date(stats.dateRange.latest), 'MMM d, yyyy')}):
- Total Events: ${stats.totalEvents}
- Incidents: ${stats.incidents}
- Messages: ${stats.messages}
- Expenses: ${stats.expenses} ($${stats.totalExpenseAmount.toFixed(2)})

This timeline provides a chronological record of documented incidents, communications, and expenses related to the case.`
  
  return {
    events: filteredEvents,
    summary,
    stats
  }
}

