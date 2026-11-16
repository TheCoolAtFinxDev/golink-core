export function extractBillIdFromMetadata(metadata: unknown): string | null {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) return null;
  const billId = (metadata as Record<string, unknown>)['billId'];
  return typeof billId === 'string' && billId.trim() ? billId : null;
}
