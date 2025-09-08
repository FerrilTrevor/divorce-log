// Mock data service for development when Supabase is not configured
import { Database } from '@/types/database'

type Incident = Database['public']['Tables']['incidents']['Row']
type Contact = Database['public']['Tables']['contacts']['Row']
type Evidence = Database['public']['Tables']['evidence']['Row']
type Message = Database['public']['Tables']['messages']['Row']
type Expense = Database['public']['Tables']['expenses']['Row']

// Mock incidents data
export const mockIncidents: Incident[] = [
  {
    id: '1',
    family_id: 'mock-family-id',
    title: 'Missed Pickup',
    description: 'Failed to pick up children at scheduled time without notice. This was the third time this month.',
    incident_date: '2024-01-15T15:00:00Z',
    location: 'School parking lot',
    severity: 4,
    tags: ['custody', 'violation', 'children'],
    is_court_relevant: true,
    status: 'documented',
    created_at: '2024-01-15T15:30:00Z',
    updated_at: '2024-01-15T15:30:00Z',
    created_by: 'mock-user-id'
  },
  {
    id: '2',
    family_id: 'mock-family-id',
    title: 'Inappropriate Communication',
    description: 'Sent hostile and threatening messages during child exchange. Used inappropriate language in front of children.',
    incident_date: '2024-01-20T18:30:00Z',
    location: 'Text messages',
    severity: 5,
    tags: ['communication', 'hostile', 'threats'],
    is_court_relevant: true,
    status: 'reported',
    created_at: '2024-01-20T19:00:00Z',
    updated_at: '2024-01-20T19:00:00Z',
    created_by: 'mock-user-id'
  },
  {
    id: '3',
    family_id: 'mock-family-id',
    title: 'Late Child Support Payment',
    description: 'Child support payment was 2 weeks late without prior notification.',
    incident_date: '2024-01-05T00:00:00Z',
    location: 'Financial records',
    severity: 3,
    tags: ['financial', 'support', 'late'],
    is_court_relevant: true,
    status: 'resolved',
    created_at: '2024-01-05T10:00:00Z',
    updated_at: '2024-01-19T14:00:00Z',
    created_by: 'mock-user-id'
  }
]

// Mock contacts data
export const mockContacts: Contact[] = [
  {
    id: '1',
    family_id: 'mock-family-id',
    name: 'Ex-Spouse',
    phone_number: '+1234567890',
    email: 'ex@example.com',
    relationship: 'Former Partner',
    notes: 'Primary contact for custody arrangements. Often unresponsive to messages.',
    is_blocked: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    created_by: 'mock-user-id'
  },
  {
    id: '2',
    family_id: 'mock-family-id',
    name: 'Attorney Smith',
    phone_number: '+1987654321',
    email: 'attorney@lawfirm.com',
    relationship: 'Legal Counsel',
    notes: 'Family law attorney representing me in the divorce proceedings.',
    is_blocked: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    created_by: 'mock-user-id'
  },
  {
    id: '3',
    family_id: 'mock-family-id',
    name: 'School Principal',
    phone_number: '+1555123456',
    email: 'principal@school.edu',
    relationship: 'School Official',
    notes: 'Principal at children\'s school. Witness to pickup incidents.',
    is_blocked: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    created_by: 'mock-user-id'
  }
]

// Mock evidence data
export const mockEvidence: Evidence[] = [
  {
    id: '1',
    family_id: 'mock-family-id',
    filename: 'evidence_001.pdf',
    original_filename: 'court_document.pdf',
    file_path: 'evidence/evidence_001.pdf',
    file_size: 1024000,
    mime_type: 'application/pdf',
    sha256_hash: 'a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456',
    metadata: { pages: 5, created_date: '2024-01-15' },
    description: 'Court filing document for custody modification',
    tags: ['court', 'filing', 'custody'],
    is_exif_stripped: false,
    uploaded_at: '2024-01-15T16:00:00Z',
    uploaded_by: 'mock-user-id'
  }
]

