import * as XLSX from 'xlsx'
import Papa from 'papaparse'
import { Database } from '@/types/database'

type Message = Database['public']['Tables']['messages']['Row']
type Contact = Database['public']['Tables']['contacts']['Row']

export interface ParsedMessage {
  phone_number: string
  message_type: 'incoming' | 'outgoing'
  body_original: string
  body_final: string
  sent_at: string
  received_at: string
  thread_id?: string
  metadata?: any
}

export interface ImportResult {
  success: boolean
  messages: ParsedMessage[]
  errors: string[]
  stats: {
    total: number
    imported: number
    skipped: number
    errors: number
  }
}

// Common phone number normalization
export function normalizePhoneNumber(phone: string): string {
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '')
  
  // Handle US numbers
  if (digits.length === 10) {
    return `+1${digits}`
  } else if (digits.length === 11 && digits.startsWith('1')) {
    return `+${digits}`
  } else if (digits.length > 10) {
    return `+${digits}`
  }
  
  return phone // Return original if can't normalize
}

// Parse date from various formats
export function parseMessageDate(dateStr: string): string {
  try {
    // Common formats from SMS backup apps
    const formats = [
      // SMS Backup & Restore formats
      /(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2}):(\d{2}) (AM|PM)/i,
      // ISO format
      /(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/,
      // Timestamp
      /^\d{10,13}$/
    ]
    
    // Try timestamp first
    if (/^\d{10,13}$/.test(dateStr)) {
      const timestamp = parseInt(dateStr)
      const date = new Date(timestamp < 10000000000 ? timestamp * 1000 : timestamp)
      return date.toISOString()
    }
    
    // Try MM/DD/YYYY HH:MM:SS AM/PM format
    const match = dateStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2}):(\d{2}) (AM|PM)/i)
    if (match) {
      const [, month, day, year, hour, minute, second, ampm] = match
      let hour24 = parseInt(hour)
      
      if (ampm.toUpperCase() === 'PM' && hour24 !== 12) {
        hour24 += 12
      } else if (ampm.toUpperCase() === 'AM' && hour24 === 12) {
        hour24 = 0
      }
      
      const date = new Date(
        parseInt(year),
        parseInt(month) - 1,
        parseInt(day),
        hour24,
        parseInt(minute),
        parseInt(second)
      )
      
      return date.toISOString()
    }
    
    // Fallback to Date constructor
    const date = new Date(dateStr)
    if (!isNaN(date.getTime())) {
      return date.toISOString()
    }
    
    throw new Error('Invalid date format')
  } catch (error) {
    console.warn('Failed to parse date:', dateStr, error)
    return new Date().toISOString() // Fallback to current time
  }
}

// Parse CSV file (SMS Backup & Restore format)
export async function parseCSVMessages(file: File): Promise<ImportResult> {
  return new Promise((resolve) => {
    const result: ImportResult = {
      success: false,
      messages: [],
      errors: [],
      stats: { total: 0, imported: 0, skipped: 0, errors: 0 }
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (parseResult) => {
        try {
          result.stats.total = parseResult.data.length

          parseResult.data.forEach((row: any, index: number) => {
            try {
              // Common CSV column mappings
              const phoneNumber = row.address || row.phone || row.number || row.contact
              const messageType = (row.type === '1' || row.type === 'incoming' || row.direction === 'incoming') ? 'incoming' : 'outgoing'
              const body = row.body || row.message || row.text || row.content
              const date = row.date || row.timestamp || row.time || row.sent_at
              
              if (!phoneNumber || !body || !date) {
                result.errors.push(`Row ${index + 1}: Missing required fields (phone, body, or date)`)
                result.stats.errors++
                return
              }

              const normalizedPhone = normalizePhoneNumber(phoneNumber)
              const parsedDate = parseMessageDate(date)
              
              const message: ParsedMessage = {
                phone_number: normalizedPhone,
                message_type: messageType,
                body_original: body,
                body_final: body, // Will be processed later for BIFF
                sent_at: parsedDate,
                received_at: parsedDate,
                thread_id: `thread_${normalizedPhone}`,
                metadata: {
                  source: 'csv_import',
                  original_row: index + 1,
                  import_date: new Date().toISOString()
                }
              }

              result.messages.push(message)
              result.stats.imported++
            } catch (error) {
              result.errors.push(`Row ${index + 1}: ${error}`)
              result.stats.errors++
            }
          })

          result.success = result.stats.imported > 0
          resolve(result)
        } catch (error) {
          result.errors.push(`Parse error: ${error}`)
          resolve(result)
        }
      },
      error: (error) => {
        result.errors.push(`CSV parse error: ${error.message}`)
        resolve(result)
      }
    })
  })
}

