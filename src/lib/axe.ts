import axe from 'axe-core'

/**
 * Scansione axe (WCAG 2.2 A e AA, più le best practice) di ciò che è nel documento.
 * Restituisce gli id delle regole violate, così un test fallito dice subito cosa non va.
 * Il contrasto dei colori è escluso: jsdom non calcola gli stili, si misura a parte (tasks.md 5.4).
 */
export async function axeViolations(context: Element = document.body): Promise<string[]> {
  const { violations } = await axe.run(context, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
    rules: { 'color-contrast': { enabled: false } },
  })
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
}
