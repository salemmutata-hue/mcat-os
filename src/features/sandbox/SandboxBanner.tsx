import { TestTubes } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useData } from '@/data/DataProvider'
import { setSandboxOn } from '@/data/sandbox'

/** Shown on every page while sandbox mode is on, so test activity is never mistaken for real study. */
export function SandboxBanner() {
  const { repo } = useData()
  if (!repo.sandbox) return null
  return (
    <div role="status" className="print:hidden flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-accent/40 bg-accent-soft px-4 py-2 text-center text-xs text-ink sm:px-6">
      <span>
        <TestTubes className="mr-1 inline size-4 align-[-3px] text-accent" aria-hidden />
        <strong>Sandbox mode:</strong> nothing you do here counts toward your real stats.
      </span>
      <span className="inline-flex gap-3">
        <Link to="/sandbox" className="font-medium text-accent underline underline-offset-2">What's kept apart</Link>
        <button onClick={() => setSandboxOn(false)} className="font-semibold text-accent underline underline-offset-2">Leave sandbox</button>
      </span>
    </div>
  )
}
