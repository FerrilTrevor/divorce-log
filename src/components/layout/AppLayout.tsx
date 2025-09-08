'use client'

import { useAuth } from '@/contexts/AuthContext'
import { Navigation } from './Navigation'
import { LoadingSpinner } from '@/components/ui/loading-spinner'

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const { loading, user } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  if (!user) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Desktop Content */}
      <div className="lg:pl-64">
        <main className="flex-1">
          <div className="lg:px-8 lg:py-6 px-4 py-4 pb-20 lg:pb-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

