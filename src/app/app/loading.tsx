// ============================================================
// Loading skeleton for the authenticated app layout
// Sprint 9: Polish
// ============================================================

import { SkeletonCard } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar skeleton */}
      <aside className="w-64 bg-surface border-r border-border flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="w-8 h-8 rounded-lg bg-muted/30 animate-pulse" />
          <div className="ml-2 w-24 h-4 bg-muted/30 animate-pulse rounded" />
        </div>
        <nav className="flex-1 px-3 py-4 space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 bg-muted/20 animate-pulse rounded-lg" />
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-muted/30 animate-pulse" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-20 bg-muted/30 animate-pulse rounded" />
              <div className="h-2.5 w-28 bg-muted/20 animate-pulse rounded" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main content skeleton */}
      <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto space-y-6">
        {/* Page header */}
        <div className="space-y-1">
          <div className="h-8 w-48 bg-muted/30 animate-pulse rounded-lg" />
          <div className="h-4 w-72 bg-muted/20 animate-pulse rounded" />
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>

        {/* List */}
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-muted/20 animate-pulse rounded-xl border border-border" />
          ))}
        </div>
      </main>
    </div>
  );
}
