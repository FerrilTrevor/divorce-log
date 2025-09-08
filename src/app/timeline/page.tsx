'use client'

import { useState, useEffect, useMemo } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog'
import { MockDataService } from '@/lib/mock-data'
import { 
  aggregateTimelineEvents,
  filterTimelineEvents,
  generateTimelineStats,
  groupEventsByDate,
  getUniqueTagsFromEvents,
  getUniqueContactsFromEvents,
  TimelineEvent,
  TimelineFilters,
  exportTimelineForCourt
} from '@/lib/timeline-aggregator'
import { Database } from '@/types/database'
import { toast } from 'sonner'
import { 
  Calendar,
  Search,
  Filter,
  AlertTriangle,
  MessageSquare,
  DollarSign,
  User,
  Clock,
  MapPin,
  Phone,
  Tag,
  Download,
  BarChart3,
  Eye,
  ChevronDown,
  X
} from 'lucide-react'
import { format, subDays, subWeeks, subMonths } from 'date-fns'

type Incident = Database['public']['Tables']['incidents']['Row']
type Message = Database['public']['Tables']['messages']['Row']
type Expense = Database['public']['Tables']['expenses']['Row']
type Contact = Database['public']['Tables']['contacts']['Row']

const EVENT_TYPE_ICONS = {
  incident: AlertTriangle,
  message: MessageSquare,
  expense: DollarSign
}

const EVENT_TYPE_COLORS = {
  incident: 'text-red-600 bg-red-50 dark:bg-red-900/20',
  message: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
  expense: 'text-green-600 bg-green-50 dark:bg-green-900/20'
}

const SEVERITY_COLORS = {
  low: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
  moderate: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-200',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200'
}

