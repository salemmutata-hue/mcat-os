import { useState } from 'react'
import { CheckCircle2, CircleAlert, CircleHelp, RefreshCw, Stethoscope } from 'lucide-react'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Spinner } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { AI_FUNCTION_VERSION, NOTIFY_FUNCTION_VERSION } from '@/lib/aiVersion'
import { cn } from '@/lib/cn'
import { evaluateSetup, probeColumns, type CheckState, type StepResult } from '@/lib/setupChecks'

/**
 * Settings → Setup health check: which database updates and server functions
 * this version of the app needs, and exactly what is missing.
 */
export function SetupHealthCard({ local }: { local: boolean }) {
  const [round, setRound] = useState(0)
  const dbQ = useRepoQuery(`setup-check:${round}`, (r) => r.setupCheck(probeColumns()))
  const aiQ = useRepoQuery(`setup-check:ai:${round}`, (r) => (local ? Promise.resolve(null) : r.aiStatus()))
  const notifyQ = useRepoQuery(`setup-check:notify:${round}`, (r) => r.notifyStatus())
  const [showAll, setShowAll] = useState(false)

  const header = <CardHeader title="Setup health check" icon={<Stethoscope className="size-4" />} description="Checks every database update and server function this version of MCAT OS needs, and shows exactly what's missing." />

  if (local) {
    return (
      <Card id="setup-health">
        {header}
        <CardBody className="pt-0">
          <Alert tone="info">Local mode: everything is saved in this browser, so there is nothing to set up.</Alert>
        </CardBody>
      </Card>
    )
  }

  const results = dbQ.data ? evaluateSetup(dbQ.data) : null
  const missing = results?.filter((r) => r.state === 'missing') ?? []
  const unknown = results?.filter((r) => r.state === 'unknown') ?? []
  const okCount = results?.filter((r) => r.state === 'ok').length ?? 0
  const checking = dbQ.loading || aiQ.loading || notifyQ.loading

  return (
    <Card id="setup-health">
      {header}
      <CardBody className="space-y-4 pt-0">
        {dbQ.error && <Alert tone="error" title="Couldn't check the database">{dbQ.error.message}</Alert>}
        {!results && dbQ.loading && <Spinner label="Checking the database" />}

        {results && (
          <div className={cn('flex items-center gap-3 rounded-lg border px-4 py-3', missing.length ? 'border-danger/30 bg-danger-soft' : 'border-primary/30 bg-primary-soft')}>
            {missing.length ? <CircleAlert className="size-6 shrink-0 text-danger" aria-hidden /> : <CheckCircle2 className="size-6 shrink-0 text-primary" aria-hidden />}
            <div>
              <p className="font-medium text-ink">
                {missing.length === 0
                  ? `All ${okCount} database updates are in`
                  : `${missing.length} of ${results.length} database ${missing.length === 1 ? 'update is' : 'updates are'} missing`}
              </p>
              <p className="text-xs text-muted">
                {missing.length ? 'Until they are run, these features may fail to save.' : unknown.length ? `${unknown.length} more can't be checked yet (see below).` : 'Every feature can save its data.'}
              </p>
            </div>
          </div>
        )}

        {missing.length > 0 && (
          <section aria-labelledby="setup-missing" className="space-y-2">
            <h3 id="setup-missing" className="text-sm font-medium text-ink">Run these, in this order</h3>
            <ol className="space-y-2">
              {missing.map((r, i) => <StepRow key={r.step.migration} result={r} n={i + 1} />)}
            </ol>
            <HowToRun />
          </section>
        )}

        {unknown.length > 0 && (
          <section aria-labelledby="setup-unknown" className="space-y-2">
            <h3 id="setup-unknown" className="text-sm font-medium text-ink">Can't be checked yet</h3>
            <p className="text-xs text-muted">These change rules or functions that only show up after supabase-setup-check.sql has been run.</p>
            <ul className="space-y-2">{unknown.map((r) => <StepRow key={r.step.migration} result={r} />)}</ul>
          </section>
        )}

        <section aria-labelledby="setup-functions" className="space-y-2">
          <h3 id="setup-functions" className="text-sm font-medium text-ink">Server functions</h3>
          <FunctionRow
            name="ai"
            purpose="AI Tutor, Read & tag, practice questions and every other AI feature"
            loading={aiQ.loading}
            error={aiQ.error?.message}
            deployed={aiQ.data ? aiQ.data.version ?? null : undefined}
            expected={AI_FUNCTION_VERSION}
            file="ai-edge-function.ts"
          />
          <FunctionRow
            name="notify"
            purpose="Phone reminders and study buddy nudges"
            loading={notifyQ.loading}
            error={notifyQ.error?.message}
            deployed={notifyQ.data ? notifyQ.data.version : undefined}
            expected={NOTIFY_FUNCTION_VERSION}
            file="notify-edge-function.ts"
          />
        </section>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setRound((n) => n + 1)} loading={checking}>
            <RefreshCw className="size-4" aria-hidden /> Check again
          </Button>
          {results && (
            <Button variant="ghost" size="sm" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
              {showAll ? 'Hide the full list' : `Show all ${results.length} checks`}
            </Button>
          )}
        </div>
        {showAll && results && (
          <ul className="space-y-1" aria-label="All database checks">
            {results.map((r) => (
              <li key={r.step.migration} className="flex items-start gap-2 text-sm">
                <StateIcon state={r.state} />
                <span className="min-w-0 flex-1 text-ink">{r.step.label}</span>
                <code className="hidden shrink-0 text-xs text-muted sm:inline">{r.step.file}</code>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

function StateIcon({ state }: { state: CheckState }) {
  if (state === 'ok') return <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-label="Done" />
  if (state === 'missing') return <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-label="Missing" />
  return <CircleHelp className="mt-0.5 size-4 shrink-0 text-muted" aria-label="Can't check yet" />
}

function StepRow({ result, n }: { result: StepResult; n?: number }) {
  return (
    <li className="rounded-lg border border-line bg-surface-2 px-3 py-2">
      <div className="flex flex-wrap items-center gap-2">
        {n !== undefined && <span className="flex size-5 items-center justify-center rounded-full bg-danger text-xs font-semibold text-white">{n}</span>}
        <span className="text-sm font-medium text-ink">{result.step.label}</span>
      </div>
      <p className="mt-1 text-xs text-muted">
        Run <code className="break-all rounded bg-surface px-1 py-0.5 font-medium text-ink">{result.step.file}</code>
      </p>
      {result.problems.length > 0 && (
        <ul className="mt-1 list-disc pl-5 text-xs text-muted">
          {result.problems.map((p) => <li key={p}>{p}</li>)}
        </ul>
      )}
    </li>
  )
}

function HowToRun() {
  return (
    <details className="rounded-lg border border-line px-3 py-2 text-sm">
      <summary className="cursor-pointer font-medium text-ink">How to run a database update</summary>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted">
        <li>Open the file (it's with your MCAT OS files) and copy everything in it.</li>
        <li>In Supabase, open SQL Editor → New query.</li>
        <li>Paste, press Run, and wait for "Success".</li>
        <li>Come back here and press Check again.</li>
      </ol>
      <p className="mt-2 text-xs text-muted">Every file is safe to run more than once, so running one again does no harm.</p>
    </details>
  )
}

function FunctionRow({ name, purpose, loading, error, deployed, expected, file }: { name: string; purpose: string; loading: boolean; error?: string; deployed: string | null | undefined; expected: string; file: string }) {
  const upToDate = deployed === expected
  const tone = error ? 'danger' : deployed === undefined ? 'neutral' : upToDate ? 'primary' : 'accent'
  return (
    <div className="rounded-lg border border-line px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-ink">
          <code>{name}</code> <span className="font-normal text-muted">· {purpose}</span>
        </span>
        <Badge tone={tone}>
          {loading && deployed === undefined && !error ? 'Checking…' : error ? 'Not working' : upToDate ? 'Up to date' : 'Needs redeploy'}
        </Badge>
      </div>
      {error && <p className="mt-1 text-xs text-muted">{error}</p>}
      {!error && deployed !== undefined && !upToDate && (
        <p className="mt-1 text-xs text-muted">
          Deployed version: {deployed ?? 'older than 2026-12-10'}; this app expects {expected}. In Supabase → Edge Functions → {name} → Code, paste the newest <code>{file}</code> and press Deploy.
        </p>
      )}
    </div>
  )
}
