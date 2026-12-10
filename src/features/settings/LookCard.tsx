import { Card, CardBody, CardHeader } from '@/components/ui'
import { LookPicker } from '@/components/personal/LookPicker'
import { TASK_TYPES } from '@/data/catalog'
import { cn } from '@/lib/cn'
import { COLOR_CLASS, lookOf, usePersonal } from '@/lib/personalize'

/** Pick a color and icon for each kind of task; decks, notes and notebooks have their own 🎨 buttons. */
export function LookCard() {
  const personal = usePersonal()
  return (
    <Card id="look">
      <CardHeader title="🎨 Make it yours" description="Pick a color and an icon for each kind of task. They show in the planner, calendar and week view. Decks and notes have their own 🎨 button; notebooks have it in each notebook’s settings, next to Rename. Saved to your account, so every device matches." />
      <CardBody className="pt-0">
        <ul className="grid gap-2 sm:grid-cols-2">
          {TASK_TYPES.map((t) => {
            const l = lookOf(personal, 'taskType', t.id)
            return (
              <li key={t.id} className="flex items-center gap-2 rounded-lg border border-line px-2 py-1.5">
                <span className={cn('rounded-md px-2 py-0.5 text-sm font-medium', COLOR_CLASS[l.color ?? 'primary'].chip)}>{l.icon} {t.name}</span>
                <LookPicker kind="taskType" id={t.id} label={t.name} className="ml-auto" />
              </li>
            )
          })}
        </ul>
      </CardBody>
    </Card>
  )
}
