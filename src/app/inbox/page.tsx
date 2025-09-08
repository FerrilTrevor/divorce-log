'use client'

import { useState, useCallback, useRef } from 'react'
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
  DialogTitle 
} from '@/components/ui/dialog'
import { useAuth } from '@/contexts/AuthContext'
import { 
  validateFile, 
  processFileForUpload, 
  mockUploadFile, 
  formatFileSize, 
  getFileCategory,
  generateUniqueFilename
} from '@/lib/file-utils'
import { toast } from 'sonner'
import { 
  Upload, 
  File, 
  Image, 
  FileText, 
  Music, 
  Video, 
  X, 
  Check, 
  AlertCircle,
  Hash,
  Shield,
  Calendar,
  Tag
} from 'lucide-react'

interface UploadedFile {
  id: string
  file: File
  processedFile?: File
  hash?: string
  metadata?: any
  isExifStripped?: boolean
  status: 'pending' | 'processing' | 'completed' | 'error'
  error?: string
  uploadPath?: string
  uploadUrl?: string
  description?: string
  tags?: string[]
}

const getFileIcon = (category: string) => {
  switch (category) {
    case 'image': return <Image className="h-8 w-8" />
    case 'document': return <FileText className="h-8 w-8" />
    case 'audio': return <Music className="h-8 w-8" />
    case 'video': return <Video className="h-8 w-8" />
    default: return <File className="h-8 w-8" />
  }
}

