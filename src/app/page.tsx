'use client'

import { AppLayout } from '@/components/layout/AppLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { 
  FileText, 
  MessageSquare, 
  DollarSign, 
  Clock, 
  Plus,
  TrendingUp,
  AlertTriangle
} from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  const { profile, isAdmin } = useAuth()

  // Mock data - in real app, this would come from API
  const stats = {
    incidents: 12,
    messages: 156,
    expenses: 8,
    recentActivity: 5
  }

  const recentItems = [
    {
      type: 'incident',
      title: 'Missed Pickup',
      date: '2024-01-15',
      severity: 'high'
    },
    {
      type: 'message',
      title: 'New message from Ex-Spouse',
      date: '2024-01-14',
      severity: 'medium'
    },
    {
      type: 'expense',
      title: 'Attorney consultation',
      date: '2024-01-10',
      amount: '$350.00'
    }
  ]

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {profile?.full_name || 'User'}
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening with your case
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Incidents</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.incidents}</div>
              <p className="text-xs text-muted-foreground">
                +2 from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Messages</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.messages}</div>
              <p className="text-xs text-muted-foreground">
                +12 from last week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expenses</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.expenses}</div>
              <p className="text-xs text-muted-foreground">
                $2,450 total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Activity</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.recentActivity}</div>
              <p className="text-xs text-muted-foreground">
                This week
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        {isAdmin && (
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Common tasks to help you manage your case
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Button asChild variant="outline" className="h-auto p-4">
                  <Link href="/incidents" className="flex flex-col items-center space-y-2">
                    <Plus className="h-5 w-5" />
                    <span className="text-sm">New Incident</span>
                  </Link>
                </Button>
                
                <Button asChild variant="outline" className="h-auto p-4">
                  <Link href="/inbox" className="flex flex-col items-center space-y-2">
                    <FileText className="h-5 w-5" />
                    <span className="text-sm">Upload Evidence</span>
                  </Link>
                </Button>
                
                <Button asChild variant="outline" className="h-auto p-4">
                  <Link href="/messages" className="flex flex-col items-center space-y-2">
                    <MessageSquare className="h-5 w-5" />
                    <span className="text-sm">Import Messages</span>
                  </Link>
                </Button>
                
                <Button asChild variant="outline" className="h-auto p-4">
                  <Link href="/exports" className="flex flex-col items-center space-y-2">
                    <Clock className="h-5 w-5" />
                    <span className="text-sm">Generate Report</span>
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest updates to your case
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentItems.map((item, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {item.type === 'incident' && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 dark:bg-red-900">
                        <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
                      </div>
                    )}
                    {item.type === 'message' && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                        <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                    )}
                    {item.type === 'expense' && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
                        <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {item.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {item.date}
                      {item.amount && ` • ${item.amount}`}
                    </p>
                  </div>
                  {item.severity && (
                    <Badge 
                      variant={item.severity === 'high' ? 'destructive' : 'secondary'}
                    >
                      {item.severity}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}

