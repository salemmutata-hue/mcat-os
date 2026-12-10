import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Card, CardBody, CardHeader, Select } from '@/components/ui'
import { AI_PROVIDERS, AI_TASKS, CLAUDE_MODELS, getTaskPicks, setTaskPick, type AiPick, type AiTask } from '@/lib/aiProvider'

const encode = (p: AiPick | undefined) => (!p ? '' : p.provider === 'claude' ? `claude:${p.claude_model ?? 'claude-sonnet-5-5'}` : p.provider)
function decode(v: string): AiPick | null {
  if (!v) return null
  if (v.startsWith('claude:')) return { provider: 'claude', claude_model: v.slice(7) as AiPick['claude_model'] }
  return { provider: v as AiPick['provider'] }
}

/** Pick a company and model for each kind of AI work, e.g. a cheap one for reading books and the strongest for teaching. */
export function AiPerTaskCard() {
  const [picks, setPicks] = useState(getTaskPicks)

  function change(task: AiTask, v: string) {
    setTaskPick(task, decode(v))
    setPicks(getTaskPicks())
  }

  return (
    <Card>
      <CardHeader title="AI per task" icon={<SlidersHorizontal className="size-4" />} description="Use a cheap, quick AI for simple jobs and the strongest for teaching. Saved on this device." />
      <CardBody className="space-y-3 pt-0">
        {AI_TASKS.map((t) => (
          <div key={t.id} className="grid gap-1 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center sm:gap-3">
            <label htmlFor={`ai-task-${t.id}`} className="min-w-0">
              <span className="block text-sm font-medium text-ink">{t.name}</span>
              <span className="block text-xs text-muted">{t.hint}</span>
            </label>
            <Select id={`ai-task-${t.id}`} value={encode(picks[t.id])} onChange={(e) => change(t.id, e.target.value)}>
              <option value="">Same as the main choice</option>
              {AI_PROVIDERS.filter((p) => p.id !== 'claude').map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              {CLAUDE_MODELS.map((m) => <option key={m.id} value={`claude:${m.id}`}>Claude {m.name}</option>)}
            </Select>
          </div>
        ))}
        <p className="text-xs text-muted">Each choice needs that company's key on the server (see AI provider above). Expressive voices always use Gemini.</p>
      </CardBody>
    </Card>
  )
}
