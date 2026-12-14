import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Repository } from '@/data/repository'
import { photoToNewCards } from '@/features/flashcards/aiCards'
import { PhotoCards } from '@/features/flashcards/PhotoCards'
import { fitSize } from '@/lib/image'

describe('cards from a photo', () => {
  it('shrinks big photos but keeps their shape', () => {
    expect(fitSize(4032, 3024, 1600)).toEqual({ width: 1600, height: 1200 })
    expect(fitSize(800, 600, 1600)).toEqual({ width: 800, height: 600 })
  })

  it('labels kept cards as AI cards from the photo', () => {
    const cards = photoToNewCards({ cards: [{ front: 'F', back: 'B', code: '1D' }, { front: 'X', back: 'Y', code: null }], keep: [true, false], deck: ' Photos::today ', name: 'IMG_1.jpg' })
    expect(cards).toEqual([{ front: 'F', back: 'B', deck: 'Photos::today', category_code: '1D', source: 'ai', source_ref: 'photo:IMG_1.jpg', extra: 'AI card from your photo "IMG_1.jpg".' }])
  })

  it('reads a photo, lets you drop a card, and saves the rest', async () => {
    localStorage.clear()
    const sent: Parameters<Repository['photoCards']>[0][] = []
    class PhotoRepo extends LocalRepository {
      override async photoCards(req: Parameters<Repository['photoCards']>[0]) {
        sent.push(req)
        return { model: 'test-model', seen: 'Handwritten notes on glycolysis', cards: [{ front: 'Rate-limiting enzyme of glycolysis?', back: 'PFK-1', code: '1D' }, { front: 'Net ATP?', back: '2', code: '1D' }] }
      }
    }
    const repo = new PhotoRepo()
    render(
      <MemoryRouter><AuthProvider><DataProvider repository={repo}>
        <PhotoCards prepare={async () => ({ mime: 'image/jpeg', data: 'QUJD', width: 10, height: 10, preview: 'data:image/jpeg;base64,QUJD' })} />
      </DataProvider></AuthProvider></MemoryRouter>,
    )
    const user = userEvent.setup()
    await user.upload(screen.getByLabelText('Choose a picture'), new File(['x'], 'notes.jpg', { type: 'image/jpeg' }))
    expect(await screen.findByAltText('Your photo')).toBeInTheDocument()
    await user.type(screen.getByLabelText(/What is it/), 'glycolysis notes')
    await user.click(screen.getByRole('button', { name: 'Write cards' }))
    expect(await screen.findByText(/Saw: Handwritten notes on glycolysis/)).toBeInTheDocument()
    expect(sent[0]).toEqual({ image: { mime: 'image/jpeg', data: 'QUJD' }, count: 12, note: 'glycolysis notes' })
    await user.click(screen.getByRole('button', { name: /Net ATP/ }))
    await user.click(screen.getByRole('button', { name: 'Save 1 card' }))
    expect(await screen.findByText(/Saved 1 card to "Photos::/)).toBeInTheDocument()
    const cards = await repo.listFlashcards()
    expect(cards).toHaveLength(1)
    expect(cards[0]).toMatchObject({ front: 'Rate-limiting enzyme of glycolysis?', source: 'ai', source_ref: 'photo:notes.jpg' })
  })
})
