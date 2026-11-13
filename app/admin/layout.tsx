import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/security/admin-auth'
import { AdminDenied } from '@/components/admin/admin-denied'

/**
 * Gate for every page under /admin.
 *
 * The check lives here so a new admin page inherits it without remembering to
 * call `requireAdmin` itself. It is not the only check: the individual admin
 * pages and the /api/admin routes call `requireAdmin` too, so a layout change
 * cannot silently open a write path.
 *
 * `requireAdmin` fails closed — an unset or empty ADMIN_USER_IDS allowlist
 * denies every caller rather than admitting everyone. The page is not rendered
 * when the check fails, because `children` is only evaluated if this layout
 * returns it.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin()

  if (!admin.ok) {
    return <AdminDenied />
  }

  return <>{children}</>
}