// Mock messages data
export const mockMessages: Message[] = [
  {
    id: '1',
    family_id: 'mock-family-id',
    contact_id: '1',
    phone_number: '+1234567890',
    message_type: 'incoming',
    body_original: 'I\'m not bringing the kids today',
    body_final: 'I\'m not bringing the kids today',
    sent_at: '2024-01-15T14:45:00Z',
    received_at: '2024-01-15T14:45:00Z',
    thread_id: 'thread_1',
    is_read: true,
    tags: ['custody', 'violation'],
    search_vector: null,
    metadata: { platform: 'SMS' },
    created_at: '2024-01-15T14:45:00Z',
    imported_by: 'mock-user-id'
  }
]

// Mock expenses data
export const mockExpenses: Expense[] = [
  {
    id: '1',
    family_id: 'mock-family-id',
    description: 'Attorney consultation',
    amount: 350.00,
    category: 'Legal',
    expense_date: '2024-01-10',
    receipt_evidence_id: '1',
    is_reimbursable: false,
    is_court_relevant: true,
    tags: ['legal', 'consultation'],
    notes: 'Initial consultation regarding custody modification',
    created_at: '2024-01-10T17:00:00Z',
    updated_at: '2024-01-10T17:00:00Z',
    created_by: 'mock-user-id'
  }
]

// Mock API functions
export class MockDataService {
  // Incidents
  static async getIncidents(): Promise<Incident[]> {
    return new Promise(resolve => {
      setTimeout(() => resolve([...mockIncidents]), 100)
    })
  }

