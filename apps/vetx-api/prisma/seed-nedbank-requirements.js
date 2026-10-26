/**
 * One-off bootstrap script: loads Golink Transact's document checklist with
 * Nedbank's business cheque account onboarding requirements (per business
 * entity type). Golink is a Nedbank acquisition partner — merchants onboard
 * through Golink and their KYB documents get forwarded to Nedbank, so this
 * checklist is what Transact actually needs to collect before a merchant can
 * be handed off.
 *
 * Safe to re-run — each row is upserted on (client, entityType, documentType).
 *
 * Usage:
 *   node apps/vetx-api/prisma/seed-nedbank-requirements.js
 */
require('dotenv').config({ path: 'apps/vetx-api/.env' });
const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

const CLIENT_NAME = 'Golink Transact';

// Source: "NEDBANK Requirements For New Business Cheque Account".
const REQUIREMENTS = [
  // A. Sole Trader (Professional & Small Businesses)
  { entityType: 'SOLE_TRADER', documentType: 'ID_OR_PASSPORT', label: 'Valid Passport of individual (identity with passport size photo)' },
  { entityType: 'SOLE_TRADER', documentType: 'TRADERS_LICENSE', label: 'Traders Licence or Registration certificate' },
  { entityType: 'SOLE_TRADER', documentType: 'TAX_CLEARANCE', label: 'Tax clearance' },
  { entityType: 'SOLE_TRADER', documentType: 'RESIDENT_WORK_PERMIT', label: 'Resident and Work permit for Temporary Resident', description: 'Foreign business people ONLY residing in Lesotho', level: 'OPTIONAL' },
  { entityType: 'SOLE_TRADER', documentType: 'BANK_STATEMENTS', label: 'Latest six (6) months statement from current bankers' },
  { entityType: 'SOLE_TRADER', documentType: 'PROOF_OF_TRADING_ADDRESS', label: 'Proof of trading address', description: 'Lease, sub-lease, rental agreement, chief declaration, or utility bill' },
  { entityType: 'SOLE_TRADER', documentType: 'PROOF_OF_RESIDENTIAL_ADDRESS', label: 'Proof of residential address', description: 'Lease, sub-lease, rental agreement, chief declaration, or utility bill' },

  // B. Local & International Companies & Corporations
  { entityType: 'COMPANY', documentType: 'COMPANY_EXTRACT', label: 'Company Extracts' },
  { entityType: 'COMPANY', documentType: 'CERTIFICATE_OF_INCORPORATION', label: 'Certificate of Incorporation' },
  { entityType: 'COMPANY', documentType: 'TRADERS_LICENSE', label: 'Traders license' },
  { entityType: 'COMPANY', documentType: 'TAX_CLEARANCE', label: 'Tax clearance' },
  { entityType: 'COMPANY', documentType: 'PROOF_OF_TRADING_ADDRESS', label: 'Proof of trading address', description: 'Lease, sub-lease, rental agreement, chief declaration, or utility bill' },
  { entityType: 'COMPANY', documentType: 'BOARD_RESOLUTION', label: 'Board Resolution regarding authority to open Account with full list of members', description: 'Signed by appointed director/members, stating signatories & signing arrangement' },
  { entityType: 'COMPANY', documentType: 'ID_OR_PASSPORT', label: 'Valid Passport/ID Card of Members/Directors (identity with passport size photo)' },
  { entityType: 'COMPANY', documentType: 'PROOF_OF_RESIDENTIAL_ADDRESS', label: 'Proof of residential address of directors/members', description: 'Lease, sub-lease, rental agreement, chief declaration, or utility bill' },

  // C. Trust
  { entityType: 'TRUST', documentType: 'TRUST_DEED', label: 'Trust Deed' },
  { entityType: 'TRUST', documentType: 'PROOF_OF_TRADING_ADDRESS', label: 'Proof of operating address', description: 'Lease, sub-lease, rental agreement, chief declaration, or utility bill' },
  { entityType: 'TRUST', documentType: 'TRUSTEE_RESOLUTION', label: 'Resolution by Trustees regarding authority to open Account with full list of members', description: 'Signed by appointed director/members, stating signatories & signing arrangement' },
  { entityType: 'TRUST', documentType: 'ID_OR_PASSPORT', label: 'Valid Passport of Members/Directors (identity with passport size photo)' },
  { entityType: 'TRUST', documentType: 'PROOF_OF_RESIDENTIAL_ADDRESS', label: 'Proof of residential address of directors/members', description: 'Lease, sub-lease, rental agreement, chief declaration, or utility bill' },

  // D. Partnership
  { entityType: 'PARTNERSHIP', documentType: 'PARTNERSHIP_AGREEMENT', label: 'Partnership Agreement' },
  { entityType: 'PARTNERSHIP', documentType: 'TRADERS_LICENSE', label: 'Traders license' },
  { entityType: 'PARTNERSHIP', documentType: 'TAX_CLEARANCE', label: 'Tax clearance' },
  { entityType: 'PARTNERSHIP', documentType: 'PROOF_OF_TRADING_ADDRESS', label: 'Proof of trading address', description: 'Lease, sub-lease, rental agreement, chief declaration, or utility bill' },
  { entityType: 'PARTNERSHIP', documentType: 'BOARD_RESOLUTION', label: 'Resolution regarding authority to open Account with full list of members', description: 'Signed by appointed director/members, stating signatories & signing arrangement' },
  { entityType: 'PARTNERSHIP', documentType: 'ID_OR_PASSPORT', label: 'Valid Passport of Members/Directors (identity with passport size photo)' },
  { entityType: 'PARTNERSHIP', documentType: 'PROOF_OF_RESIDENTIAL_ADDRESS', label: 'Proof of residential address of directors/members', description: 'Lease, sub-lease, rental agreement, chief declaration, or utility bill' },
];

async function main() {
  const client = await prisma.vetxClient.findFirst({ where: { name: CLIENT_NAME } });
  if (!client) {
    console.error(`Client "${CLIENT_NAME}" not found — run seed-clients.js first.`);
    process.exit(1);
  }

  for (const req of REQUIREMENTS) {
    await prisma.documentRequirement.upsert({
      where: {
        clientId_entityType_documentType: {
          clientId: client.id,
          entityType: req.entityType,
          documentType: req.documentType,
        },
      },
      update: {
        label: req.label,
        description: req.description ?? null,
        level: req.level ?? 'MANDATORY_BLOCKING',
      },
      create: {
        clientId: client.id,
        entityType: req.entityType,
        documentType: req.documentType,
        label: req.label,
        description: req.description ?? null,
        level: req.level ?? 'MANDATORY_BLOCKING',
      },
    });
  }

  console.log(`Loaded ${REQUIREMENTS.length} document requirements for "${CLIENT_NAME}".`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
