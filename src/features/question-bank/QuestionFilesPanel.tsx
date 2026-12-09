import { FileSearch, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Resource } from '@/data/types'
import { guessPublisher, publisherName } from '@/features/resources/publisher'
import { bankHolder, estimateExtractCost, findAnswerCopy, groupQuestionFiles, importWithAi, importWithReader, unreadQuestionFiles, type FileGroup } from './importFiles'

function statusBadge(r: Resource) {
  switch (r.bank_status) {
    case 'imported':
      return <Badge tone="primary">{r.bank_count} questions</Badge>
    case 'partial':
      return <Badge tone="accent">{r.bank_count} questions, some without answers</Badge>
    case 'failed':
      return <Badge tone="danger">No questions found</Badge>
    case 'paired':
      return <Badge>Answers merged</Badge>
    default:
      return <Badge>Not read yet</Badge>
  }
}

/** Says where a set's missing answers file is: in the library but unread, filed under another type, or not uploaded at all. */
function MissingAnswers({ group, resources }: { group: FileGroup; resources: Resource[] }) {
  const found = findAnswerCopy(group, resources)
  if (found.state === 'unread') {
    const why =
      found.file.text_status === 'no_text'
        ? 'it has no readable text (a scan), so only Gemini can read it'
        : found.file.text_status === 'failed' || found.file.text_status === 'unsupported'
          ? 'reading it failed'
          : "it hasn't been read yet"
    return (
      <p className="text-xs text-danger">
        Its answers file “{found.file.title}” is in your library, but {why}.{' '}
        {found.file.text_status === 'none' && 'Run Read & tag in Library, then press Read again here. No need to download it again.'}
      </p>
    )
  }
  if (found.state === 'elsewhere') {
    return (
      <p className="text-xs text-danger">
        Its answers file “{found.file.title}” is in your library but filed as “{found.file.kind.replace('_', ' ')}”. Change its type to Question bank in
        Library, then press Read again here.
      </p>
    )
  }
  return (
    <p className="text-xs text-danger">
      No answers file for this set is in your library. Download “{found.expected}” again from Drive (any copy of this set with answers works), or upload it.
    </p>
  )
}

