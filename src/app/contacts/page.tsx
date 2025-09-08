'use client'

import { useState, useEffect } from 'react'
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
import { useAuth } from '@/contexts/AuthContext'
import { MockDataService } from '@/lib/mock-data'
import { Database } from '@/types/database'
import { toast } from 'sonner'
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Users,
  Phone,
  Mail,
  UserX,
  User
} from 'lucide-react'

type Contact = Database['public']['Tables']['contacts']['Row']

const relationshipColors = {
  'Former Partner': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  'Legal Counsel': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  'School Official': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  'Family Member': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  'Friend': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  'Other': 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
}

export default function ContactsPage() {
  const { isAdmin } = useAuth()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    phone_number: '',
    email: '',
    relationship: '',
    notes: '',
    is_blocked: false
  })

  useEffect(() => {
    loadContacts()
  }, [])

  const loadContacts = async () => {
    try {
      setLoading(true)
      const data = await MockDataService.getContacts()
      setContacts(data)
    } catch (error) {
      toast.error('Failed to load contacts')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const contactData = {
        ...formData,
        family_id: 'mock-family-id',
        created_by: 'mock-user-id'
      }

      if (editingContact) {
        await MockDataService.updateContact(editingContact.id, contactData)
        toast.success('Contact updated successfully')
      } else {
        await MockDataService.createContact(contactData)
        toast.success('Contact created successfully')
      }

      await loadContacts()
      resetForm()
    } catch (error) {
      toast.error('Failed to save contact')
    }
  }

  const handleEdit = (contact: Contact) => {
    setEditingContact(contact)
    setFormData({
      name: contact.name,
      phone_number: contact.phone_number || '',
      email: contact.email || '',
      relationship: contact.relationship || '',
      notes: contact.notes || '',
      is_blocked: contact.is_blocked
    })
    setIsCreateDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this contact?')) return
    
    try {
      await MockDataService.deleteContact(id)
      toast.success('Contact deleted successfully')
      await loadContacts()
    } catch (error) {
      toast.error('Failed to delete contact')
    }
  }

  const toggleBlocked = async (contact: Contact) => {
    try {
      await MockDataService.updateContact(contact.id, { 
        is_blocked: !contact.is_blocked 
      })
      toast.success(`Contact ${!contact.is_blocked ? 'blocked' : 'unblocked'} successfully`)
      await loadContacts()
    } catch (error) {
      toast.error('Failed to update contact')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      phone_number: '',
      email: '',
      relationship: '',
      notes: '',
      is_blocked: false
    })
    setEditingContact(null)
    setIsCreateDialogOpen(false)
  }

  const filteredContacts = contacts.filter(contact => {
    const searchLower = searchTerm.toLowerCase()
    return contact.name.toLowerCase().includes(searchLower) ||
           contact.email?.toLowerCase().includes(searchLower) ||
           contact.phone_number?.toLowerCase().includes(searchLower) ||
           contact.relationship?.toLowerCase().includes(searchLower)
  })

  const formatPhoneNumber = (phone: string) => {
    // Simple phone number formatting
    const cleaned = phone.replace(/\D/g, '')
    if (cleaned.length === 11 && cleaned.startsWith('1')) {
      return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`
    } else if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
    }
    return phone
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Contacts</h1>
            <p className="text-muted-foreground">
              Manage contacts related to your case
            </p>
          </div>
          
          {isAdmin && (
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingContact(null)}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Contact
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>
                    {editingContact ? 'Edit Contact' : 'Create New Contact'}
                  </DialogTitle>
                  <DialogDescription>
                    Add or update contact information for someone related to your case
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Full name"
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="phone_number">Phone Number</Label>
                      <Input
                        id="phone_number"
                        type="tel"
                        value={formData.phone_number}
                        onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="email@example.com"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="relationship">Relationship</Label>
                    <select
                      id="relationship"
                      value={formData.relationship}
                      onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                    >
                      <option value="">Select relationship</option>
                      <option value="Former Partner">Former Partner</option>
                      <option value="Legal Counsel">Legal Counsel</option>
                      <option value="School Official">School Official</option>
                      <option value="Family Member">Family Member</option>
                      <option value="Friend">Friend</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Additional notes about this contact..."
                      rows={3}
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="is_blocked"
                      checked={formData.is_blocked}
                      onChange={(e) => setFormData({ ...formData, is_blocked: e.target.checked })}
                      className="rounded border-gray-300"
                    />
                    <Label htmlFor="is_blocked">Block this contact</Label>
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingContact ? 'Update' : 'Create'} Contact
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search contacts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Contacts List */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading contacts...</p>
            </div>
          ) : filteredContacts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No contacts found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm 
                    ? 'Try adjusting your search terms'
                    : 'Start adding contacts related to your case'
                  }
                </p>
                {isAdmin && !searchTerm && (
                  <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Contact
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredContacts.map((contact) => (
                <Card key={contact.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <CardTitle className="text-lg flex items-center gap-2">
                            {contact.is_blocked ? (
                              <UserX className="h-5 w-5 text-red-500" />
                            ) : (
                              <User className="h-5 w-5 text-muted-foreground" />
                            )}
                            {contact.name}
                          </CardTitle>
                          {contact.is_blocked && (
                            <Badge variant="destructive">Blocked</Badge>
                          )}
                        </div>
                        
                        {contact.relationship && (
                          <Badge 
                            variant="secondary" 
                            className={relationshipColors[contact.relationship as keyof typeof relationshipColors] || relationshipColors.Other}
                          >
                            {contact.relationship}
                          </Badge>
                        )}
                      </div>
                      
                      {isAdmin && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(contact)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toggleBlocked(contact)}>
                              <UserX className="mr-2 h-4 w-4" />
                              {contact.is_blocked ? 'Unblock' : 'Block'}
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDelete(contact.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-2">
                      {contact.phone_number && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <a 
                            href={`tel:${contact.phone_number}`}
                            className="text-primary hover:underline"
                          >
                            {formatPhoneNumber(contact.phone_number)}
                          </a>
                        </div>
                      )}
                      
                      {contact.email && (
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <a 
                            href={`mailto:${contact.email}`}
                            className="text-primary hover:underline truncate"
                          >
                            {contact.email}
                          </a>
                        </div>
                      )}
                      
                      {contact.notes && (
                        <div className="mt-3">
                          <p className="text-sm text-muted-foreground line-clamp-3">
                            {contact.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}

