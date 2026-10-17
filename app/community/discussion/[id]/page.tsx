'use client'

import { useParams } from 'next/navigation'
import { CommunityThread } from '@/components/community-thread'

export default function DiscussionPage() {
  const params = useParams<{ id: string }>()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  if (!id) return null
  return <CommunityThread id={id} />
}
