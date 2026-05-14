'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function WebsitePage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/admin/website/highlights');
  }, [router]);
  return null;
}
