import { createContext } from 'react'

/** The title above the tabs of a combined page, or null on a page of its own. PageHeader reads it so titles don't stack up. */
export const HubTitle = createContext<string | null>(null)
