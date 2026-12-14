/**
 * Computes a complete, collision-free list order given the user's current
 * ordered IDs and a requested (possibly partial, duplicated, or noisy) order.
 * Valid requested IDs appear first in their requested order (deduped), followed
 * by any remaining owned IDs in their previous relative order.
 */
export function normalizeListOrder(
  ownedIdsInOrder: string[],
  requestedIds: string[],
): string[] {
  const ownedSet = new Set(ownedIdsInOrder);
  const seen = new Set<string>();
  const finalOrder: string[] = [];

  for (const id of requestedIds) {
    if (ownedSet.has(id) && !seen.has(id)) {
      seen.add(id);
      finalOrder.push(id);
    }
  }

  for (const id of ownedIdsInOrder) {
    if (!seen.has(id)) {
      seen.add(id);
      finalOrder.push(id);
    }
  }

  return finalOrder;
}
