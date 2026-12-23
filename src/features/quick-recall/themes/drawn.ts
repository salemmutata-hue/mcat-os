/** Does this side of a card hold a molecule (~), a formula ($) or an optics drawing (@)? See Content. */
export const isDrawn = (s: string) => /(^|\+ |^\d |\+ \d )[~$@]/.test(s)
