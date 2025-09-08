'use client'

import { useState, useEffect, useRef } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/contexts/AuthContext'
import { MockDataService } from '@/lib/mock-data'
import { importMessages, ImportResult } from '@/lib/message-import'
import { 
  analyzeBIFF, 
  getBIFFTemplate, 
  getAllBIFFTemplates, 
  BIFF_TEMPLATES 
} from '@/lib/biff-helper'
import { Database } from '@/types/database'
import { toast } from 'sonner'
import { 
  Plus, 
  Search, 
  Upload, 
  MessageSquare, 
  FileText, 
  AlertCircle,
  CheckCircle,
  Clock,
  Phone,
  User,
  Filter,
  Download,
  Lightbulb,
  Zap
} from 'lucide-react'
import { format } from 'date-fns'

type Message = Database['public']['Tables']['messages']['Row']
type Contact = Database['public']['Tables']['contacts']['Row']

export default function MessagesPage() {
  const { isAdmin } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedContact, setSelectedContact] = useState<string>('all')
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false)
  const [isComposerDialogOpen, setIsComposerDialogOpen] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [composerText, setComposerText] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [biffAnalysis, setBiffAnalysis] = useState<any>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (composerText) {
      const analysis = analyzeBIFF(composerText)
      setBiffAnalysis(analysis)
    } else {
      setBiffAnalysis(null)
    }
  }, [composerText])

  const loadData = async () => {
    try {
      setLoading(true)
      const [messagesData, contactsData] = await Promise.all([
        MockDataService.getMessages?.() || Promise.resolve([]),
        MockDataService.getContacts()
      ])
      setMessages(messagesData)
      setContacts(contactsData)
    } catch (error) {
      toast.error('Failed to load messages')
    } finally {
      setLoading(false)
    }
  }

  const handleFileImport = async (file: File) => {
    try {
      toast.info('Importing messages...')
      const result = await importMessages(file)
      setImportResult(result)
      
      if (result.success) {
        toast.success(`Imported ${result.stats.imported} messages successfully`)
        // In a real app, you would save these to the database
        console.log('Imported messages:', result.messages)
      } else {
        toast.error('Import failed. Check the results for details.')
      }
    } catch (error) {
      toast.error('Failed to import messages')
      console.error('Import error:', error)
    }
  }

  const handleTemplateSelect = (templateKey: string) => {
    const template = getBIFFTemplate(templateKey as keyof typeof BIFF_TEMPLATES)
    if (template) {
      setComposerText(template.template)
      setSelectedTemplate(templateKey)
    }
  }

  const applyBIFFSuggestion = (original: string, suggested: string) => {
    const newText = composerText.replace(original, suggested)
    setComposerText(newText)
  }

  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.body_original.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.phone_number.includes(searchTerm)
    const matchesContact = selectedContact === 'all' || message.contact_id === selectedContact
    return matchesSearch && matchesContact
  })

  const groupedMessages = filteredMessages.reduce((groups, message) => {
    const key = message.thread_id || message.phone_number
    if (!groups[key]) {
      groups[key] = []
    }
    groups[key].push(message)
    return groups
  }, {} as Record<string, Message[]>)

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Messages</h1>
            <p className="text-muted-foreground">
              Import, organize, and compose professional communications
            </p>
          </div>
          
          <div className="flex gap-2">
            {isAdmin && (
              <>
                <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <Upload className="mr-2 h-4 w-4" />
                      Import Messages
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                      <DialogTitle>Import Messages</DialogTitle>
                      <DialogDescription>
                        Import messages from SMS Backup & Restore or other sources
                      </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                      <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                        <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-medium mb-2">Select Message File</h3>
                        <p className="text-muted-foreground mb-4">
                          Supports CSV, XLSX, and TXT files from SMS backup apps
                        </p>
                        <Button onClick={() => fileInputRef.current?.click()}>
                          Choose File
                        </Button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".csv,.xlsx,.txt"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) handleFileImport(file)
                          }}
                          className="hidden"
                        />
                      </div>
                      
                      {importResult && (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            {importResult.success ? (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            ) : (
                              <AlertCircle className="h-5 w-5 text-red-500" />
                            )}
                            <span className="font-medium">
                              {importResult.success ? 'Import Successful' : 'Import Failed'}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-4 gap-4 text-sm">
                            <div className="text-center">
                              <div className="font-medium">{importResult.stats.total}</div>
                              <div className="text-muted-foreground">Total</div>
                            </div>
                            <div className="text-center">
                              <div className="font-medium text-green-600">{importResult.stats.imported}</div>
                              <div className="text-muted-foreground">Imported</div>
                            </div>
                            <div className="text-center">
                              <div className="font-medium text-yellow-600">{importResult.stats.skipped}</div>
                              <div className="text-muted-foreground">Skipped</div>
                            </div>
                            <div className="text-center">
                              <div className="font-medium text-red-600">{importResult.stats.errors}</div>
                              <div className="text-muted-foreground">Errors</div>
                            </div>
                          </div>
                          
                          {importResult.errors.length > 0 && (
                            <div className="max-h-32 overflow-y-auto">
                              <h4 className="font-medium mb-2">Errors:</h4>
                              {importResult.errors.map((error, index) => (
                                <div key={index} className="text-sm text-red-600 mb-1">
                                  {error}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog open={isComposerDialogOpen} onOpenChange={setIsComposerDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Compose Message
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>BIFF Message Composer</DialogTitle>
                      <DialogDescription>
                        Compose professional messages using BIFF principles (Brief, Informative, Friendly, Firm)
                      </DialogDescription>
                    </DialogHeader>
                    
                    <Tabs defaultValue="compose" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="compose">Compose</TabsTrigger>
                        <TabsTrigger value="templates">Templates</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="compose" className="space-y-4">
                        <div>
                          <Label htmlFor="message">Message</Label>
                          <Textarea
                            id="message"
                            value={composerText}
                            onChange={(e) => setComposerText(e.target.value)}
                            placeholder="Type your message here..."
                            rows={8}
                            className="resize-none"
                          />
                        </div>
                        
                        {biffAnalysis && (
                          <Card>
                            <CardHeader>
                              <CardTitle className="flex items-center gap-2">
                                <Zap className="h-5 w-5" />
                                BIFF Analysis
                                <Badge variant="secondary" className={getScoreColor(biffAnalysis.score)}>
                                  Score: {biffAnalysis.score}/100
                                </Badge>
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              {biffAnalysis.suggestions.length > 0 ? (
                                <div className="space-y-3">
                                  {biffAnalysis.suggestions.map((suggestion: any, index: number) => (
                                    <div key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                                      <Lightbulb className="h-4 w-4 mt-0.5 text-yellow-500" />
                                      <div className="flex-1">
                                        <p className="text-sm">{suggestion.message}</p>
                                        {suggestion.original && suggestion.suggested && (
                                          <div className="mt-2 flex gap-2">
                                            <Button
                                              size="sm"
                                              variant="outline"
                                              onClick={() => applyBIFFSuggestion(suggestion.original, suggestion.suggested)}
                                            >
                                              Apply Suggestion
                                            </Button>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="flex items-center gap-2 text-green-600">
                                  <CheckCircle className="h-4 w-4" />
                                  <span>Great! Your message follows BIFF principles well.</span>
                                </div>
                              )}
                              
                              {biffAnalysis.improvedText && (
                                <div className="mt-4">
                                  <Label>Suggested Improvement:</Label>
                                  <div className="mt-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                    <p className="text-sm">{biffAnalysis.improvedText}</p>
                                    <Button
                                      size="sm"
                                      className="mt-2"
                                      onClick={() => setComposerText(biffAnalysis.improvedText)}
                                    >
                                      Use Improved Version
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        )}
                      </TabsContent>
                      
                      <TabsContent value="templates" className="space-y-4">
                        <div className="grid gap-3">
                          {getAllBIFFTemplates().map((template) => (
                            <Card key={template.key} className="cursor-pointer hover:shadow-md transition-shadow">
                              <CardContent className="p-4" onClick={() => handleTemplateSelect(template.key)}>
                                <h4 className="font-medium mb-2">{template.title}</h4>
                                <p className="text-sm text-muted-foreground line-clamp-3">
                                  {template.template.substring(0, 150)}...
                                </p>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </TabsContent>
                    </Tabs>
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="mr-2 h-4 w-4" />
                Contact: {selectedContact === 'all' ? 'All' : contacts.find(c => c.id === selectedContact)?.name || 'Unknown'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setSelectedContact('all')}>
                All Contacts
              </DropdownMenuItem>
              {contacts.map(contact => (
                <DropdownMenuItem key={contact.id} onClick={() => setSelectedContact(contact.id)}>
                  {contact.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Messages */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading messages...</p>
            </div>
          ) : Object.keys(groupedMessages).length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <MessageSquare className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No messages found</h3>
                <p className="text-muted-foreground mb-6">
                  {searchTerm || selectedContact !== 'all' 
                    ? 'Try adjusting your search or filters'
                    : 'Import messages to start organizing your communications'
                  }
                </p>
                {isAdmin && !searchTerm && selectedContact === 'all' && (
                  <Button onClick={() => setIsImportDialogOpen(true)}>
                    <Upload className="mr-2 h-4 w-4" />
                    Import Messages
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            Object.entries(groupedMessages).map(([threadId, threadMessages]) => {
              const contact = contacts.find(c => c.phone_number && threadMessages[0]?.phone_number.includes(c.phone_number.replace(/\D/g, '')))
              const sortedMessages = threadMessages.sort((a, b) => new Date(a.sent_at).getTime() - new Date(b.sent_at).getTime())
              
              return (
                <Card key={threadId}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      {contact?.name || threadMessages[0]?.phone_number}
                      <Badge variant="secondary">
                        {threadMessages.length} message{threadMessages.length !== 1 ? 's' : ''}
                      </Badge>
                    </CardTitle>
                    {contact?.phone_number && (
                      <CardDescription className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        {contact.phone_number}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {sortedMessages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.message_type === 'outgoing' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[70%] p-3 rounded-lg ${
                              message.message_type === 'outgoing'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                            }`}
                          >
                            <p className="text-sm">{message.body_original}</p>
                            <div className="flex items-center gap-2 mt-2 text-xs opacity-70">
                              <Clock className="h-3 w-3" />
                              {format(new Date(message.sent_at), 'MMM d, yyyy h:mm a')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>
    </AppLayout>
  )
}

