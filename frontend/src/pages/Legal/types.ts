export type LegalSection = {
  /** Anchor id, so other pages can link to a section (/terms#conduct). */
  id: string
  title: string
  paragraphs?: string[]
  items?: string[]
  /** Text after the list. */
  after?: string
  /** A page the section points to, shown as a link under it. */
  link?: { label: string; to: string }
}

export type LegalDoc = {
  eyebrow: string
  title: string
  intro: string
  updated: string
  sections: LegalSection[]
}