  static async getIncident(id: string): Promise<Incident | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        const incident = mockIncidents.find(i => i.id === id)
        resolve(incident || null)
      }, 100)
    })
  }

  static async createIncident(incident: Omit<Incident, 'id' | 'created_at' | 'updated_at'>): Promise<Incident> {
    return new Promise(resolve => {
      setTimeout(() => {
        const newIncident: Incident = {
          ...incident,
          id: Date.now().toString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
        mockIncidents.unshift(newIncident)
        resolve(newIncident)
      }, 200)
    })
  }

  static async updateIncident(id: string, updates: Partial<Incident>): Promise<Incident | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        const index = mockIncidents.findIndex(i => i.id === id)
        if (index === -1) {
          resolve(null)
          return
        }
        
        mockIncidents[index] = {
          ...mockIncidents[index],
          ...updates,
          updated_at: new Date().toISOString()
        }
        resolve(mockIncidents[index])
      }, 200)
    })
  }

  static async deleteIncident(id: string): Promise<boolean> {
    return new Promise(resolve => {
      setTimeout(() => {
        const index = mockIncidents.findIndex(i => i.id === id)
        if (index === -1) {
          resolve(false)
          return
        }
        
        mockIncidents.splice(index, 1)
        resolve(true)
      }, 200)
    })
  }

  // Contacts
  static async getContacts(): Promise<Contact[]> {
    return new Promise(resolve => {
      setTimeout(() => resolve([...mockContacts]), 100)
    })
  }

  static async getContact(id: string): Promise<Contact | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        const contact = mockContacts.find(c => c.id === id)
        resolve(contact || null)
      }, 100)
    })
  }

  static async createContact(contact: Omit<Contact, 'id' | 'created_at' | 'updated_at'>): Promise<Contact> {
    return new Promise(resolve => {
      setTimeout(() => {
        const newContact: Contact = {
          ...contact,
          id: Date.now().toString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
        mockContacts.unshift(newContact)
        resolve(newContact)
      }, 200)
    })
  }

  static async updateContact(id: string, updates: Partial<Contact>): Promise<Contact | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        const index = mockContacts.findIndex(c => c.id === id)
        if (index === -1) {
          resolve(null)
          return
        }
        
        mockContacts[index] = {
          ...mockContacts[index],
          ...updates,
          updated_at: new Date().toISOString()
        }
        resolve(mockContacts[index])
      }, 200)
    })
  }

  // Evidence
  static async getEvidence(): Promise<Evidence[]> {
    return new Promise(resolve => {
      setTimeout(() => resolve([...mockEvidence]), 100)
    })
  }

  static async getEvidenceItem(id: string): Promise<Evidence | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        const evidence = mockEvidence.find(e => e.id === id)
        resolve(evidence || null)
      }, 100)
    })
  }

  static async createEvidence(evidence: Omit<Evidence, 'id' | 'uploaded_at'>): Promise<Evidence> {
    return new Promise(resolve => {
      setTimeout(() => {
        const newEvidence: Evidence = {
          ...evidence,
          id: Date.now().toString(),
          uploaded_at: new Date().toISOString()
        }
        mockEvidence.unshift(newEvidence)
        resolve(newEvidence)
      }, 200)
    })
  }

  static async updateEvidence(id: string, updates: Partial<Evidence>): Promise<Evidence | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        const index = mockEvidence.findIndex(e => e.id === id)
        if (index === -1) {
          resolve(null)
          return
        }
        
        mockEvidence[index] = {
          ...mockEvidence[index],
          ...updates
        }
        resolve(mockEvidence[index])
      }, 200)
    })
  }

  static async deleteEvidence(id: string): Promise<boolean> {
    return new Promise(resolve => {
      setTimeout(() => {
        const index = mockEvidence.findIndex(e => e.id === id)
        if (index === -1) {
          resolve(false)
          return
        }
        
        mockEvidence.splice(index, 1)
        resolve(true)
      }, 200)
    })
  }


  // Messages
  static async getMessages(): Promise<Message[]> {
    return new Promise(resolve => {
      setTimeout(() => resolve([...mockMessages]), 100)
    })
  }

  static async getMessage(id: string): Promise<Message | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        const message = mockMessages.find(m => m.id === id)
        resolve(message || null)
      }, 100)
    })
  }

  static async createMessage(message: Omit<Message, 'id' | 'created_at'>): Promise<Message> {
    return new Promise(resolve => {
      setTimeout(() => {
        const newMessage: Message = {
          ...message,
          id: Date.now().toString(),
          created_at: new Date().toISOString()
        }
        mockMessages.unshift(newMessage)
        resolve(newMessage)
      }, 200)
    })
  }

  static async updateMessage(id: string, updates: Partial<Message>): Promise<Message | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        const index = mockMessages.findIndex(m => m.id === id)
        if (index === -1) {
          resolve(null)
          return
        }
        
        mockMessages[index] = {
          ...mockMessages[index],
          ...updates
        }
        resolve(mockMessages[index])
      }, 200)
    })
  }

  static async deleteMessage(id: string): Promise<boolean> {
    return new Promise(resolve => {
      setTimeout(() => {
        const index = mockMessages.findIndex(m => m.id === id)
        if (index === -1) {
          resolve(false)
          return
        }
        
        mockMessages.splice(index, 1)
        resolve(true)
      }, 200)
    })
  }

  // Expenses
  static async getExpenses(): Promise<Expense[]> {
    return new Promise(resolve => {
      setTimeout(() => resolve([...mockExpenses]), 100)
    })
  }

  static async getExpense(id: string): Promise<Expense | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        const expense = mockExpenses.find(e => e.id === id)
        resolve(expense || null)
      }, 100)
    })
  }

  static async createExpense(expense: Omit<Expense, 'id' | 'created_at'>): Promise<Expense> {
    return new Promise(resolve => {
      setTimeout(() => {
        const newExpense: Expense = {
          ...expense,
          id: Date.now().toString(),
          created_at: new Date().toISOString()
        }
        mockExpenses.unshift(newExpense)
        resolve(newExpense)
      }, 200)
    })
  }

  static async updateExpense(id: string, updates: Partial<Expense>): Promise<Expense | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        const index = mockExpenses.findIndex(e => e.id === id)
        if (index === -1) {
          resolve(null)
          return
        }
        
        mockExpenses[index] = {
          ...mockExpenses[index],
          ...updates
        }
        resolve(mockExpenses[index])
      }, 200)
    })
  }

  static async deleteExpense(id: string): Promise<boolean> {
    return new Promise(resolve => {
      setTimeout(() => {
        const index = mockExpenses.findIndex(e => e.id === id)
        if (index === -1) {
          resolve(false)
          return
        }
        
        mockExpenses.splice(index, 1)
        resolve(true)
      }, 200)
    })
  }
}

