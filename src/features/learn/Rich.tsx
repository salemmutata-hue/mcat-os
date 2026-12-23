import { MathText } from '@/features/notebooks/MathText'

/** Lesson text: **bold** and $math$. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 ? (
          <strong key={i} className="font-semibold text-ink">
            <MathText text={part} />
          </strong>
        ) : part ? (
          <MathText key={i} text={part} />
        ) : null,
      )}
    </>
  )
}