/** Imports the questions in the user's own question files into their private bank: free reader first, Gemini only on request. */
export function QuestionFilesPanel() {
  const { repo, invalidate } = useData()
  const resourcesQ = useRepoQuery('resources', (r) => r.listResources())
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [aiConfirm, setAiConfirm] = useState<{ groups: FileGroup[]; calls: number; usd: number } | null>(null)

  const resources = resourcesQ.data ?? []
  const groups = groupQuestionFiles(resources)
  const unread = unreadQuestionFiles(resources)
  const fresh = groups.filter((g) => bankHolder(g).bank_status === 'none')
  const needAi = groups.filter((g) => bankHolder(g).bank_status === 'failed' || bankHolder(g).bank_status === 'partial')
  const total = groups.reduce((n, g) => n + bankHolder(g).bank_count, 0)
  const pairedSets = groups.filter((g) => g.answers).length
  const missing = groups.filter((g) => g.missingAnswers)
  const toDownload = missing.filter((g) => findAnswerCopy(g, resources).state === 'absent').length
  const dupCount = groups.reduce((n, g) => n + g.duplicates.length, 0)

  async function readWithReader(list: FileGroup[]) {
    setError(null)
    const problems: string[] = []
    try {
      for (let i = 0; i < list.length; i++) {
        setStep(`Reading ${list[i].questions.title} (${i + 1} of ${list.length})…`)
        try {
          await importWithReader(list[i], repo)
        } catch (e) {
          problems.push(`${list[i].questions.title}: ${e instanceof Error ? e.message : 'failed'}`)
        }
      }
    } finally {
      setStep(null)
      invalidate()
    }
    if (problems.length) setError(problems.slice(0, 5).join('\n'))
  }

  async function askAi(list: FileGroup[]) {
    setError(null)
    setStep('Working out the cost…')
    try {
      const pageSets = await Promise.all(list.map((g) => repo.listPages(g.questions.id)))
      const est = estimateExtractCost(pageSets)
      setAiConfirm({ groups: list, calls: est.calls, usd: est.usd })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the saved text.')
    } finally {
      setStep(null)
    }
  }

  async function readWithAi(list: FileGroup[]) {
    setAiConfirm(null)
    setError(null)
    try {
      for (let i = 0; i < list.length; i++) {
        const prefix = list.length > 1 ? `${list[i].questions.title} (${i + 1} of ${list.length}): ` : ''
        await importWithAi(list[i], { repo }, (s) => setStep(prefix + s))
        invalidate()
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gemini could not read the file.')
    } finally {
      setStep(null)
      invalidate()
    }
  }

  return (
    <Card className="mb-6">
      <CardHeader
        title="Questions from your files"
        description="Copies the questions in your own question files (UWorld 题目/答案, Examkrackers, practice exams…) into your private bank so you can practise them here. Only you can see them."
      />
      <CardBody className="space-y-4">
        {resourcesQ.loading && !resourcesQ.data ? (
          <Spinner label="Loading your files" />
        ) : groups.length === 0 ? (
          <EmptyState compact icon={<FileSearch className="size-5" />} title="No question files with readable text yet">
            Question files appear here once they are in your Library and read (Library → Read &amp; tag).
            {unread.length > 0 && ` ${unread.length} question file${unread.length === 1 ? ' is' : 's are'} in your Library but not read yet.`}
          </EmptyState>
        ) : (
          <>
            <p className="text-sm text-muted">
              {groups.length} question set{groups.length === 1 ? '' : 's'} · {total} questions imported so far · {pairedSets} matched with an answers file
              {missing.length > 0 && ` · ${missing.length} missing an answers file (${toDownload} to download again, ${missing.length - toDownload} already in your library)`}
              {dupCount > 0 && ` · ${dupCount} duplicate cop${dupCount === 1 ? 'y' : 'ies'} skipped`}.
              {unread.length > 0 && ` ${unread.length} more question file${unread.length === 1 ? ' has' : 's have'} no readable text yet (not read, or scanned images).`}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void readWithReader(fresh)} disabled={Boolean(step) || fresh.length === 0}>
                <FileSearch className="size-4" /> Read {fresh.length} new set{fresh.length === 1 ? '' : 's'} (free)
              </Button>
              {groups.length > fresh.length && (
                <Button variant="secondary" onClick={() => void readWithReader(groups)} disabled={Boolean(step)}>
                  Read all {groups.length} again (free)
                </Button>
              )}
              {needAi.length > 0 && (
                <Button variant="secondary" onClick={() => void askAi(needAi)} disabled={Boolean(step) || repo.kind !== 'supabase'}>
                  <Sparkles className="size-4" /> Try Gemini on {needAi.length} set{needAi.length === 1 ? '' : 's'} the reader missed
                </Button>
              )}
            </div>
            {aiConfirm && (
              <Alert tone="warning" title="Read with Gemini?">
                <p>
                  This sends the saved text of {aiConfirm.groups.length === 1 ? aiConfirm.groups[0].questions.title : `${aiConfirm.groups.length} files`} to Gemini in{' '}
                  {aiConfirm.calls} request{aiConfirm.calls === 1 ? '' : 's'}. Estimated cost at paid prices: about ${aiConfirm.usd < 0.01 ? '0.01 or less' : aiConfirm.usd.toFixed(2)} (a rough guess; Settings → AI usage shows the real total). Gemini copies the questions; it never works out answers the file doesn't give.
                </p>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" onClick={() => void readWithAi(aiConfirm.groups)}>Read with Gemini</Button>
                  <Button size="sm" variant="ghost" onClick={() => setAiConfirm(null)}>Cancel</Button>
                </div>
              </Alert>
            )}
            {step && <p className="text-sm text-muted" role="status">{step}</p>}
            {error && <Alert tone="error" className="whitespace-pre-wrap">{error}</Alert>}
            <ul className="divide-y divide-line">
              {groups.map((g) => {
                const pub = guessPublisher(g.questions)
                const holder = bankHolder(g)
                return (
                  <li key={g.key} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                    <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                      <p className="truncate text-sm font-medium text-ink">{g.questions.title}</p>
                      <p className="text-xs text-muted sm:truncate">
                        {pub ? publisherName(pub) : 'Other'}
                        {g.answers && ` · answers file: ${g.answers.title}`}
                      </p>
                      {holder.bank_error && <p className="text-xs text-muted">{holder.bank_error}</p>}
                      {g.missingAnswers && <MissingAnswers group={g} resources={resources} />}
                      {g.duplicates.length > 0 && (
                        <p className="text-xs text-muted sm:truncate">Duplicate, skipped: {g.duplicates.map((d) => d.title).join(' · ')}</p>
                      )}
                    </div>
                    {statusBadge(holder)}
                    <Button size="sm" variant="ghost" disabled={Boolean(step)} onClick={() => void readWithReader([g])}>
                      {holder.bank_status === 'none' ? 'Read' : 'Read again'}
                    </Button>
                    {(holder.bank_status === 'failed' || holder.bank_status === 'partial') && repo.kind === 'supabase' && (
                      <Button size="sm" variant="ghost" disabled={Boolean(step)} onClick={() => void askAi([g])}>Try Gemini</Button>
                    )}
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </CardBody>
    </Card>
  )
}
