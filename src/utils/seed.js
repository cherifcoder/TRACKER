// Données à zéro : installation neuve = aucune habitude, aucune saisie.
// L'utilisateur (ou le bouton ↺ Réinitialiser) repart d'un état vierge.
export function seedData() {
  return { habits: [], entries: [] }
}
