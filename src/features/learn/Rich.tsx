import { MathText } from '@/features/notebooks/MathText'

/** Text between the bold parts: *italic* (Latin and Greek roots, emphasis) and $math$. */
export function Plain({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*([^*\s](?:[^*]*[^*\s])?)\*/g).map((part, i) =>
        i % 2 ? <em key={i}><MathText text={part} /></em> : part ? <MathText key={i} text={part} /> : null,
      )}
    </>
  )
}

/** Lesson text: **bold**, *italic* and $math$. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 ? (
          <strong key={i} className="font-semibold text-ink">
            <MathText text={part} />
          </strong>
        ) : part ? (
          <Plain key={i} text={part} />
        ) : null,
      )}
    </>
  )
}
