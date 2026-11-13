import type { Metadata } from 'next';
import { Suspense } from 'react';
import { UniversalSearchInterface } from '@/components/universal-search-interface';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Universal search — Veritas ex omnia",
    description:
      "Preview of a planned search across extra-biblical texts. No extra-biblical corpus is loaded yet, so it returns no results.",
    path: "/search/cosmic",
  }),
  // Empty until the corpus is loaded, so keep crawlers away in the meantime.
  robots: { index: false, follow: false },
};

export default function CosmicSearchPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <Suspense fallback={null}>
          <Breadcrumbs />
        </Suspense>
        <UniversalSearchInterface />
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';

