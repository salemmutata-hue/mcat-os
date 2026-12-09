import { PageHeader } from '@/components/ui'
import { todayKey } from '@/lib/dates'
import { Milestones } from './Milestones'

/** Goals & Milestones: dated goals with countdowns (the same list as on the Study Planner). */
export function GoalsPage() {
  return (
    <>
      <PageHeader title="Goals & Milestones" description="Full-length dates, when you want content review done, and the scores you are aiming for, each with a countdown. They also show on the Study Planner month view and the Dashboard." />
      <Milestones today={todayKey()} />
    </>
  )
}
