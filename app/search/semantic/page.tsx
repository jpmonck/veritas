'use client';

import { Suspense } from 'react';
import { AdvancedSemanticSearch } from '@/components/advanced-semantic-search';
import { Breadcrumbs } from '@/components/breadcrumbs';

export default function SemanticSearchPage() {
  return (
    <div className="min-h-screen bg-background pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense fallback={null}>
          <Breadcrumbs />
        </Suspense>
        <AdvancedSemanticSearch />
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';