// Parse XLSX file
export async function parseXLSXMessages(file: File): Promise<ImportResult> {
  return new Promise((resolve) => {
    const result: ImportResult = {
      success: false,
      messages: [],
      errors: [],
      stats: { total: 0, imported: 0, skipped: 0, errors: 0 }
    }

    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet)

        result.stats.total = jsonData.length

        jsonData.forEach((row: any, index: number) => {
          try {
            // Similar mapping as CSV
            const phoneNumber = row.Address || row.Phone || row.Number || row.Contact
            const messageType = (row.Type === '1' || row.Type === 'incoming') ? 'incoming' : 'outgoing'
            const body = row.Body || row.Message || row.Text || row.Content
            const date = row.Date || row.Timestamp || row.Time
            
            if (!phoneNumber || !body || !date) {
              result.errors.push(`Row ${index + 1}: Missing required fields`)
              result.stats.errors++
              return
            }

            const normalizedPhone = normalizePhoneNumber(phoneNumber)
            const parsedDate = parseMessageDate(date.toString())
            
            const message: ParsedMessage = {
              phone_number: normalizedPhone,
              message_type: messageType,
              body_original: body,
              body_final: body,
              sent_at: parsedDate,
              received_at: parsedDate,
              thread_id: `thread_${normalizedPhone}`,
              metadata: {
                source: 'xlsx_import',
                original_row: index + 1,
                import_date: new Date().toISOString()
              }
            }

            result.messages.push(message)
            result.stats.imported++
          } catch (error) {
            result.errors.push(`Row ${index + 1}: ${error}`)
            result.stats.errors++
          }
        })

        result.success = result.stats.imported > 0
        resolve(result)
      } catch (error) {
        result.errors.push(`XLSX parse error: ${error}`)
        resolve(result)
      }
    }

    reader.onerror = () => {
      result.errors.push('Failed to read XLSX file')
      resolve(result)
    }

    reader.readAsArrayBuffer(file)
  })
}

// Parse TXT file (simple format)
export async function parseTXTMessages(file: File): Promise<ImportResult> {
  return new Promise((resolve) => {
    const result: ImportResult = {
      success: false,
      messages: [],
      errors: [],
      stats: { total: 0, imported: 0, skipped: 0, errors: 0 }
    }

    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string
        const lines = text.split('\n').filter(line => line.trim())
        
        result.stats.total = lines.length

        lines.forEach((line, index) => {
          try {
            // Try to parse common TXT formats
            // Format: [Date] [Phone] [Direction] Message
            const match = line.match(/\[(.*?)\]\s*\[(.*?)\]\s*\[(.*?)\]\s*(.*)/)
            
            if (match) {
              const [, date, phone, direction, body] = match
              
              const normalizedPhone = normalizePhoneNumber(phone)
              const messageType = direction.toLowerCase().includes('in') ? 'incoming' : 'outgoing'
              const parsedDate = parseMessageDate(date)
              
              const message: ParsedMessage = {
                phone_number: normalizedPhone,
                message_type: messageType,
                body_original: body.trim(),
                body_final: body.trim(),
                sent_at: parsedDate,
                received_at: parsedDate,
                thread_id: `thread_${normalizedPhone}`,
                metadata: {
                  source: 'txt_import',
                  original_line: index + 1,
                  import_date: new Date().toISOString()
                }
              }

              result.messages.push(message)
              result.stats.imported++
            } else {
              result.stats.skipped++
            }
          } catch (error) {
            result.errors.push(`Line ${index + 1}: ${error}`)
            result.stats.errors++
          }
        })

        result.success = result.stats.imported > 0
        resolve(result)
      } catch (error) {
        result.errors.push(`TXT parse error: ${error}`)
        resolve(result)
      }
    }

    reader.onerror = () => {
      result.errors.push('Failed to read TXT file')
      resolve(result)
    }

    reader.readAsText(file)
  })
}

// Main import function
export async function importMessages(file: File): Promise<ImportResult> {
  const fileType = file.type
  const fileName = file.name.toLowerCase()

  if (fileType === 'text/csv' || fileName.endsWith('.csv')) {
    return parseCSVMessages(file)
  } else if (fileType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || fileName.endsWith('.xlsx')) {
    return parseXLSXMessages(file)
  } else if (fileType === 'text/plain' || fileName.endsWith('.txt')) {
    return parseTXTMessages(file)
  } else {
    return {
      success: false,
      messages: [],
      errors: ['Unsupported file type. Please use CSV, XLSX, or TXT files.'],
      stats: { total: 0, imported: 0, skipped: 0, errors: 1 }
    }
  }
}

// Map messages to existing contacts
export function mapMessagesToContacts(messages: ParsedMessage[], contacts: Contact[]): ParsedMessage[] {
  return messages.map(message => {
    const contact = contacts.find(c => 
      c.phone_number && normalizePhoneNumber(c.phone_number) === message.phone_number
    )
    
    if (contact) {
      return {
        ...message,
        metadata: {
          ...message.metadata,
          contact_id: contact.id,
          contact_name: contact.name
        }
      }
    }
    
    return message
  })
}

// Generate search vector for full-text search (simplified)
export function generateSearchVector(message: ParsedMessage): string {
  const searchableText = [
    message.body_original,
    message.body_final,
    message.metadata?.contact_name || '',
    message.phone_number
  ].join(' ').toLowerCase()
  
  return searchableText
}

