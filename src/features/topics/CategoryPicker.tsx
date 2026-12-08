import { EXAM_SECTIONS } from '@/data/catalog'
import { CARS_SKILLS, CONTENT_CATEGORIES, FOUNDATIONAL_CONCEPTS } from '@/data/curriculum'
import { cn } from '@/lib/cn'

/** Multi-select of AAMC content categories, grouped by exam section. */
export function CategoryPicker({ value, onChange }: { value: string[]; onChange(codes: string[]): void }) {
  const toggle = (code: string) => onChange(value.includes(code) ? value.filter((c) => c !== code) : [...value, code])
  return (
    <div className="max-h-72 space-y-3 overflow-y-auto rounded-lg border border-line p-3">
      {EXAM_SECTIONS.map((section) => {
        const items =
          section.id === 'cars'
            ? CARS_SKILLS.map((s) => ({ code: s.code, title: s.title }))
            : CONTENT_CATEGORIES.filter((c) => FOUNDATIONAL_CONCEPTS.find((f) => f.number === c.concept)?.section === section.id)
        return (
          <fieldset key={section.id}>
            <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{section.short}</legend>
            <div className="space-y-1">
              {items.map((c) => (
                <label key={c.code} className={cn('flex cursor-pointer items-start gap-2 rounded px-1.5 py-1 text-sm hover:bg-surface-2', value.includes(c.code) && 'bg-primary-soft')}>
                  <input type="checkbox" className="mt-1 accent-forest-700" checked={value.includes(c.code)} onChange={() => toggle(c.code)} />
                  <span>
                    <span className="font-medium text-ink">{c.code.replace('CARS-', 'CARS ')}</span> <span className="text-muted">{c.title}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )
      })}
    </div>
  )
}
