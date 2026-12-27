export default function Skeleton({ className = 'h-11 w-full' }) {
    return <div aria-hidden="true" className={`animate-pulse motion-reduce:animate-none rounded-2xl bg-slate-200 shadow-clay-in ${className}`} />
  }