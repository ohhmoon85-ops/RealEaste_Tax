import { getPolicySnapshot } from '@/lib/policyConfig'
import AdminClient from './AdminClient'

export const dynamic = 'force-dynamic'

export default function AdminPage() {
  const snapshot = getPolicySnapshot()
  return <AdminClient snapshot={snapshot} />
}
