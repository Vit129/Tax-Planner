// Preserve previous choices for review rather than crashing or silently losing them.
export function migrateOtherIncome(entries) {
  if (!Array.isArray(entries)) return [];
  // A saved blob may hold junk entries; drop them rather than crash the whole load.
  const normalized = entries.filter((item) => item && typeof item === 'object').map((raw) => {
    // exclusionKind only means something on an excluded entry; a stale value on an included one is dropped.
    const { exclusionKind: _stale, ...rest } = raw;
    const item = raw.treatment === 'excluded' ? raw : rest;
    const group = item.type === '4' ? (item.electionGroup || 'interest') : item.electionGroup;
    const eligible = item.type === '4' && ['interest', 'thai_dividend'].includes(group);
    if (item.treatment === 'excluded' && !eligible) {
      return { ...item, legacyTreatment: item.legacyTreatment || item.treatment, legacyExclusionKind: item.exclusionKind, treatment: 'included', exclusionKind: undefined, needsTreatmentReview: true };
    }
    return item.type === '4' ? { ...item, electionGroup: group } : item;
  });
  const elections = new Map();
  normalized.forEach((item) => {
    if (item.type !== '4' || !['interest', 'thai_dividend'].includes(item.electionGroup) || !(item.gross > 0)) return;
    const values = elections.get(item.electionGroup) || new Set();
    values.add(item.treatment);
    elections.set(item.electionGroup, values);
  });
  return normalized.map((item) => {
    if ((elections.get(item.electionGroup)?.size || 0) < 2) return item;
    return { ...item, legacyTreatment: item.legacyTreatment || item.treatment, legacyExclusionKind: item.exclusionKind, treatment: 'included', exclusionKind: undefined, needsTreatmentReview: true };
  });
}
