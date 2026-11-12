import type { Metadata } from 'next'

import { GoogleLoginButton } from '@/components/auth/GoogleLoginButton'
import configPromise from '@payload-config'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

export default async function Login() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (user) {
    redirect(`/account?warning=${encodeURIComponent('You are already logged in.')}`)
  }

  return (
    <main className="container flex min-h-[75vh] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>

            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Sign in to access your account, manage your orders, and track your purchases.
            </p>
          </div>

          <GoogleLoginButton />

          <div className="mt-8 border-t border-border pt-6">
            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              New to our store? Sign in with Google to create your customer account.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}

export const metadata: Metadata = {
  description: 'Login or create a customer account.',
  openGraph: {
    title: 'Login',
    url: '/login',
  },
  title: 'Login',
}
