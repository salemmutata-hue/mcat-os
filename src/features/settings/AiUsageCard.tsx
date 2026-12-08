import { Sparkles } from 'lucide-react'
import { Alert, Card, CardBody, CardHeader, Stat } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { estimateCost } from './aiCost'

function startOfMonthIso() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString()
}

/** This month's AI calls, tokens and estimated cost, from the server's own log. */
export function AiUsageCard() {
  const since = startOfMonthIso()
  const q = useRepoQuery(`ai-usage:${since}`, (r) => r.listAiUsage({ since }))
  const rows = q.data ?? []
  const cost = estimateCost(rows)
  const tokens = rows.reduce((n, r) => n + r.input_tokens + r.output_tokens, 0)
  return (
    <Card>
      <CardHeader title="AI usage this month" icon={<Sparkles className="size-4" />} description="Gemini calls made for you, from the server log" />
      <CardBody className="grid grid-cols-3 gap-3 pt-0">
        {q.error ? (
          <Alert tone="error" className="col-span-3">{q.error.message}</Alert>
        ) : (
          <>
            <Stat label="Calls" value={rows.length || null} emptyHint="None yet" />
            <Stat label="Tokens" value={tokens ? tokens.toLocaleString() : null} emptyHint="—" />
            <Stat label="Est. cost" value={rows.length ? (cost == null ? 'Unknown' : `$${cost < 0.01 ? cost.toFixed(4) : cost.toFixed(2)}`) : null} emptyHint="$0" />
            <p className="col-span-3 text-xs text-muted">
              Estimate from token counts and Google's list prices. Your actual bill is in Google AI Studio → Spend; your prepaid balance and spend cap limit the real total.
            </p>
          </>
        )}
      </CardBody>
    </Card>
  )
}
