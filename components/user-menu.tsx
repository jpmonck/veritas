'use client'

import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { User, LogOut, Settings, BookOpen, Star } from 'lucide-react'
import { AuthModal } from './auth-modal'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/components/i18n-provider'

export function UserMenu() {
  const { t } = useI18n()
  const { user, loading, signOut } = useAuth()
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const router = useRouter()

  if (loading) {
    return (
      <Button variant="ghost" size="sm" disabled>
        {/* A phrasing element, because a <button> may not contain a <div>. */}
        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></span>
      </Button>
    )
  }

  if (!user) {
    return (
      <>
        <Button variant="outline" size="sm" onClick={() => setAuthModalOpen(true)}>
          <User className="h-4 w-4 mr-2" />
          {t('nav.signIn', 'Sign In')}
        </Button>
        <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      </>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-xs">
            {user.email?.[0].toUpperCase() || 'U'}
          </span>
          <span className="hidden md:inline text-xs">{user.email?.split('@')[0] || 'User'}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.email?.split('@')[0] || 'User'}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push('/word-study')}>
          <Star className="mr-2 h-4 w-4" />
          <span>{t('nav.myWordStudy', 'My word study')}</span>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <BookOpen className="mr-2 h-4 w-4" />
          <span>{t('nav.myResearch', 'My Research')}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push('/settings')}>
          <Settings className="mr-2 h-4 w-4" />
          <span>{t('nav.settings', 'Settings')}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOut()}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>{t('nav.signOut', 'Sign Out')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