export default function TimelinePage() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<TimelineFilters>({})
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null)
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [incidentsData, messagesData, expensesData, contactsData] = await Promise.all([
        MockDataService.getIncidents(),
        MockDataService.getMessages?.() || Promise.resolve([]),
        MockDataService.getExpenses?.() || Promise.resolve([]),
        MockDataService.getContacts()
      ])
      
      setIncidents(incidentsData)
      setMessages(messagesData)
      setExpenses(expensesData)
      setContacts(contactsData)
    } catch (error) {
      toast.error('Failed to load timeline data')
    } finally {
      setLoading(false)
    }
  }

  const allEvents = useMemo(() => {
    return aggregateTimelineEvents(incidents, messages, expenses, contacts)
  }, [incidents, messages, expenses, contacts])

  const filteredEvents = useMemo(() => {
    return filterTimelineEvents(allEvents, filters)
  }, [allEvents, filters])

  const groupedEvents = useMemo(() => {
    return groupEventsByDate(filteredEvents)
  }, [filteredEvents])

  const stats = useMemo(() => {
    return generateTimelineStats(filteredEvents)
  }, [filteredEvents])

  const uniqueTags = useMemo(() => {
    return getUniqueTagsFromEvents(allEvents)
  }, [allEvents])

  const uniqueContacts = useMemo(() => {
    return getUniqueContactsFromEvents(allEvents)
  }, [allEvents])

  const handleFilterChange = (key: keyof TimelineFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const clearFilters = () => {
    setFilters({})
  }

  const setDateRangeFilter = (days: number) => {
    const end = new Date()
    const start = subDays(end, days)
    handleFilterChange('dateRange', { start, end })
  }

  const showEventDetails = (event: TimelineEvent) => {
    setSelectedEvent(event)
    setIsEventDialogOpen(true)
  }

  const exportForCourt = () => {
    const courtData = exportTimelineForCourt(filteredEvents, filters.dateRange)
    console.log('Court export data:', courtData)
    toast.success('Timeline data prepared for court export')
  }

  const getEventIcon = (type: TimelineEvent['type']) => {
    const Icon = EVENT_TYPE_ICONS[type]
    return <Icon className="h-4 w-4" />
  }

  const activeFiltersCount = Object.keys(filters).filter(key => {
    const value = filters[key as keyof TimelineFilters]
    if (Array.isArray(value)) return value.length > 0
    if (typeof value === 'object' && value !== null) return true
    if (typeof value === 'string') return value.length > 0
    return false
  }).length

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Timeline</h1>
            <p className="text-muted-foreground">
              Chronological view of all incidents, messages, and expenses
            </p>
          </div>
          
          <div className="flex gap-2">
            <Dialog open={isFiltersOpen} onOpenChange={setIsFiltersOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Filter className="mr-2 h-4 w-4" />
                  Filters
                  {activeFiltersCount > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {activeFiltersCount}
                    </Badge>
                  )}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Timeline Filters</DialogTitle>
                  <DialogDescription>
                    Filter timeline events by date, type, and other criteria
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-6">
                  {/* Quick Date Ranges */}
                  <div>
                    <Label className="text-base font-medium">Quick Date Ranges</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Button size="sm" variant="outline" onClick={() => setDateRangeFilter(7)}>
                        Last 7 days
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setDateRangeFilter(30)}>
                        Last 30 days
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setDateRangeFilter(90)}>
                        Last 3 months
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setDateRangeFilter(365)}>
                        Last year
                      </Button>
                    </div>
                  </div>
                  
                  {/* Event Types */}
                  <div>
                    <Label className="text-base font-medium">Event Types</Label>
                    <div className="space-y-2 mt-2">
                      {(['incident', 'message', 'expense'] as const).map(type => (
                        <div key={type} className="flex items-center space-x-2">
                          <Checkbox
                            id={`type-${type}`}
                            checked={filters.types?.includes(type) || false}
                            onCheckedChange={(checked) => {
                              const currentTypes = filters.types || []
                              if (checked) {
                                handleFilterChange('types', [...currentTypes, type])
                              } else {
                                handleFilterChange('types', currentTypes.filter(t => t !== type))
                              }
                            }}
                          />
                          <label htmlFor={`type-${type}`} className="flex items-center gap-2 capitalize">
                            {getEventIcon(type)}
                            {type}s
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Severity (for incidents) */}
                  <div>
                    <Label className="text-base font-medium">Incident Severity</Label>
                    <div className="space-y-2 mt-2">
                      {(['low', 'moderate', 'high', 'critical'] as const).map(severity => (
                        <div key={severity} className="flex items-center space-x-2">
                          <Checkbox
                            id={`severity-${severity}`}
                            checked={filters.severity?.includes(severity) || false}
                            onCheckedChange={(checked) => {
                              const currentSeverity = filters.severity || []
                              if (checked) {
                                handleFilterChange('severity', [...currentSeverity, severity])
                              } else {
                                handleFilterChange('severity', currentSeverity.filter(s => s !== severity))
                              }
                            }}
                          />
                          <label htmlFor={`severity-${severity}`} className="capitalize">
                            <Badge variant="secondary" className={SEVERITY_COLORS[severity]}>
                              {severity}
                            </Badge>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Contacts */}
                  {uniqueContacts.length > 0 && (
                    <div>
                      <Label className="text-base font-medium">Contacts</Label>
                      <div className="space-y-2 mt-2 max-h-32 overflow-y-auto">
                        {uniqueContacts.map(contact => (
                          <div key={contact.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`contact-${contact.id}`}
                              checked={filters.contacts?.includes(contact.id) || false}
                              onCheckedChange={(checked) => {
                                const currentContacts = filters.contacts || []
                                if (checked) {
                                  handleFilterChange('contacts', [...currentContacts, contact.id])
                                } else {
                                  handleFilterChange('contacts', currentContacts.filter(c => c !== contact.id))
                                }
                              }}
                            />
                            <label htmlFor={`contact-${contact.id}`}>
                              {contact.name}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Search */}
                  <div>
                    <Label htmlFor="search">Search</Label>
                    <Input
                      id="search"
                      placeholder="Search events..."
                      value={filters.searchTerm || ''}
                      onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                    />
                  </div>
                  
                  <div className="flex justify-between">
                    <Button variant="outline" onClick={clearFilters}>
                      Clear All Filters
                    </Button>
                    <Button onClick={() => setIsFiltersOpen(false)}>
                      Apply Filters
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button onClick={exportForCourt}>
              <Download className="mr-2 h-4 w-4" />
              Export for Court
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Total Events</span>
              </div>
              <div className="text-2xl font-bold">{stats.totalEvents}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span className="text-sm text-muted-foreground">Incidents</span>
              </div>
              <div className="text-2xl font-bold">{stats.incidents}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-muted-foreground">Messages</span>
              </div>
              <div className="text-2xl font-bold">{stats.messages}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                <span className="text-sm text-muted-foreground">Expenses</span>
              </div>
              <div className="text-2xl font-bold">${stats.totalExpenseAmount.toFixed(0)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Timeline */}
        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading timeline...</p>
            </div>
          ) : Object.keys(groupedEvents).length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No events found</h3>
                <p className="text-muted-foreground mb-6">
                  {activeFiltersCount > 0 
                    ? 'Try adjusting your filters to see more events'
                    : 'Start adding incidents, messages, and expenses to build your timeline'
                  }
                </p>
                {activeFiltersCount > 0 && (
                  <Button onClick={clearFilters}>
                    Clear Filters
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            Object.entries(groupedEvents)
              .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
              .map(([date, events]) => (
                <div key={date} className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">
                      <div className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                        {format(new Date(date), 'MMM d, yyyy')}
                      </div>
                    </div>
                    <div className="flex-1 h-px bg-border"></div>
                    <div className="text-sm text-muted-foreground">
                      {events.length} event{events.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                  
                  <div className="space-y-3 ml-4">
                    {events
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map(event => (
                        <Card 
                          key={event.id} 
                          className="hover:shadow-md transition-shadow cursor-pointer"
                          onClick={() => showEventDetails(event)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className={`p-2 rounded-lg ${EVENT_TYPE_COLORS[event.type]}`}>
                                {getEventIcon(event.type)}
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-medium truncate">{event.title}</h4>
                                  {event.severity && (
                                    <Badge variant="secondary" className={SEVERITY_COLORS[event.severity]}>
                                      {event.severity}
                                    </Badge>
                                  )}
                                  {event.amount && (
                                    <Badge variant="secondary">
                                      ${event.amount.toFixed(2)}
                                    </Badge>
                                  )}
                                </div>
                                
                                <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                                  {event.description}
                                </p>
                                
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {format(new Date(event.date), 'h:mm a')}
                                  </div>
                                  
                                  {event.contact && (
                                    <div className="flex items-center gap-1">
                                      <User className="h-3 w-3" />
                                      {event.contact.name}
                                    </div>
                                  )}
                                  
                                  {event.tags && event.tags.length > 0 && (
                                    <div className="flex items-center gap-1">
                                      <Tag className="h-3 w-3" />
                                      {event.tags.slice(0, 2).join(', ')}
                                      {event.tags.length > 2 && '...'}
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              <Button size="sm" variant="ghost">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                </div>
              ))
          )}
        </div>

        {/* Event Details Dialog */}
        <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedEvent && getEventIcon(selectedEvent.type)}
                {selectedEvent?.title}
              </DialogTitle>
              <DialogDescription>
                {selectedEvent && format(new Date(selectedEvent.date), 'MMMM d, yyyy \'at\' h:mm a')}
              </DialogDescription>
            </DialogHeader>
            
            {selectedEvent && (
              <div className="space-y-4">
                <div>
                  <Label>Description</Label>
                  <p className="text-sm bg-muted p-3 rounded-lg mt-1">
                    {selectedEvent.metadata?.fullBody || selectedEvent.description}
                  </p>
                </div>
                
                {selectedEvent.contact && (
                  <div>
                    <Label>Contact</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <User className="h-4 w-4" />
                      <span>{selectedEvent.contact.name}</span>
                      {selectedEvent.contact.phone_number && (
                        <>
                          <Phone className="h-4 w-4 ml-2" />
                          <span>{selectedEvent.contact.phone_number}</span>
                        </>
                      )}
                    </div>
                  </div>
                )}
                
                {selectedEvent.tags && selectedEvent.tags.length > 0 && (
                  <div>
                    <Label>Tags</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedEvent.tags.map(tag => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {selectedEvent.metadata && (
                  <div>
                    <Label>Additional Details</Label>
                    <div className="text-sm bg-muted p-3 rounded-lg mt-1 space-y-1">
                      {Object.entries(selectedEvent.metadata).map(([key, value]) => (
                        <div key={key}>
                          <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}: </span>
                          <span>{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  )
}

