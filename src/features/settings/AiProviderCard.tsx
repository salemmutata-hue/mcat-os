import { Bot } from 'lucide-react'
import { useState } from 'react'
import { Alert, Badge, Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { AI_FUNCTION_VERSION } from '@/lib/aiVersion'
import { AI_PROVIDERS, CLAUDE_MODELS, getAiProvider, getClaudeModel, setAiProvider, setClaudeModel, type AiProvider, type ClaudeModel } from '@/lib/aiProvider'
import { cn } from '@/lib/cn'

/** Choose Gemini, OpenAI or Claude for every AI feature; shows which keys the server has. */
export function AiProviderCard() {
  const [provider, setProvider] = useState<AiProvider>(getAiProvider())
  const [claude, setClaude] = useState<ClaudeModel>(getClaudeModel())
  const q = useRepoQuery('ai-status', (r) => r.aiStatus())
  const ready = q.data?.providers

  function choose(p: AiProvider) {
    setAiProvider(p)
    setProvider(p)
  }

  return (
    <Card>
      <CardHeader title="AI provider" icon={<Bot className="size-4" />} description="Used by notebooks, Read & tag and practice sets. Saved on this device." />
      <CardBody className="space-y-3 pt-0">
        {q.error && <Alert tone="error">Couldn't check the AI function: {q.error.message}</Alert>}
        {q.data && q.data.version !== undefined && (
          q.data.version === AI_FUNCTION_VERSION ? (
            <Alert tone="success">The AI function is up to date (version {AI_FUNCTION_VERSION}).</Alert>
          ) : (
            <Alert tone="warning" title="The AI function needs redeploying">
              The deployed version is {q.data.version ?? 'older than 2026-12-10'}; this app expects {AI_FUNCTION_VERSION}. In Supabase → Edge Functions → ai, paste the newest ai-edge-function.ts and deploy. Until then, the newest AI features may show errors.
            </Alert>
          )
        )}
        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="AI provider">
          {AI_PROVIDERS.map((p) => {
            const has = ready?.[p.id]
            return (
              <button
                key={p.id}
                role="radio"
                aria-checked={provider === p.id}
                onClick={() => choose(p.id)}
                className={cn('flex items-start justify-between gap-2 rounded-lg border p-3 text-left', provider === p.id ? 'border-primary bg-primary-soft' : 'border-line hover:bg-surface-2')}
              >
                <span>
                  <span className="block text-sm font-medium text-ink">{p.name}</span>
                  <span className="block text-xs text-muted">{p.id === 'claude' ? CLAUDE_MODELS.find((m) => m.id === claude)?.name : q.data?.models[p.id] ?? (q.loading ? 'Checking…' : 'Model not reported')}</span>
                </span>
                {ready && <Badge tone={has ? 'primary' : 'accent'}>{has ? 'Key set' : 'No key yet'}</Badge>}
              </button>
            )
          })}
        </div>
        {provider === 'claude' && (
          <div className="space-y-1.5" role="radiogroup" aria-label="Claude model">
            <p className="text-xs font-medium text-muted">Claude model</p>
            {CLAUDE_MODELS.map((m) => (
              <button key={m.id} type="button" role="radio" aria-checked={claude === m.id}
                onClick={() => { setClaudeModel(m.id); setClaude(m.id) }}
                className={cn('block w-full rounded-lg border px-3 py-2 text-left', claude === m.id ? 'border-primary bg-primary-soft' : 'border-line hover:bg-surface-2')}>
                <span className="text-sm font-medium text-ink">{m.name}</span>
                <span className="block text-xs text-muted">{m.note}</span>
              </button>
            ))}
          </div>
        )}
        {ready && !ready[provider] && (
          <Alert tone="warning">
            {provider === 'openai'
              ? 'The server has no OpenAI key yet, so AI features will show an error until OPENAI_API_KEY is added in Supabase → Edge Functions → Secrets.'
              : provider === 'claude'
                ? 'The server has no Claude key yet. Create one at console.anthropic.com → API keys, then add it as ANTHROPIC_API_KEY in Supabase → Edge Functions → Secrets.'
                : 'The server has no Gemini key yet (GEMINI_API_KEY in Supabase → Edge Functions → Secrets).'}
          </Alert>
        )}
        <p className="text-xs text-muted">All three answer only from your own pages and cite them. API use is billed by each company separately from ChatGPT, Gemini or Claude.ai subscriptions.</p>
      </CardBody>
    </Card>
  )
}
