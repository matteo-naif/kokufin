import { describe, expect, it } from 'vitest'
import { CATEGORY_ICON, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/config/categories'

const ALL = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]

describe('categorie', () => {
  it('hanno id unici tra spese ed entrate', () => {
    const ids = ALL.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('di spesa appartengono solo a Essenziali e Piacere, mai a Risparmi', () => {
    const buckets = new Set(EXPENSE_CATEGORIES.map((c) => c.bucket))
    expect([...buckets].sort()).toEqual(['essentials', 'pleasure'])
  })

  it('hanno ognuna un\'icona, diversa da quella di tutte le altre', () => {
    const icons = ALL.map((c) => c.icon)
    expect(icons.every(Boolean)).toBe(true)
    expect(new Set(icons).size).toBe(icons.length)
  })

  it('hanno ognuna la propria icona in CATEGORY_ICON', () => {
    expect(CATEGORY_ICON.size).toBe(ALL.length)
    for (const c of ALL) expect(CATEGORY_ICON.get(c.id)).toBe(c.icon)
  })
})
