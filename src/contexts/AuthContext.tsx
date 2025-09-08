'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { Database } from '@/types/database'

type UserProfile = Database['public']['Tables']['users']['Row']

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
  isAdmin: boolean
  isViewerLegal: boolean
  familyId: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock data for development when Supabase is not configured
const mockProfile: UserProfile = {
  id: 'mock-user-id',
  family_id: 'mock-family-id',
  role: 'admin',
  email: 'admin@example.com',
  full_name: 'Demo Admin',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  last_login_at: new Date().toISOString(),
  is_active: true
}

const mockUser: User = {
  id: 'mock-user-id',
  email: 'admin@example.com',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  aud: 'authenticated',
  app_metadata: {},
  user_metadata: { full_name: 'Demo Admin' }
} as User

const mockSession: Session = {
  access_token: 'mock-access-token',
  refresh_token: 'mock-refresh-token',
  expires_in: 3600,
  expires_at: Date.now() / 1000 + 3600,
  token_type: 'bearer',
  user: mockUser
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // If Supabase is not configured, use mock data for development
    if (!isSupabaseConfigured || !supabase) {
      setUser(mockUser)
      setProfile(mockProfile)
      setSession(mockSession)
      setLoading(false)
      return
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchUserProfile(session.user.id)
      } else {
        setLoading(false)
      }
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      
      if (session?.user) {
        await fetchUserProfile(session.user.id)
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserProfile = async (userId: string) => {
    if (!supabase) return

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching user profile:', error)
        // If user doesn't exist in users table, create them
        if (error.code === 'PGRST116') {
          await createUserProfile(userId)
        }
      } else {
        setProfile(data)
        // Update last login
        await supabase
          .from('users')
          .update({ last_login_at: new Date().toISOString() })
          .eq('id', userId)
      }
    } catch (error) {
      console.error('Error in fetchUserProfile:', error)
    } finally {
      setLoading(false)
    }
  }

  const createUserProfile = async (userId: string) => {
    if (!supabase) return

    try {
      const { data: authUser } = await supabase.auth.getUser()
      if (!authUser.user) return

      // Check if this is the first user (admin)
      const { count } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })

      const isFirstUser = count === 0
      
      const newProfile: Database['public']['Tables']['users']['Insert'] = {
        id: userId,
        email: authUser.user.email!,
        full_name: authUser.user.user_metadata?.full_name || null,
        role: isFirstUser ? 'admin' : 'viewer_legal',
        family_id: isFirstUser ? crypto.randomUUID() : '', // Will be set by admin
        is_active: true
      }

      const { data, error } = await supabase
        .from('users')
        .insert(newProfile)
        .select()
        .single()

      if (error) {
        console.error('Error creating user profile:', error)
      } else {
        setProfile(data)
        
        // If first user (admin), create default theme
        if (isFirstUser) {
          await supabase
            .from('theme')
            .insert({
              family_id: data.family_id,
              app_title: 'Divorce Log',
              accent_color: '#3b82f6',
              font_heading: 'Inter',
              font_body: 'Inter',
              created_by: userId
            })
        }
      }
    } catch (error) {
      console.error('Error in createUserProfile:', error)
    }
  }

  const signIn = async (email: string, password: string) => {
    if (!supabase) {
      // Mock successful sign in for development
      return { error: null }
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { error }
  }

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!supabase) {
      // Mock successful sign up for development
      return { error: null }
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })
    return { error }
  }

  const signOut = async () => {
    if (!supabase) {
      // Mock sign out for development
      return
    }
    await supabase.auth.signOut()
  }

  const isAdmin = profile?.role === 'admin'
  const isViewerLegal = profile?.role === 'viewer_legal'
  const familyId = profile?.family_id || null

  const value = {
    user,
    profile,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    isAdmin,
    isViewerLegal,
    familyId,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

