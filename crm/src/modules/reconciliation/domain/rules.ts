export const MIN_CONFIDENCE_FOR_AUTO_ACCEPT = 80;
export const SCORE_AMOUNT_MATCH = 35;
export const SCORE_TIME_MATCH = 20;
export const SCORE_BENEFICIARY_MATCH = 25;
export const SCORE_ENROLLMENT_MATCH = 20;
export const SCORE_AUTO_ACCEPT_THRESHOLD = 90;

export function isValidReceiptType(type: string): boolean {
  return ["pix", "ted", "doc", "boleto", "outros"].includes(type);
}

export function assertValidReceiptType(type: string): void {
  if (!isValidReceiptType(type)) {
    throw new Error("INVALID_RECEIPT_TYPE");
  }
}

export function requiresHumanReview(score: number): boolean {
  return score < SCORE_AUTO_ACCEPT_THRESHOLD;
}

export function calculateMatchScore(params: {
  amount: boolean;
  time: boolean;
  beneficiary: boolean;
  enrollment: boolean;
}): number {
  let score = 0;
  if (params.amount) score += SCORE_AMOUNT_MATCH;
  if (params.time) score += SCORE_TIME_MATCH;
  if (params.beneficiary) score += SCORE_BENEFICIARY_MATCH;
  if (params.enrollment) score += SCORE_ENROLLMENT_MATCH;
  return score;
}

export function isDuplicate(receipt: {
  beneficiaryDocument: string | null;
  amount: number | null;
  occurredAt: string | null;
  beneficiaryName: string | null;
}, existingReceipts: Array<{
  beneficiaryDocument: string | null;
  amount: number | null;
  occurredAt: string | null;
  beneficiaryName: string | null;
}>): boolean {
  return existingReceipts.some((existing) => {
    const sameDoc = receipt.beneficiaryDocument &&
      existing.beneficiaryDocument &&
      receipt.beneficiaryDocument === existing.beneficiaryDocument;
    const sameAmount = receipt.amount !== null &&
      existing.amount !== null &&
      receipt.amount === existing.amount;
    const sameDate = receipt.occurredAt &&
      existing.occurredAt &&
      receipt.occurredAt.slice(0, 10) === existing.occurredAt.slice(0, 10);
    const sameName = receipt.beneficiaryName &&
      existing.beneficiaryName &&
      receipt.beneficiaryName.toLowerCase() === existing.beneficiaryName.toLowerCase();
    return (sameDoc || sameName) && sameAmount && sameDate;
  });
}