export default function InboxPage() {
  const { isAdmin } = useAuth()
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback((selectedFiles: FileList | null) => {
    if (!selectedFiles || !isAdmin) return

    Array.from(selectedFiles).forEach(file => {
      const validation = validateFile(file)
      
      if (!validation.valid) {
        toast.error(`${file.name}: ${validation.error}`)
        return
      }

      const uploadedFile: UploadedFile = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        file,
        status: 'pending'
      }

      setFiles(prev => [...prev, uploadedFile])
      processFile(uploadedFile)
    })
  }, [isAdmin])

  const processFile = async (uploadedFile: UploadedFile) => {
    try {
      // Update status to processing
      setFiles(prev => prev.map(f => 
        f.id === uploadedFile.id 
          ? { ...f, status: 'processing' }
          : f
      ))

      // Process file (strip EXIF and compute hash)
      const processed = await processFileForUpload(uploadedFile.file)
      
      // Generate unique filename
      const uniqueFilename = generateUniqueFilename(uploadedFile.file.name)
      
      // Mock upload to storage
      const uploadResult = await mockUploadFile(processed.processedFile, uniqueFilename)

      // Update file with processed data
      setFiles(prev => prev.map(f => 
        f.id === uploadedFile.id 
          ? { 
              ...f, 
              processedFile: processed.processedFile,
              hash: processed.hash,
              metadata: processed.metadata,
              isExifStripped: processed.isExifStripped,
              uploadPath: uploadResult.path,
              uploadUrl: uploadResult.url,
              status: 'completed'
            }
          : f
      ))

      toast.success(`${uploadedFile.file.name} uploaded successfully`)
    } catch (error) {
      console.error('File processing error:', error)
      
      setFiles(prev => prev.map(f => 
        f.id === uploadedFile.id 
          ? { 
              ...f, 
              status: 'error',
              error: error instanceof Error ? error.message : 'Unknown error'
            }
          : f
      ))

      toast.error(`Failed to process ${uploadedFile.file.name}`)
    }
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    handleFileSelect(e.dataTransfer.files)
  }, [handleFileSelect])

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id))
  }

  const retryFile = (id: string) => {
    const file = files.find(f => f.id === id)
    if (file) {
      processFile(file)
    }
  }

  const showFileDetails = (file: UploadedFile) => {
    setSelectedFile(file)
    setIsDetailsDialogOpen(true)
  }

  const updateFileMetadata = (id: string, description: string, tags: string[]) => {
    setFiles(prev => prev.map(f => 
      f.id === id 
        ? { ...f, description, tags }
        : f
    ))
    toast.success('File metadata updated')
  }

  const completedFiles = files.filter(f => f.status === 'completed')
  const processingFiles = files.filter(f => f.status === 'processing')
  const errorFiles = files.filter(f => f.status === 'error')

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Inbox</h1>
          <p className="text-muted-foreground">
            Upload and manage evidence files for your case
          </p>
        </div>

        {/* Upload Area */}
        {isAdmin && (
          <Card>
            <CardHeader>
              <CardTitle>Upload Evidence</CardTitle>
              <CardDescription>
                Drag and drop files or click to select. EXIF data will be automatically stripped from images.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  isDragOver 
                    ? 'border-primary bg-primary/5' 
                    : 'border-muted-foreground/25 hover:border-muted-foreground/50'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Drop files here</h3>
                <p className="text-muted-foreground mb-4">
                  Supports images, documents, audio, and video files up to 50MB
                </p>
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                >
                  Choose Files
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,application/pdf,text/*,audio/*,video/*,.doc,.docx"
                  onChange={(e) => handleFileSelect(e.target.files)}
                  className="hidden"
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upload Progress */}
        {(processingFiles.length > 0 || errorFiles.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle>Upload Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {processingFiles.map(file => (
                  <div key={file.id} className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent"></div>
                    <div className="flex-1">
                      <p className="font-medium">{file.file.name}</p>
                      <p className="text-sm text-muted-foreground">Processing...</p>
                    </div>
                  </div>
                ))}
                
                {errorFiles.map(file => (
                  <div key={file.id} className="flex items-center space-x-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <AlertCircle className="h-6 w-6 text-red-500" />
                    <div className="flex-1">
                      <p className="font-medium">{file.file.name}</p>
                      <p className="text-sm text-red-600 dark:text-red-400">{file.error}</p>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => retryFile(file.id)}
                    >
                      Retry
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => removeFile(file.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Uploaded Files */}
        {completedFiles.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Evidence Files ({completedFiles.length})</CardTitle>
              <CardDescription>
                Successfully uploaded and processed files
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {completedFiles.map(file => (
                  <Card key={file.id} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4" onClick={() => showFileDetails(file)}>
                      <div className="flex items-start space-x-3">
                        <div className="text-muted-foreground">
                          {getFileIcon(getFileCategory(file.file.type))}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{file.file.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {formatFileSize(file.file.size)}
                          </p>
                          
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="secondary" className="text-xs">
                              <Check className="h-3 w-3 mr-1" />
                              Processed
                            </Badge>
                            {file.isExifStripped && (
                              <Badge variant="secondary" className="text-xs">
                                <Shield className="h-3 w-3 mr-1" />
                                EXIF Stripped
                              </Badge>
                            )}
                          </div>
                          
                          {file.description && (
                            <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                              {file.description}
                            </p>
                          )}
                        </div>
                        
                        {isAdmin && (
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              removeFile(file.id)
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {files.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Upload className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No files uploaded yet</h3>
              <p className="text-muted-foreground mb-6">
                Start uploading evidence files to build your case documentation
              </p>
              {isAdmin && (
                <Button onClick={() => fileInputRef.current?.click()}>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload First File
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* File Details Dialog */}
        <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>File Details</DialogTitle>
              <DialogDescription>
                View and edit file information
              </DialogDescription>
            </DialogHeader>
            
            {selectedFile && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Filename</Label>
                    <p className="text-sm font-mono bg-muted p-2 rounded">
                      {selectedFile.file.name}
                    </p>
                  </div>
                  <div>
                    <Label>File Size</Label>
                    <p className="text-sm bg-muted p-2 rounded">
                      {formatFileSize(selectedFile.file.size)}
                    </p>
                  </div>
                  <div>
                    <Label>File Type</Label>
                    <p className="text-sm bg-muted p-2 rounded">
                      {selectedFile.file.type}
                    </p>
                  </div>
                  <div>
                    <Label>Upload Date</Label>
                    <p className="text-sm bg-muted p-2 rounded">
                      <Calendar className="h-4 w-4 inline mr-1" />
                      {new Date().toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                {selectedFile.hash && (
                  <div>
                    <Label>SHA-256 Hash</Label>
                    <p className="text-xs font-mono bg-muted p-2 rounded break-all">
                      <Hash className="h-4 w-4 inline mr-1" />
                      {selectedFile.hash}
                    </p>
                  </div>
                )}
                
                <div className="flex gap-2">
                  {selectedFile.isExifStripped && (
                    <Badge variant="secondary">
                      <Shield className="h-3 w-3 mr-1" />
                      EXIF Stripped
                    </Badge>
                  )}
                  <Badge variant="secondary">
                    <Check className="h-3 w-3 mr-1" />
                    Processed
                  </Badge>
                </div>
                
                {isAdmin && (
                  <>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Add a description for this evidence file..."
                        value={selectedFile.description || ''}
                        onChange={(e) => {
                          setSelectedFile({
                            ...selectedFile,
                            description: e.target.value
                          })
                        }}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="tags">Tags</Label>
                      <Input
                        id="tags"
                        placeholder="evidence, photo, document (comma separated)"
                        value={selectedFile.tags?.join(', ') || ''}
                        onChange={(e) => {
                          const tags = e.target.value.split(',').map(tag => tag.trim()).filter(Boolean)
                          setSelectedFile({
                            ...selectedFile,
                            tags
                          })
                        }}
                      />
                    </div>
                    
                    <div className="flex justify-end space-x-2">
                      <Button 
                        variant="outline" 
                        onClick={() => setIsDetailsDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button 
                        onClick={() => {
                          updateFileMetadata(
                            selectedFile.id, 
                            selectedFile.description || '', 
                            selectedFile.tags || []
                          )
                          setIsDetailsDialogOpen(false)
                        }}
                      >
                        Save Changes
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  )
}

