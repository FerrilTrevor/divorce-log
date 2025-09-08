import CryptoJS from 'crypto-js'

// File type validation
export const ALLOWED_FILE_TYPES = {
  images: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
  documents: ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  audio: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/m4a'],
  video: ['video/mp4', 'video/avi', 'video/mov', 'video/wmv']
}

export const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB

// Validate file type and size
export function validateFile(file: File): { valid: boolean; error?: string } {
  const allAllowedTypes = [
    ...ALLOWED_FILE_TYPES.images,
    ...ALLOWED_FILE_TYPES.documents,
    ...ALLOWED_FILE_TYPES.audio,
    ...ALLOWED_FILE_TYPES.video
  ]

  if (!allAllowedTypes.includes(file.type)) {
    return { valid: false, error: 'File type not allowed' }
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File size exceeds 50MB limit' }
  }

  return { valid: true }
}

// Generate SHA-256 hash of file
export async function computeFileHash(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (event) => {
      try {
        const arrayBuffer = event.target?.result as ArrayBuffer
        const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer)
        const hash = CryptoJS.SHA256(wordArray).toString()
        resolve(hash)
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}

// Strip EXIF data from images
export async function stripExifData(file: File): Promise<File> {
  if (!ALLOWED_FILE_TYPES.images.includes(file.type)) {
    return file // Return original file if not an image
  }

  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      try {
        canvas.width = img.width
        canvas.height = img.height
        
        if (ctx) {
          ctx.drawImage(img, 0, 0)
          
          canvas.toBlob((blob) => {
            if (blob) {
              const strippedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now()
              })
              resolve(strippedFile)
            } else {
              reject(new Error('Failed to create blob from canvas'))
            }
          }, file.type, 0.95) // 95% quality to maintain good image quality
        } else {
          reject(new Error('Failed to get canvas context'))
        }
      } catch (error) {
        reject(error)
      }
    }
    
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = URL.createObjectURL(file)
  })
}

// Get file metadata
export function getFileMetadata(file: File) {
  return {
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: new Date(file.lastModified),
    extension: file.name.split('.').pop()?.toLowerCase() || ''
  }
}

// Format file size for display
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Get file type category
export function getFileCategory(mimeType: string): string {
  if (ALLOWED_FILE_TYPES.images.includes(mimeType)) return 'image'
  if (ALLOWED_FILE_TYPES.documents.includes(mimeType)) return 'document'
  if (ALLOWED_FILE_TYPES.audio.includes(mimeType)) return 'audio'
  if (ALLOWED_FILE_TYPES.video.includes(mimeType)) return 'video'
  return 'other'
}

// Generate unique filename
export function generateUniqueFilename(originalName: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8)
  const extension = originalName.split('.').pop()
  const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '')
  
  return `${nameWithoutExt}_${timestamp}_${random}.${extension}`
}

// Process file for upload (strip EXIF and compute hash)
export async function processFileForUpload(file: File): Promise<{
  processedFile: File
  hash: string
  metadata: any
  isExifStripped: boolean
}> {
  try {
    // Strip EXIF data if it's an image
    const isImage = ALLOWED_FILE_TYPES.images.includes(file.type)
    const processedFile = isImage ? await stripExifData(file) : file
    
    // Compute SHA-256 hash
    const hash = await computeFileHash(processedFile)
    
    // Get metadata
    const metadata = getFileMetadata(processedFile)
    
    return {
      processedFile,
      hash,
      metadata,
      isExifStripped: isImage
    }
  } catch (error) {
    throw new Error(`Failed to process file: ${error}`)
  }
}

// Mock file upload function (for development without Supabase Storage)
export async function mockUploadFile(file: File, path: string): Promise<{
  path: string
  url: string
}> {
  // Simulate upload delay
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))
  
  // Mock successful upload
  const mockPath = `evidence/${path}`
  const mockUrl = `https://mock-storage.example.com/${mockPath}`
  
  return {
    path: mockPath,
    url: mockUrl
  }
}

