'use client';

import React from 'react';
import SubjectSidebar from '@/components/SubjectSidebar';

export default function QuizzesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-8 lg:py-10 lg:flex lg:items-start lg:gap-10">
        <SubjectSidebar />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
