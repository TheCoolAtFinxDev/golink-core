
Object.defineProperty(exports, "__esModule", { value: true });

const {
  Decimal,
  objectEnumValues,
  makeStrictEnum,
  Public,
  getRuntime,
  skip
} = require('./runtime/index-browser.js')


const Prisma = {}

exports.Prisma = Prisma
exports.$Enums = {}

/**
 * Prisma Client JS version: 5.22.0
 * Query Engine version: 605197351a3c8bdd595af2d2a9bc3025bca48ea2
 */
Prisma.prismaVersion = {
  client: "5.22.0",
  engine: "605197351a3c8bdd595af2d2a9bc3025bca48ea2"
}

Prisma.PrismaClientKnownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientKnownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)};
Prisma.PrismaClientUnknownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientUnknownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientRustPanicError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientRustPanicError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientInitializationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientInitializationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientValidationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientValidationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.NotFoundError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`NotFoundError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.Decimal = Decimal

/**
 * Re-export of sql-template-tag
 */
Prisma.sql = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`sqltag is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.empty = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`empty is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.join = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`join is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.raw = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`raw is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.validator = Public.validator

/**
* Extensions
*/
Prisma.getExtensionContext = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.getExtensionContext is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.defineExtension = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.defineExtension is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}

/**
 * Shorthand utilities for JSON filtering
 */
Prisma.DbNull = objectEnumValues.instances.DbNull
Prisma.JsonNull = objectEnumValues.instances.JsonNull
Prisma.AnyNull = objectEnumValues.instances.AnyNull

Prisma.NullTypes = {
  DbNull: objectEnumValues.classes.DbNull,
  JsonNull: objectEnumValues.classes.JsonNull,
  AnyNull: objectEnumValues.classes.AnyNull
}



/**
 * Enums
 */

exports.Prisma.TransactionIsolationLevel = makeStrictEnum({
  ReadUncommitted: 'ReadUncommitted',
  ReadCommitted: 'ReadCommitted',
  RepeatableRead: 'RepeatableRead',
  Serializable: 'Serializable'
});

exports.Prisma.VetxClientScalarFieldEnum = {
  id: 'id',
  name: 'name',
  type: 'type',
  keyHash: 'keyHash',
  keyPrefix: 'keyPrefix',
  isActive: 'isActive',
  lastUsedAt: 'lastUsedAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.VetxSystemUserScalarFieldEnum = {
  id: 'id',
  email: 'email',
  name: 'name',
  passwordHash: 'passwordHash',
  isActive: 'isActive',
  isSuperAdmin: 'isSuperAdmin',
  failedLoginCount: 'failedLoginCount',
  lockedUntil: 'lockedUntil',
  lastLoginAt: 'lastLoginAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.VetxUserScalarFieldEnum = {
  id: 'id',
  clientId: 'clientId',
  email: 'email',
  name: 'name',
  role: 'role',
  status: 'status',
  inviteTokenHash: 'inviteTokenHash',
  inviteExpiresAt: 'inviteExpiresAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.DocumentRequirementScalarFieldEnum = {
  id: 'id',
  clientId: 'clientId',
  entityType: 'entityType',
  documentType: 'documentType',
  label: 'label',
  description: 'description',
  level: 'level',
  createdAt: 'createdAt'
};

exports.Prisma.VerificationTierScalarFieldEnum = {
  id: 'id',
  clientId: 'clientId',
  code: 'code',
  name: 'name',
  rank: 'rank',
  description: 'description',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.DocumentRequirementTierLevelScalarFieldEnum = {
  id: 'id',
  requirementId: 'requirementId',
  tierId: 'tierId',
  level: 'level'
};

exports.Prisma.WebhookEndpointScalarFieldEnum = {
  id: 'id',
  clientId: 'clientId',
  url: 'url',
  secret: 'secret',
  description: 'description',
  events: 'events',
  isActive: 'isActive',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.WebhookDeliveryScalarFieldEnum = {
  id: 'id',
  endpointId: 'endpointId',
  eventId: 'eventId',
  eventType: 'eventType',
  payload: 'payload',
  status: 'status',
  attempts: 'attempts',
  nextAttemptAt: 'nextAttemptAt',
  lastStatusCode: 'lastStatusCode',
  lastError: 'lastError',
  deliveredAt: 'deliveredAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.KycCaseScalarFieldEnum = {
  id: 'id',
  clientId: 'clientId',
  externalRef: 'externalRef',
  subjectType: 'subjectType',
  kybEntityType: 'kybEntityType',
  tierId: 'tierId',
  verificationType: 'verificationType',
  provider: 'provider',
  status: 'status',
  decisionStatus: 'decisionStatus',
  subject: 'subject',
  providerEntityId: 'providerEntityId',
  providerWorkflowRuntimeId: 'providerWorkflowRuntimeId',
  correlationId: 'correlationId',
  collectionFlowUrl: 'collectionFlowUrl',
  riskScore: 'riskScore',
  riskLabels: 'riskLabels',
  decisionPayload: 'decisionPayload',
  metadata: 'metadata',
  lastWebhookAt: 'lastWebhookAt',
  completedAt: 'completedAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.KycWebhookEventScalarFieldEnum = {
  id: 'id',
  kycCaseId: 'kycCaseId',
  provider: 'provider',
  payload: 'payload',
  receivedAt: 'receivedAt'
};

exports.Prisma.KycCaseDocumentScalarFieldEnum = {
  id: 'id',
  kycCaseId: 'kycCaseId',
  documentType: 'documentType',
  level: 'level',
  label: 'label',
  status: 'status',
  fileRef: 'fileRef',
  notes: 'notes',
  submittedAt: 'submittedAt',
  reviewedAt: 'reviewedAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.KycCaseDecisionScalarFieldEnum = {
  id: 'id',
  kycCaseId: 'kycCaseId',
  decision: 'decision',
  reason: 'reason',
  actorType: 'actorType',
  actorId: 'actorId',
  tierId: 'tierId',
  riskScore: 'riskScore',
  outstanding: 'outstanding',
  createdAt: 'createdAt'
};

exports.Prisma.IdempotencyKeyScalarFieldEnum = {
  id: 'id',
  clientId: 'clientId',
  key: 'key',
  requestHash: 'requestHash',
  kycCaseId: 'kycCaseId',
  createdAt: 'createdAt'
};

exports.Prisma.AuditEventScalarFieldEnum = {
  id: 'id',
  actorType: 'actorType',
  actorId: 'actorId',
  clientId: 'clientId',
  action: 'action',
  resourceType: 'resourceType',
  resourceId: 'resourceId',
  method: 'method',
  path: 'path',
  statusCode: 'statusCode',
  ip: 'ip',
  requestId: 'requestId',
  createdAt: 'createdAt'
};

exports.Prisma.SortOrder = {
  asc: 'asc',
  desc: 'desc'
};

exports.Prisma.JsonNullValueInput = {
  JsonNull: Prisma.JsonNull
};

exports.Prisma.NullableJsonNullValueInput = {
  DbNull: Prisma.DbNull,
  JsonNull: Prisma.JsonNull
};

exports.Prisma.QueryMode = {
  default: 'default',
  insensitive: 'insensitive'
};

exports.Prisma.NullsOrder = {
  first: 'first',
  last: 'last'
};

exports.Prisma.JsonNullValueFilter = {
  DbNull: Prisma.DbNull,
  JsonNull: Prisma.JsonNull,
  AnyNull: Prisma.AnyNull
};
exports.VetxClientType = exports.$Enums.VetxClientType = {
  INTERNAL: 'INTERNAL',
  EXTERNAL: 'EXTERNAL'
};

exports.VetxUserRole = exports.$Enums.VetxUserRole = {
  ADMIN: 'ADMIN',
  VIEWER: 'VIEWER'
};

exports.VetxUserStatus = exports.$Enums.VetxUserStatus = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE'
};

exports.KybEntityType = exports.$Enums.KybEntityType = {
  INDIVIDUAL: 'INDIVIDUAL',
  SOLE_TRADER: 'SOLE_TRADER',
  COMPANY: 'COMPANY',
  TRUST: 'TRUST',
  PARTNERSHIP: 'PARTNERSHIP'
};

exports.KycDocumentType = exports.$Enums.KycDocumentType = {
  ID_OR_PASSPORT: 'ID_OR_PASSPORT',
  RESIDENT_WORK_PERMIT: 'RESIDENT_WORK_PERMIT',
  TRADERS_LICENSE: 'TRADERS_LICENSE',
  TAX_CLEARANCE: 'TAX_CLEARANCE',
  BANK_STATEMENTS: 'BANK_STATEMENTS',
  PROOF_OF_TRADING_ADDRESS: 'PROOF_OF_TRADING_ADDRESS',
  PROOF_OF_RESIDENTIAL_ADDRESS: 'PROOF_OF_RESIDENTIAL_ADDRESS',
  COMPANY_EXTRACT: 'COMPANY_EXTRACT',
  CERTIFICATE_OF_INCORPORATION: 'CERTIFICATE_OF_INCORPORATION',
  BOARD_RESOLUTION: 'BOARD_RESOLUTION',
  TRUST_DEED: 'TRUST_DEED',
  TRUSTEE_RESOLUTION: 'TRUSTEE_RESOLUTION',
  PARTNERSHIP_AGREEMENT: 'PARTNERSHIP_AGREEMENT',
  SELFIE: 'SELFIE',
  PROOF_OF_INCOME: 'PROOF_OF_INCOME'
};

exports.RequirementLevel = exports.$Enums.RequirementLevel = {
  NOT_REQUIRED: 'NOT_REQUIRED',
  OPTIONAL: 'OPTIONAL',
  MANDATORY_NON_BLOCKING: 'MANDATORY_NON_BLOCKING',
  MANDATORY_BLOCKING: 'MANDATORY_BLOCKING'
};

exports.WebhookDeliveryStatus = exports.$Enums.WebhookDeliveryStatus = {
  PENDING: 'PENDING',
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED'
};

exports.KycSubjectType = exports.$Enums.KycSubjectType = {
  INDIVIDUAL: 'INDIVIDUAL',
  BUSINESS: 'BUSINESS'
};

exports.KycVerificationType = exports.$Enums.KycVerificationType = {
  IDENTITY: 'IDENTITY',
  DOCUMENT: 'DOCUMENT',
  LIVENESS: 'LIVENESS',
  AML_SCREENING: 'AML_SCREENING',
  ADDRESS: 'ADDRESS',
  BUSINESS_VERIFICATION: 'BUSINESS_VERIFICATION'
};

exports.KycCaseStatus = exports.$Enums.KycCaseStatus = {
  DRAFT: 'DRAFT',
  PENDING: 'PENDING',
  IN_REVIEW: 'IN_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED'
};

exports.KycDecisionStatus = exports.$Enums.KycDecisionStatus = {
  UNKNOWN: 'UNKNOWN',
  APPROVE: 'APPROVE',
  REJECT: 'REJECT',
  MANUAL_REVIEW: 'MANUAL_REVIEW'
};

exports.DocumentStatus = exports.$Enums.DocumentStatus = {
  REQUIRED: 'REQUIRED',
  SUBMITTED: 'SUBMITTED',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED'
};

exports.DecisionActorType = exports.$Enums.DecisionActorType = {
  CLIENT_API: 'CLIENT_API',
  CLIENT_USER: 'CLIENT_USER',
  STAFF: 'STAFF',
  SYSTEM: 'SYSTEM'
};

exports.AuditActorType = exports.$Enums.AuditActorType = {
  CLIENT_API: 'CLIENT_API',
  CLIENT_USER: 'CLIENT_USER',
  STAFF: 'STAFF',
  APPLICANT: 'APPLICANT',
  SYSTEM: 'SYSTEM'
};

exports.Prisma.ModelName = {
  VetxClient: 'VetxClient',
  VetxSystemUser: 'VetxSystemUser',
  VetxUser: 'VetxUser',
  DocumentRequirement: 'DocumentRequirement',
  VerificationTier: 'VerificationTier',
  DocumentRequirementTierLevel: 'DocumentRequirementTierLevel',
  WebhookEndpoint: 'WebhookEndpoint',
  WebhookDelivery: 'WebhookDelivery',
  KycCase: 'KycCase',
  KycWebhookEvent: 'KycWebhookEvent',
  KycCaseDocument: 'KycCaseDocument',
  KycCaseDecision: 'KycCaseDecision',
  IdempotencyKey: 'IdempotencyKey',
  AuditEvent: 'AuditEvent'
};

/**
 * This is a stub Prisma Client that will error at runtime if called.
 */
class PrismaClient {
  constructor() {
    return new Proxy(this, {
      get(target, prop) {
        let message
        const runtime = getRuntime()
        if (runtime.isEdge) {
          message = `PrismaClient is not configured to run in ${runtime.prettyName}. In order to run Prisma Client on edge runtime, either:
- Use Prisma Accelerate: https://pris.ly/d/accelerate
- Use Driver Adapters: https://pris.ly/d/driver-adapters
`;
        } else {
          message = 'PrismaClient is unable to run in this browser environment, or has been bundled for the browser (running in `' + runtime.prettyName + '`).'
        }
        
        message += `
If this is unexpected, please open an issue: https://pris.ly/prisma-prisma-bug-report`

        throw new Error(message)
      }
    })
  }
}

exports.PrismaClient = PrismaClient

Object.assign(exports, Prisma)
