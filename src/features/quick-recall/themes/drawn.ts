/** Does this side of a card hold a molecule (~), a formula ($), an optics drawing (@) or a spot in a blank diagram (#)? See Content. */
export const isDrawn = (s: string) => /^#|(^|\+ |^\d |\+ \d )[~$@]/.test(s)
