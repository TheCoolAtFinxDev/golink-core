import { RequirementLevel } from '../../generated/prisma';
import type { KycDocumentType } from '../../generated/prisma';

export interface ChecklistItem {
  documentType: KycDocumentType;
  label: string;
  level: RequirementLevel;
}

interface RequirementWithTierLevels {
  documentType: KycDocumentType;
  label: string;
  level: RequirementLevel;
  tierLevels: { tierId: string; level: RequirementLevel }[];
}

// A tier's own override wins; otherwise the requirement's default applies.
// NOT_REQUIRED items are dropped — they never appear on a case.
export function resolveChecklist(requirements: RequirementWithTierLevels[], tierId: string | null): ChecklistItem[] {
  return requirements
    .map((r) => ({
      documentType: r.documentType,
      label: r.label,
      level: (tierId && r.tierLevels.find((t) => t.tierId === tierId)?.level) || r.level,
    }))
    .filter((item) => item.level !== RequirementLevel.NOT_REQUIRED);
}
