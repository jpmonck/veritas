'use client'

import { useParams } from 'next/navigation'
import { CommunityGroup } from '@/components/community-group'

export default function GroupPage() {
  const params = useParams<{ id: string }>()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  if (!id) return null
  return <CommunityGroup id={id} />
}
