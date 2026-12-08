import { HardDrive, Library, ListPlus, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, EmptyState, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { RESOURCE_KINDS, SUBJECTS } from '@/data/catalog'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewResource, ResourceUpdate } from '@/data/types'
import { BulkAddForm } from './BulkAddForm'
import { DriveImport } from './DriveImport'
import { ResourceForm } from './ResourceForm'
import { ResourceRow } from './ResourceRow'

export function ResourcesPage() {
  const resourcesQ = useRepoQuery('resources:all', (r) => r.listResources())
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const create = useMutation((r, n: NewResource) => r.createResource(n))
  const update = useMutation((r, id: string, u: ResourceUpdate) => r.updateResource(id, u))
  const remove = useMutation((r, id: string) => r.deleteResource(id))
  const importMany = useMutation((r, items: NewResource[]) => r.importResources(items))
  const [mode, setMode] = useState<'none' | 'one' | 'many' | 'drive'>('none')
  const [query, setQuery] = useState('')
  const [topicFilter, setTopicFilter] = useState('')
  const [kindFilter, setKindFilter] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('')

  const topics = topicsQ.data ?? []
  const all = resourcesQ.data ?? []
  const q = query.trim().toLowerCase()
  const resources = all.filter(
    (r) =>
      (!q || r.title.toLowerCase().includes(q) || (r.description ?? '').toLowerCase().includes(q) || (r.folder_path ?? '').toLowerCase().includes(q)) &&
      (!topicFilter || (topicFilter === 'none' ? !r.topic_id : topicFilter === 'favorites' ? r.favorite : r.topic_id === topicFilter)) &&
      (!kindFilter || r.kind === kindFilter) &&
      (!subjectFilter || r.subject === subjectFilter),
  )

  return (
    <>
      <PageHeader
        title="Resource Library"
        description="Links to your own study materials in Google Drive, YouTube or anywhere on the web, organized by topic."
        actions={
          <>
            <Button variant="secondary" onClick={() => setMode('drive')}><HardDrive className="size-4" /> Import from Drive</Button>
            <Button variant="secondary" onClick={() => setMode('many')}><ListPlus className="size-4" /> Add several</Button>
            <Button onClick={() => setMode('one')}><Plus className="size-4" /> Add link</Button>
          </>
        }
      />
      {mode !== 'none' && (
        <Card className="mb-6">
          <CardHeader title={mode === 'one' ? 'Add a resource' : mode === 'drive' ? 'Import from Google Drive' : 'Add several links'} />
          <CardBody>
            {mode === 'drive' ? (
              <>
                <DriveImport existing={all} onClose={() => setMode('none')} onImport={(items) => importMany.run(items)} />
                {importMany.error && <Alert tone="error" className="mt-3">{importMany.error}</Alert>}
              </>
            ) : mode === 'one' ? (
              <ResourceForm topics={topics} pending={create.pending} serverError={create.error} onCancel={() => setMode('none')}
                onSave={async (r) => { const ok = Boolean(await create.run(r)); if (ok) setMode('none'); return ok }} />
            ) : (
              <BulkAddForm topics={topics} onCancel={() => setMode('none')} onSave={async (r) => Boolean(await create.run(r))} />
            )}
            {mode === 'many' && create.error && <Alert tone="error" className="mt-3">{create.error}</Alert>}
          </CardBody>
        </Card>
      )}
      {(resourcesQ.error || update.error || remove.error) && <Alert tone="error" className="mb-4">{resourcesQ.error?.message ?? update.error ?? remove.error}</Alert>}

      {all.length > 0 && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input aria-label="Search resources" placeholder="Search resources" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Select aria-label="Filter by topic" className="sm:w-56" value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)}>
            <option value="">All topics</option>
            <option value="favorites">Favorites</option>
            <option value="none">No topic</option>
            {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <Select aria-label="Filter by subject" className="sm:w-44" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
            <option value="">All subjects</option>
            {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
          <Select aria-label="Filter by type" className="sm:w-44" value={kindFilter} onChange={(e) => setKindFilter(e.target.value)}>
            <option value="">All types</option>
            {RESOURCE_KINDS.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </Select>
        </div>
      )}

      {resourcesQ.loading && !resourcesQ.data ? (
        <Spinner label="Loading resources" />
      ) : resources.length === 0 ? (
        <Card>
          <CardBody className="pt-5">
            <EmptyState icon={<Library className="size-6" />} title={all.length ? 'No resources match' : 'No resources yet'}>
              {all.length ? 'Try a different search or filter.' : (
                <>
                  Use “Import from Drive” to bring in a whole Google Drive folder at once, or paste single links with “Add link”.
                  Only the link is saved; your Drive sharing settings don't change.
                </>
              )}
            </EmptyState>
          </CardBody>
        </Card>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {resources.map((r) => (
            <ResourceRow key={r.id} resource={r} topics={topics} showTopic onUpdate={async (id, u) => Boolean(await update.run(id, u))} onDelete={(id) => remove.run(id)} />
          ))}
        </ul>
      )}
    </>
  )
}
