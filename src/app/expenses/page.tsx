'use client'

import { useState, useEffect, useMemo } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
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
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { MockDataService } from '@/lib/mock-data'
import { Database } from '@/types/database'
import { toast } from 'sonner'
import { 
  Plus, 
  Search, 
  Filter, 
  DollarSign, 
  Receipt, 
  Calendar, 
  Tag, 
  TrendingUp, 
  TrendingDown,
  BarChart3,
  PieChart,
  FileText,
  Download,
  Eye,
  Edit,
  Trash2,
  Upload,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import { format, subDays, subMonths, startOfMonth, endOfMonth } from 'date-fns'

type Expense = Database['public']['Tables']['expenses']['Row']
type Contact = Database['public']['Tables']['contacts']['Row']

const EXPENSE_CATEGORIES = [
  'Legal',
  'Medical',
  'Childcare',
  'Transportation',
  'Housing',
  'Education',
  'Therapy',
  'Court Fees',
  'Documentation',
  'Other'
]

const CATEGORY_COLORS = {
  'Legal': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200',
  'Medical': 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200',
  'Childcare': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200',
  'Transportation': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200',
  'Housing': 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-200',
  'Education': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-200',
  'Therapy': 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-200',
  'Court Fees': 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-200',
  'Documentation': 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
  'Other': 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
}

interface ExpenseFilters {
  category?: string
  dateRange?: { start: Date; end: Date }
  isReimbursable?: boolean
  searchTerm?: string
  minAmount?: number
  maxAmount?: number
}

export default function ExpensesPage() {
  const { isAdmin } = useAuth()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<ExpenseFilters>({})
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: '',
    category: '',
    expense_date: format(new Date(), 'yyyy-MM-dd'),
    is_reimbursable: false,
    tags: '',
    notes: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [expensesData, contactsData] = await Promise.all([
        MockDataService.getExpenses(),
        MockDataService.getContacts()
      ])
      setExpenses(expensesData)
      setContacts(contactsData)
    } catch (error) {
      toast.error('Failed to load expenses')
    } finally {
      setLoading(false)
    }
  }

  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      // Category filter
      if (filters.category && expense.category !== filters.category) {
        return false
      }
      
      // Date range filter
      if (filters.dateRange) {
        const expenseDate = new Date(expense.expense_date)
        const { start, end } = filters.dateRange
        if (expenseDate < start || expenseDate > end) {
          return false
        }
      }
      
      // Reimbursable filter
      if (filters.isReimbursable !== undefined && expense.is_reimbursable !== filters.isReimbursable) {
        return false
      }
      
      // Amount range filter
      if (filters.minAmount !== undefined && expense.amount < filters.minAmount) {
        return false
      }
      if (filters.maxAmount !== undefined && expense.amount > filters.maxAmount) {
        return false
      }
      
      // Search filter
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase()
        const searchableText = [
          expense.description,
          expense.category,
          expense.notes || '',
          ...(expense.tags || [])
        ].join(' ').toLowerCase()
        
        if (!searchableText.includes(searchLower)) {
          return false
        }
      }
      
      return true
    })
  }, [expenses, filters])

  const expenseStats = useMemo(() => {
    const total = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0)
    const reimbursable = filteredExpenses
      .filter(e => e.is_reimbursable)
      .reduce((sum, expense) => sum + expense.amount, 0)
    
    const categoryTotals = filteredExpenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    }, {} as Record<string, number>)
    
    const thisMonth = filteredExpenses.filter(expense => {
      const expenseDate = new Date(expense.expense_date)
      const now = new Date()
      return expenseDate >= startOfMonth(now) && expenseDate <= endOfMonth(now)
    }).reduce((sum, expense) => sum + expense.amount, 0)
    
    return {
      total,
      reimbursable,
      nonReimbursable: total - reimbursable,
      count: filteredExpenses.length,
      categoryTotals,
      thisMonth,
      averagePerExpense: filteredExpenses.length > 0 ? total / filteredExpenses.length : 0
    }
  }, [filteredExpenses])

  const handleAddExpense = async () => {
    try {
      if (!newExpense.description || !newExpense.amount || !newExpense.category) {
        toast.error('Please fill in all required fields')
        return
      }

      const expense: Omit<Expense, 'id' | 'created_at'> = {
        family_id: 'mock-family',
        description: newExpense.description,
        amount: parseFloat(newExpense.amount),
        category: newExpense.category,
        expense_date: newExpense.expense_date,
        is_reimbursable: newExpense.is_reimbursable,
        tags: newExpense.tags ? newExpense.tags.split(',').map(tag => tag.trim()) : [],
        notes: newExpense.notes || null,
        receipt_url: null,
        contact_id: null
      }

      const createdExpense = await MockDataService.createExpense(expense)
      setExpenses(prev => [createdExpense, ...prev])
      
      // Reset form
      setNewExpense({
        description: '',
        amount: '',
        category: '',
        expense_date: format(new Date(), 'yyyy-MM-dd'),
        is_reimbursable: false,
        tags: '',
        notes: ''
      })
      
      setIsAddDialogOpen(false)
      toast.success('Expense added successfully')
    } catch (error) {
      toast.error('Failed to add expense')
    }
  }

  const handleDeleteExpense = async (id: string) => {
    try {
      await MockDataService.deleteExpense(id)
      setExpenses(prev => prev.filter(e => e.id !== id))
      toast.success('Expense deleted successfully')
    } catch (error) {
      toast.error('Failed to delete expense')
    }
  }

  const setDateRangeFilter = (days: number) => {
    const end = new Date()
    const start = subDays(end, days)
    setFilters(prev => ({ ...prev, dateRange: { start, end } }))
  }

  const setMonthFilter = (monthsAgo: number) => {
    const date = subMonths(new Date(), monthsAgo)
    const start = startOfMonth(date)
    const end = endOfMonth(date)
    setFilters(prev => ({ ...prev, dateRange: { start, end } }))
  }

  const clearFilters = () => {
    setFilters({})
  }

  const exportExpenses = () => {
    console.log('Exporting expenses:', filteredExpenses)
    toast.success('Expenses exported successfully')
  }

  const activeFiltersCount = Object.keys(filters).filter(key => {
    const value = filters[key as keyof ExpenseFilters]
    if (typeof value === 'object' && value !== null) return true
    if (typeof value === 'string') return value.length > 0
    if (typeof value === 'number') return true
    if (typeof value === 'boolean') return true
    return false
  }).length

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Expenses</h1>
            <p className="text-muted-foreground">
              Track and manage case-related expenses and receipts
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
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Filter Expenses</DialogTitle>
                  <DialogDescription>
                    Filter expenses by category, date, amount, and other criteria
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  {/* Quick Date Ranges */}
                  <div>
                    <Label className="text-base font-medium">Quick Date Ranges</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Button size="sm" variant="outline" onClick={() => setDateRangeFilter(30)}>
                        Last 30 days
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setMonthFilter(0)}>
                        This month
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setMonthFilter(1)}>
                        Last month
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setDateRangeFilter(365)}>
                        This year
                      </Button>
                    </div>
                  </div>
                  
                  {/* Category */}
                  <div>
                    <Label htmlFor="category-filter">Category</Label>
                    <Select
                      value={filters.category || ''}
                      onValueChange={(value) => setFilters(prev => ({ 
                        ...prev, 
                        category: value || undefined 
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All categories</SelectItem>
                        {EXPENSE_CATEGORIES.map(category => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Reimbursable */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="reimbursable-filter"
                      checked={filters.isReimbursable === true}
                      onCheckedChange={(checked) => setFilters(prev => ({ 
                        ...prev, 
                        isReimbursable: checked ? true : undefined 
                      }))}
                    />
                    <label htmlFor="reimbursable-filter">
                      Reimbursable expenses only
                    </label>
                  </div>
                  
                  {/* Amount Range */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor="min-amount">Min Amount</Label>
                      <Input
                        id="min-amount"
                        type="number"
                        placeholder="$0"
                        value={filters.minAmount || ''}
                        onChange={(e) => setFilters(prev => ({ 
                          ...prev, 
                          minAmount: e.target.value ? parseFloat(e.target.value) : undefined 
                        }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="max-amount">Max Amount</Label>
                      <Input
                        id="max-amount"
                        type="number"
                        placeholder="$1000"
                        value={filters.maxAmount || ''}
                        onChange={(e) => setFilters(prev => ({ 
                          ...prev, 
                          maxAmount: e.target.value ? parseFloat(e.target.value) : undefined 
                        }))}
                      />
                    </div>
                  </div>
                  
                  {/* Search */}
                  <div>
                    <Label htmlFor="search">Search</Label>
                    <Input
                      id="search"
                      placeholder="Search expenses..."
                      value={filters.searchTerm || ''}
                      onChange={(e) => setFilters(prev => ({ 
                        ...prev, 
                        searchTerm: e.target.value || undefined 
                      }))}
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
            
            <Button onClick={exportExpenses}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            
            {isAdmin && (
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Expense
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Add New Expense</DialogTitle>
                    <DialogDescription>
                      Record a new case-related expense
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="description">Description *</Label>
                      <Input
                        id="description"
                        placeholder="Attorney consultation, court filing fee, etc."
                        value={newExpense.description}
                        onChange={(e) => setNewExpense(prev => ({ 
                          ...prev, 
                          description: e.target.value 
                        }))}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="amount">Amount *</Label>
                        <Input
                          id="amount"
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={newExpense.amount}
                          onChange={(e) => setNewExpense(prev => ({ 
                            ...prev, 
                            amount: e.target.value 
                          }))}
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="category">Category *</Label>
                        <Select
                          value={newExpense.category}
                          onValueChange={(value) => setNewExpense(prev => ({ 
                            ...prev, 
                            category: value 
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {EXPENSE_CATEGORIES.map(category => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="expense-date">Date</Label>
                      <Input
                        id="expense-date"
                        type="date"
                        value={newExpense.expense_date}
                        onChange={(e) => setNewExpense(prev => ({ 
                          ...prev, 
                          expense_date: e.target.value 
                        }))}
                      />
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="is-reimbursable"
                        checked={newExpense.is_reimbursable}
                        onCheckedChange={(checked) => setNewExpense(prev => ({ 
                          ...prev, 
                          is_reimbursable: checked === true 
                        }))}
                      />
                      <label htmlFor="is-reimbursable">
                        This expense is reimbursable
                      </label>
                    </div>
                    
                    <div>
                      <Label htmlFor="tags">Tags</Label>
                      <Input
                        id="tags"
                        placeholder="legal, urgent, court (comma separated)"
                        value={newExpense.tags}
                        onChange={(e) => setNewExpense(prev => ({ 
                          ...prev, 
                          tags: e.target.value 
                        }))}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="notes">Notes</Label>
                      <Textarea
                        id="notes"
                        placeholder="Additional details about this expense..."
                        value={newExpense.notes}
                        onChange={(e) => setNewExpense(prev => ({ 
                          ...prev, 
                          notes: e.target.value 
                        }))}
                      />
                    </div>
                    
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleAddExpense}>
                        Add Expense
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-600" />
                <span className="text-sm text-muted-foreground">Total</span>
              </div>
              <div className="text-2xl font-bold">${expenseStats.total.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{expenseStats.count} expenses</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-muted-foreground">Reimbursable</span>
              </div>
              <div className="text-2xl font-bold">${expenseStats.reimbursable.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                {((expenseStats.reimbursable / expenseStats.total) * 100 || 0).toFixed(0)}% of total
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-purple-600" />
                <span className="text-sm text-muted-foreground">This Month</span>
              </div>
              <div className="text-2xl font-bold">${expenseStats.thisMonth.toFixed(2)}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-orange-600" />
                <span className="text-sm text-muted-foreground">Average</span>
              </div>
              <div className="text-2xl font-bold">${expenseStats.averagePerExpense.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">per expense</p>
            </CardContent>
          </Card>
        </div>

        {/* Category Breakdown */}
        {Object.keys(expenseStats.categoryTotals).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Category Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {Object.entries(expenseStats.categoryTotals)
                  .sort(([,a], [,b]) => b - a)
                  .map(([category, amount]) => (
                    <div key={category} className="text-center">
                      <Badge 
                        variant="secondary" 
                        className={`${CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS]} mb-2`}
                      >
                        {category}
                      </Badge>
                      <div className="font-bold">${amount.toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">
                        {((amount / expenseStats.total) * 100).toFixed(0)}%
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Expenses List */}
        <Card>
          <CardHeader>
            <CardTitle>Expenses ({filteredExpenses.length})</CardTitle>
            <CardDescription>
              {activeFiltersCount > 0 ? 'Filtered expenses' : 'All recorded expenses'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent mx-auto"></div>
                <p className="text-muted-foreground mt-2">Loading expenses...</p>
              </div>
            ) : filteredExpenses.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No expenses found</h3>
                <p className="text-muted-foreground mb-6">
                  {activeFiltersCount > 0 
                    ? 'Try adjusting your filters to see more expenses'
                    : 'Start tracking case-related expenses'
                  }
                </p>
                {activeFiltersCount > 0 ? (
                  <Button onClick={clearFilters}>
                    Clear Filters
                  </Button>
                ) : isAdmin && (
                  <Button onClick={() => setIsAddDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Expense
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredExpenses
                  .sort((a, b) => new Date(b.expense_date).getTime() - new Date(a.expense_date).getTime())
                  .map(expense => (
                    <div key={expense.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-medium">{expense.description}</h4>
                          <Badge 
                            variant="secondary" 
                            className={CATEGORY_COLORS[expense.category as keyof typeof CATEGORY_COLORS]}
                          >
                            {expense.category}
                          </Badge>
                          {expense.is_reimbursable && (
                            <Badge variant="secondary">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Reimbursable
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(expense.expense_date), 'MMM d, yyyy')}
                          </div>
                          
                          {expense.tags && expense.tags.length > 0 && (
                            <div className="flex items-center gap-1">
                              <Tag className="h-3 w-3" />
                              {expense.tags.slice(0, 2).join(', ')}
                              {expense.tags.length > 2 && '...'}
                            </div>
                          )}
                        </div>
                        
                        {expense.notes && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                            {expense.notes}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-lg font-bold">${expense.amount.toFixed(2)}</div>
                        </div>
                        
                        {isAdmin && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem>
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => handleDeleteExpense(expense.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}

