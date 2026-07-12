import {
  loadMatchRecords,
  updateMatchById,
  type OutputFingerprint,
} from "@/lib/masterWorkflow";

export function saveOutputFingerprint(fingerprint: OutputFingerprint) {
  const records = loadMatchRecords();
  const record = records.find((item) => item.matchId === fingerprint.matchId);
  if (!record) return undefined;
  const outputFingerprints = [
    fingerprint,
    ...(record.outputFingerprints ?? []).filter((item) => item.fingerprintId !== fingerprint.fingerprintId),
  ];
  return updateMatchById(fingerprint.matchId, { outputFingerprints });
}

export function getOutputFingerprints(matchId: string) {
  return loadMatchRecords().find((record) => record.matchId === matchId)?.outputFingerprints ?? [];
}

export function getRecentOutputFingerprints(limit = 10) {
  return loadMatchRecords()
    .flatMap((record) => record.outputFingerprints ?? [])
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export function getFingerprintsByPlatform(platform: string) {
  return loadMatchRecords()
    .flatMap((record) => record.outputFingerprints ?? [])
    .filter((fingerprint) => fingerprint.platform === platform);
}

function similarity(a: string, b: string) {
  const left = new Set(a.toLowerCase().split(/\W+/).filter(Boolean));
  const right = new Set(b.toLowerCase().split(/\W+/).filter(Boolean));
  if (!left.size || !right.size) return 0;
  const overlap = [...left].filter((word) => right.has(word)).length;
  return Math.round((overlap / Math.max(left.size, right.size)) * 100);
}

export function compareOutputSimilarity(newOutput: string, fingerprints: OutputFingerprint[]) {
  return fingerprints.map((fingerprint) => ({
    fingerprint,
    headlineSimilarity: similarity(newOutput, fingerprint.headline),
    hookSimilarity: similarity(newOutput, fingerprint.hook),
    phraseSimilarity: Math.max(...fingerprint.keyPhrases.map((phrase) => similarity(newOutput, phrase)), 0),
  }));
}

export const outputMemoryService = {
  compareOutputSimilarity,
  getFingerprintsByPlatform,
  getOutputFingerprints,
  getRecentOutputFingerprints,
  saveOutputFingerprint,
};
