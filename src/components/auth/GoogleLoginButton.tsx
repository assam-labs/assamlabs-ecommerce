'use client'

import { Button } from '@/components/ui/button'
import type { User } from '@/payload-types'
import { LogOut, Package, User as UserIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

export function GoogleLoginButton() {
  const [isLoading, setIsLoading] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [imageError, setImageError] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const pathname = usePathname()
  const searchParams = useSearchParams()

  // 1. Fetch current user session on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/users/me')
        const data = await res.json()
        if (data?.user) {
          setUser(data.user)
        }
      } catch (error) {
        console.error('Error fetching user session:', error)
      } finally {
        setIsCheckingAuth(false)
      }
    }
    fetchUser()
  }, [])

  // 2. Handle clicking outside to close the dropdown menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleGoogleLogin = () => {
    setIsLoading(true)

    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    const redirectUri = `${window.location.origin}/api/auth/google/callback`

    const currentUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`

    const state = encodeURIComponent(currentUrl)

    const scope = encodeURIComponent('openid email profile')
    const responseType = 'code'

    const authUrl =
      `https://accounts.google.com/o/oauth2/v2/auth` +
      `?client_id=${clientId}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=${responseType}` +
      `&scope=${scope}` +
      `&state=${state}`

    window.location.href = authUrl
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/users/logout', { method: 'POST' })
      window.location.reload() // Reload to clear session state globally
    } catch (error) {
      console.error('Logout failed', error)
    }
  }

  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U'

  // 3. Loading State (Prevents flashing the login button while checking auth)
  if (isCheckingAuth) {
    return <div className="h-10 w-full animate-pulse rounded-md bg-muted md:w-48"></div>
  }

  // 4. LOGGED IN STATE: Show Avatar & Dropdown Menu
  if (user) {
    return (
      <div className="relative flex justify-end" ref={dropdownRef}>
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-2 rounded-full border border-border p-1 pr-3 hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          {user.googlePicture && !imageError ? (
            /* Using standard img tag to avoid Next.js domain config errors with Google Images */
            <img
              src={user.googlePicture}
              alt={user.name || 'User'}
              className="h-8 w-8 rounded-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
              {userInitial}
            </div>
          )}
          <span className="text-sm font-medium line-clamp-1 max-w-[100px]">
            {user.name?.split(' ')[0] || 'Account'}
          </span>
        </button>

        {isDropdownOpen && (
          <div className="absolute right-0 top-full mt-2 w-64 rounded-md border border-border bg-background shadow-lg z-50 overflow-hidden">
            {/* User Info Header */}
            <div className="flex flex-col p-4 border-b border-border bg-muted/30">
              <span className="text-sm font-semibold text-foreground">{user.name}</span>
              <span className="text-xs text-muted-foreground truncate">{user.email}</span>
            </div>

            {/* Nav Links */}
            <div className="flex flex-col p-2">
              <Link
                href="/account"
                className="flex items-center gap-3 rounded-sm px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                onClick={() => setIsDropdownOpen(false)}
              >
                <UserIcon className="h-4 w-4 text-muted-foreground" />
                Account Settings
              </Link>
              <Link
                href="/orders"
                className="flex items-center gap-3 rounded-sm px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                onClick={() => setIsDropdownOpen(false)}
              >
                <Package className="h-4 w-4 text-muted-foreground" />
                Order History
              </Link>
            </div>

            {/* Logout Action */}
            <div className="border-t border-border p-2">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // 5. LOGGED OUT STATE: Show standard Google Button
  return (
    <Button
      variant="outline"
      className="w-full flex items-center justify-center gap-2"
      onClick={handleGoogleLogin}
      disabled={isLoading}
      type="button"
    >
      {isLoading ? (
        <span>Connecting...</span>
      ) : (
        <>
          <svg className="h-5 w-5" aria-hidden="true" viewBox="0 0 24 24">
            <path
              d="M12.0003 4.75C13.7703 4.75 15.3553 5.36 16.6053 6.54998L20.0303 3.125C17.9502 1.19 15.2353 0 12.0003 0C7.31028 0 3.25527 2.69 1.28027 6.60998L5.27028 9.70498C6.21525 6.86002 8.87028 4.75 12.0003 4.75Z"
              fill="#EA4335"
            />
            <path
              d="M23.49 12.275C23.49 11.49 23.415 10.73 23.3 10H12V14.51H18.47C18.18 15.99 17.34 17.25 16.08 18.1L19.945 21.1C22.2 19.01 23.49 15.92 23.49 12.275Z"
              fill="#4285F4"
            />
            <path
              d="M5.26498 14.2949C5.02498 13.5699 4.88501 12.7999 4.88501 11.9999C4.88501 11.1999 5.01998 10.4299 5.26498 9.7049L1.275 6.60986C0.46 8.22986 0 10.0599 0 11.9999C0 13.9399 0.46 15.7699 1.28 17.3899L5.26498 14.2949Z"
              fill="#FBBC05"
            />
            <path
              d="M12.0004 24.0001C15.2404 24.0001 17.9654 22.935 19.9454 21.095L16.0804 18.095C15.0054 18.82 13.6204 19.245 12.0004 19.245C8.8704 19.245 6.21537 17.135 5.26537 14.29L1.27539 17.385C3.25539 21.31 7.3104 24.0001 12.0004 24.0001Z"
              fill="#34A853"
            />
          </svg>
          Continue with Google
        </>
      )}
    </Button>
  )
}
