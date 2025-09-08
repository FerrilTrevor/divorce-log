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
  Filter, 
  MoreVertical, 
  Edit, 
  Trash2, 
  AlertTriangle,
  Calendar,
  MapPin,
  Tag
} from 'lucide-react'
import { format } from 'date-fns'

type Incident = Database['public']['Tables']['incidents']['Row']

const severityColors = {
  1: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  2: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  3: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  4: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  5: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
}

const severityLabels = {
  1: 'Low',
  2: 'Minor',
  3: 'Moderate',
  4: 'High',
  5: 'Critical'
}

export default function IncidentsPage() {
  const { isAdmin } = useAuth()
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingIncident, setEditingIncident] = useState<Incident | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    incident_date: '',
    location: '',
    severity: 3,
    tags: '',
    is_court_relevant: false,
    status: 'open'
  })

  useEffect(() => {
    loadIncidents()
  }, [])

  const loadIncidents = async () => {
    try {
      setLoading(true)
      const data = await MockDataService.getIncidents()
      setIncidents(data)
    } catch (error) {
      toast.error('Failed to load incidents')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const incidentData = {
        ...formData,
        family_id: 'mock-family-id',
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        created_by: 'mock-user-id'
      }

      if (editingIncident) {
        await MockDataService.updateIncident(editingIncident.id, incidentData)
        toast.success('Incident updated successfully')
      } else {
        await MockDataService.createIncident(incidentData)
        toast.success('Incident created successfully')
      }

      await loadIncidents()
      resetForm()
    } catch (error) {
      toast.error('Failed to save incident')
    }
  }

  const handleEdit = (incident: Incident) => {
    setEditingIncident(incident)
    setFormData({
      title: incident.title,
      description: incident.description || '',
      incident_date: incident.incident_date.split('T')[0],
      location: incident.location || '',
      severity: incident.severity || 3,
      tags: incident.tags?.join(', ') || '',
      is_court_relevant: incident.is_court_relevant,
      status: incident.status || 'open'
    })
    setIsCreateDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this incident?')) return
    
    try {
      await MockDataService.deleteIncident(id)
      toast.success('Incident deleted successfully')
      await loadIncidents()
    } catch (error) {
      toast.error('Failed to delete incident')
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      incident_date: '',
      location: '',
      severity: 3,
      tags: '',
      is_court_relevant: false,
      status: 'open'
    })
    setEditingIncident(null)
    setIsCreateDialogOpen(false)
  }

  const filteredIncidents = incidents.filter(incident => {
    const matchesSearch = incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         incident.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || incident.status === filterStatus
    return matchesSearch && matchesFilter
  })

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Incidents</h1>
            <p className="text-muted-foreground">
              Document and track important incidents for your case
            </p>
          </div>
          
          {isAdmin && (
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingIncident(null)}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Incident
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>
                    {editingIncident ? 'Edit Incident' : 'Create New Incident'}
                  </DialogTitle>
                  <DialogDescription>
                    Document an incident that may be relevant to your case
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Brief description of the incident"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="incident_date">Date *</Label>
                      <Input
                        id="incident_date"
                        type="date"
                        value={formData.incident_date}
                        onChange={(e) => setFormData({ ...formData, incident_date: e.target.value })}
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        placeholder="Where did this occur?"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="severity">Severity</Label>
                      <select
                        id="severity"
                        value={formData.severity}
                        onChange={(e) => setFormData({ ...formData, severity: parseInt(e.target.value) })}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                      >
                        <option value={1}>1 - Low</option>
                        <option value={2}>2 - Minor</option>
                        <option value={3}>3 - Moderate</option>
                        <option value={4}>4 - High</option>
                        <option value={5}>5 - Critical</option>
                      </select>
                    </div>
                    
                    <div>
                      <Label htmlFor="status">Status</Label>
                      <select
                        id="status"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                      >
                        <option value="open">Open</option>
                        <option value="documented">Documented</option>
                        <option value="reported">Reported</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Detailed description of what happened..."
                      rows={4}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="tags">Tags</Label>
                    <Input
                      id="tags"
                      value={formData.tags}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      placeholder="custody, violation, communication (comma separated)"
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="is_court_relevant"
                      checked={formData.is_court_relevant}
                      onChange={(e) => setFormData({ ...formData, is_court_relevant: e.target.checked })}
                      className="rounded border-gray-300"
                    />
                    <Label htmlFor="is_court_relevant">Court relevant</Label>
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={resetForm}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingIncident ? 'Update' : 'Create'} Incident
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search incidents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="mr-2 h-4 w-4" />
                Status: {filterStatus === 'all' ? 'All' : filterStatus}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setFilterStatus('all')}>
                All
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('open')}>
                Open
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('documented')}>
                Documented
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('reported')}>
                Reported
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('resolved')}>
                Resolved
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Incidents List */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading incidents...</p>
            </div>
          ) : filteredIncidents.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No incidents found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm || filterStatus !== 'all' 
                    ? 'Try adjusting your search or filters'
                    : 'Start documenting incidents for your case'
                  }
                </p>
                {isAdmin && !searchTerm && filterStatus === 'all' && (
                  <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create First Incident
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            filteredIncidents.map((incident) => (
              <Card key={incident.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg">{incident.title}</CardTitle>
                        {incident.severity && (
                          <Badge 
                            variant="secondary" 
                            className={severityColors[incident.severity as keyof typeof severityColors]}
                          >
                            {severityLabels[incident.severity as keyof typeof severityLabels]}
                          </Badge>
                        )}
                        {incident.is_court_relevant && (
                          <Badge variant="default">Court Relevant</Badge>
                        )}
                        <Badge variant="outline" className="capitalize">
                          {incident.status}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(incident.incident_date), 'MMM d, yyyy')}
                        </div>
                        {incident.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {incident.location}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {isAdmin && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(incident)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDelete(incident.id)}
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
                
                {incident.description && (
                  <CardContent>
                    <p className="text-muted-foreground mb-3">{incident.description}</p>
                    
                    {incident.tags && incident.tags.length > 0 && (
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4 text-muted-foreground" />
                        <div className="flex flex-wrap gap-1">
                          {incident.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  )
}

