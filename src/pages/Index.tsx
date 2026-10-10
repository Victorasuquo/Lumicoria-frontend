import React from 'react';
import OutcomeLanding from '@/components/OutcomeLanding';
import { SEO } from '@/components/SEO';
import { KEYWORDS } from '@/lib/seo';

const Index = () => (
  <>
    <SEO
      title="Give AI the work"
      description="Lumicoria gives individuals, professionals, builders, and teams AI workers that can research, analyze, create, organize, and automate real work."
      canonical="/"
      keywords={[...KEYWORDS.byPage.home, 'AI workers', 'AI workspace', 'AI workflow automation', 'delegated work']}
    />
    <OutcomeLanding />
  </>
);

export default Index;
