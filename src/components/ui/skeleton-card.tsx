import { cn } from '@/lib/utils'

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse rounded-2xl bg-surface/40 border border-cyan-400/5 overflow-hidden', className)}>
      <div className="aspect-square bg-gradient-to-br from-cyan-400/5 via-cyan-400/10 to-cyan-400/5" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-3/4 rounded bg-cyan-400/10" />
        <div className="h-2 w-1/2 rounded bg-cyan-400/5" />
        <div className="h-2 w-full rounded bg-cyan-400/5" />
      </div>
    </div>
  )
}

export function SkeletonRow({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse flex items-center gap-4 rounded-xl bg-surface/30 border border-cyan-400/5 p-4', className)}>
      <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-cyan-400/10 to-cyan-400/5 shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-1/3 rounded bg-cyan-400/10" />
        <div className="h-2 w-1/2 rounded bg-cyan-400/5" />
      </div>
    </div>
  )
}

export function SkeletonGrid({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div className={cn('grid md:grid-cols-2 lg:grid-cols-3 gap-4', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}
