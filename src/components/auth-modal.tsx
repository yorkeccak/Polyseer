'use client'

import type { AuthModalProps } from '@/components/auth-modal-content'
import { lazyDialog } from '@/components/lazy-dialog'

const LazyAuthModal = lazyDialog<AuthModalProps>(() => import('@/components/auth-modal-content'))

/** Valyu sign-in dialog. Renders nothing in self-hosted mode (the default). */
export function AuthModal(props: AuthModalProps) {
  if (process.env.NEXT_PUBLIC_APP_MODE === 'self-hosted') return null
  return <LazyAuthModal {...props} />
}
