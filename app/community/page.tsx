import type { Metadata } from "next"
import { CommunityHub } from "@/components/community-hub"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Community — Veritas ex omnia",
  description:
    "Forums, study groups, and events for readers studying Scripture together.",
  path: "/community",
})

export default function CommunityPage() {
  return <CommunityHub />
}
