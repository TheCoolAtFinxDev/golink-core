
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

exports.Prisma.MerchantScalarFieldEnum = {
  id: 'id',
  name: 'name',
  slug: 'slug',
  status: 'status',
  type: 'type',
  collectBillerId: 'collectBillerId',
  collectOrganizationId: 'collectOrganizationId',
  kybStatus: 'kybStatus',
  vetxCaseId: 'vetxCaseId',
  kybReason: 'kybReason',
  kybDecidedAt: 'kybDecidedAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.MerchantPspConfigScalarFieldEnum = {
  id: 'id',
  merchantId: 'merchantId',
  rail: 'rail',
  isActive: 'isActive',
  config: 'config',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ApiClientScalarFieldEnum = {
  id: 'id',
  merchantId: 'merchantId',
  name: 'name',
  keyHash: 'keyHash',
  keyPrefix: 'keyPrefix',
  sourceSystem: 'sourceSystem',
  isActive: 'isActive',
  lastUsedAt: 'lastUsedAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PaymentInstructionScalarFieldEnum = {
  eventVersion: 'eventVersion',
  eventPspReference: 'eventPspReference',
  eventFailureReason: 'eventFailureReason',
  id: 'id',
  merchantId: 'merchantId',
  apiClientId: 'apiClientId',
  direction: 'direction',
  rail: 'rail',
  sourceSystem: 'sourceSystem',
  sourceReference: 'sourceReference',
  idempotencyKey: 'idempotencyKey',
  payer: 'payer',
  payee: 'payee',
  amount: 'amount',
  currency: 'currency',
  description: 'description',
  metadata: 'metadata',
  status: 'status',
  storedPaymentMethodId: 'storedPaymentMethodId',
  subscriptionId: 'subscriptionId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PaymentExecutionScalarFieldEnum = {
  id: 'id',
  paymentInstructionId: 'paymentInstructionId',
  attempt: 'attempt',
  pspRail: 'pspRail',
  pspMerchantConfigId: 'pspMerchantConfigId',
  pspReference: 'pspReference',
  requestPayload: 'requestPayload',
  responsePayload: 'responsePayload',
  status: 'status',
  cpsTransactionId: 'cpsTransactionId',
  executedAt: 'executedAt',
  completedAt: 'completedAt'
};

exports.Prisma.StoredPaymentMethodScalarFieldEnum = {
  id: 'id',
  merchantId: 'merchantId',
  kind: 'kind',
  transactionIndex: 'transactionIndex',
  maskedPan: 'maskedPan',
  expiryMMYY: 'expiryMMYY',
  scheme: 'scheme',
  mobileNumber: 'mobileNumber',
  walletRail: 'walletRail',
  mandateId: 'mandateId',
  msisdnToken: 'msisdnToken',
  mandateReference: 'mandateReference',
  accountNumber: 'accountNumber',
  bankCode: 'bankCode',
  accountName: 'accountName',
  customerId: 'customerId',
  isActive: 'isActive',
  isSettlementAccount: 'isSettlementAccount',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ThreeDsSessionScalarFieldEnum = {
  id: 'id',
  sessionToken: 'sessionToken',
  merchantId: 'merchantId',
  merchantPspConfigId: 'merchantPspConfigId',
  kind: 'kind',
  pan: 'pan',
  expiryMMYY: 'expiryMMYY',
  amount: 'amount',
  currency: 'currency',
  merchantReference: 'merchantReference',
  customerId: 'customerId',
  billId: 'billId',
  subscriptionId: 'subscriptionId',
  storedPaymentMethodId: 'storedPaymentMethodId',
  status: 'status',
  expiresAt: 'expiresAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SubscriptionScalarFieldEnum = {
  id: 'id',
  merchantId: 'merchantId',
  storedPaymentMethodId: 'storedPaymentMethodId',
  rail: 'rail',
  customerId: 'customerId',
  billId: 'billId',
  amount: 'amount',
  currency: 'currency',
  interval: 'interval',
  status: 'status',
  nextRunAt: 'nextRunAt',
  attempt: 'attempt',
  maxAttempts: 'maxAttempts',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  payer: 'payer',
  description: 'description',
  sourceReference: 'sourceReference',
  metadata: 'metadata'
};

exports.Prisma.PspSessionCacheScalarFieldEnum = {
  id: 'id',
  merchantId: 'merchantId',
  rail: 'rail',
  token: 'token',
  expiresAt: 'expiresAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.CpsBatchScalarFieldEnum = {
  id: 'id',
  merchantId: 'merchantId',
  clientBatchReference: 'clientBatchReference',
  batchReference: 'batchReference',
  fileName: 'fileName',
  fileSequenceNumber: 'fileSequenceNumber',
  fileType: 'fileType',
  channel: 'channel',
  clientProfileNumber: 'clientProfileNumber',
  nominatedAccount: 'nominatedAccount',
  chargesAccount: 'chargesAccount',
  totalTransactions: 'totalTransactions',
  totalAmount: 'totalAmount',
  hashTotal: 'hashTotal',
  requestedActionDate: 'requestedActionDate',
  status: 'status',
  errorSummary: 'errorSummary',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  sentAt: 'sentAt',
  ackReceivedAt: 'ackReceivedAt',
  completedAt: 'completedAt'
};

exports.Prisma.CpsTransactionScalarFieldEnum = {
  id: 'id',
  batchId: 'batchId',
  merchantId: 'merchantId',
  internalReference: 'internalReference',
  paymentReferenceNumber: 'paymentReferenceNumber',
  transactionType: 'transactionType',
  destinationBranchCode: 'destinationBranchCode',
  destinationAccount: 'destinationAccount',
  destinationAccountName: 'destinationAccountName',
  amount: 'amount',
  actionDate: 'actionDate',
  narrative: 'narrative',
  clientType: 'clientType',
  serviceType: 'serviceType',
  status: 'status',
  cpsStatus: 'cpsStatus',
  rejectionReason: 'rejectionReason',
  unpaidReason: 'unpaidReason',
  externalStatementRef: 'externalStatementRef',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.CpsFileLogScalarFieldEnum = {
  id: 'id',
  batchId: 'batchId',
  fileName: 'fileName',
  direction: 'direction',
  fileCategory: 'fileCategory',
  rawContentPath: 'rawContentPath',
  checksum: 'checksum',
  processedFlag: 'processedFlag',
  processedAt: 'processedAt',
  parseStatus: 'parseStatus',
  parseError: 'parseError',
  createdAt: 'createdAt'
};

exports.Prisma.CpsStatusHistoryScalarFieldEnum = {
  id: 'id',
  transactionId: 'transactionId',
  oldStatus: 'oldStatus',
  newStatus: 'newStatus',
  sourceFile: 'sourceFile',
  sourceRecordType: 'sourceRecordType',
  reasonCode: 'reasonCode',
  reasonText: 'reasonText',
  changedAt: 'changedAt'
};

exports.Prisma.CpsReconciliationScalarFieldEnum = {
  id: 'id',
  transactionId: 'transactionId',
  statementRef: 'statementRef',
  matchedFlag: 'matchedFlag',
  matchedAt: 'matchedAt',
  settlementDate: 'settlementDate',
  settlementAmount: 'settlementAmount',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.CpsFileSequenceScalarFieldEnum = {
  id: 'id',
  clientProfileNumber: 'clientProfileNumber',
  businessDate: 'businessDate',
  sequenceNo: 'sequenceNo',
  createdAt: 'createdAt'
};

exports.Prisma.WebhookEndpointScalarFieldEnum = {
  id: 'id',
  merchantId: 'merchantId',
  url: 'url',
  secret: 'secret',
  events: 'events',
  isActive: 'isActive',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.WebhookEventScalarFieldEnum = {
  id: 'id',
  endpointId: 'endpointId',
  paymentInstructionId: 'paymentInstructionId',
  eventType: 'eventType',
  payload: 'payload',
  status: 'status',
  attempts: 'attempts',
  lastAttemptAt: 'lastAttemptAt',
  nextRetryAt: 'nextRetryAt',
  lastStatusCode: 'lastStatusCode',
  lastError: 'lastError',
  deliveredAt: 'deliveredAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PaymentSplitScalarFieldEnum = {
  id: 'id',
  paymentInstructionId: 'paymentInstructionId',
  merchantId: 'merchantId',
  amountMinor: 'amountMinor',
  description: 'description',
  status: 'status',
  creditInstructionId: 'creditInstructionId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PaymentLinkScalarFieldEnum = {
  id: 'id',
  merchantId: 'merchantId',
  shortCode: 'shortCode',
  title: 'title',
  description: 'description',
  amountMinor: 'amountMinor',
  currency: 'currency',
  allowedRails: 'allowedRails',
  expiresAt: 'expiresAt',
  maxUses: 'maxUses',
  useCount: 'useCount',
  recipientName: 'recipientName',
  recipientPhone: 'recipientPhone',
  recipientEmail: 'recipientEmail',
  notifiedVia: 'notifiedVia',
  status: 'status',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ApiLogScalarFieldEnum = {
  id: 'id',
  apiClientId: 'apiClientId',
  method: 'method',
  path: 'path',
  statusCode: 'statusCode',
  requestBody: 'requestBody',
  responseBody: 'responseBody',
  durationMs: 'durationMs',
  createdAt: 'createdAt'
};

exports.Prisma.MerchantUserScalarFieldEnum = {
  id: 'id',
  merchantId: 'merchantId',
  email: 'email',
  name: 'name',
  role: 'role',
  status: 'status',
  invitedByUserId: 'invitedByUserId',
  inviteTokenHash: 'inviteTokenHash',
  inviteExpiresAt: 'inviteExpiresAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SystemUserScalarFieldEnum = {
  id: 'id',
  email: 'email',
  name: 'name',
  passwordHash: 'passwordHash',
  isActive: 'isActive',
  isSuperAdmin: 'isSuperAdmin',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SystemRoleScalarFieldEnum = {
  id: 'id',
  name: 'name',
  description: 'description',
  isBuiltIn: 'isBuiltIn',
  isActive: 'isActive',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PermissionScalarFieldEnum = {
  id: 'id',
  code: 'code',
  name: 'name',
  description: 'description',
  category: 'category',
  isActive: 'isActive'
};

exports.Prisma.RolePermissionScalarFieldEnum = {
  id: 'id',
  roleId: 'roleId',
  permissionId: 'permissionId',
  requires4Eyes: 'requires4Eyes'
};

exports.Prisma.MerchantMembershipScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  merchantId: 'merchantId',
  roleId: 'roleId',
  isPrimary: 'isPrimary',
  isActive: 'isActive',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ApprovalRequestScalarFieldEnum = {
  id: 'id',
  requesterId: 'requesterId',
  reviewerId: 'reviewerId',
  action: 'action',
  resourceType: 'resourceType',
  resourceId: 'resourceId',
  payload: 'payload',
  requesterNotes: 'requesterNotes',
  reviewerNotes: 'reviewerNotes',
  status: 'status',
  expiresAt: 'expiresAt',
  resolvedAt: 'resolvedAt',
  breakGlass: 'breakGlass',
  breakGlassReason: 'breakGlassReason',
  acknowledgedById: 'acknowledgedById',
  acknowledgedAt: 'acknowledgedAt',
  executedAt: 'executedAt',
  executionResult: 'executionResult',
  executionError: 'executionError',
  resourceVersion: 'resourceVersion',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.DomainEventOutboxScalarFieldEnum = {
  id: 'id',
  stream: 'stream',
  envelope: 'envelope',
  createdAt: 'createdAt',
  availableAt: 'availableAt',
  publishedAt: 'publishedAt',
  attempts: 'attempts',
  lastError: 'lastError'
};

exports.Prisma.DomainEventReceiptScalarFieldEnum = {
  id: 'id',
  processedAt: 'processedAt'
};

exports.Prisma.DomainEventCursorScalarFieldEnum = {
  subject: 'subject',
  version: 'version',
  occurredAt: 'occurredAt'
};

exports.Prisma.DomainEventFailureScalarFieldEnum = {
  stream: 'stream',
  messageId: 'messageId',
  fields: 'fields',
  attempts: 'attempts',
  lastError: 'lastError',
  failedAt: 'failedAt',
  deadAt: 'deadAt',
  replayedAt: 'replayedAt'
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
exports.MerchantStatus = exports.$Enums.MerchantStatus = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED'
};

exports.MerchantType = exports.$Enums.MerchantType = {
  MERCHANT: 'MERCHANT',
  BILLER: 'BILLER'
};

exports.MerchantKybStatus = exports.$Enums.MerchantKybStatus = {
  NOT_STARTED: 'NOT_STARTED',
  PENDING: 'PENDING',
  IN_REVIEW: 'IN_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
};

exports.PspRail = exports.$Enums.PspRail = {
  CARD: 'CARD',
  MPESA: 'MPESA',
  ECOCASH: 'ECOCASH',
  EFT: 'EFT',
  CPAY: 'CPAY',
  PAYSLIP: 'PAYSLIP'
};

exports.SourceSystem = exports.$Enums.SourceSystem = {
  GOLINK_COLLECT: 'GOLINK_COLLECT',
  ODOO_ERP: 'ODOO_ERP',
  MERCHANT_POS: 'MERCHANT_POS',
  OTHER: 'OTHER'
};

exports.PaymentDirection = exports.$Enums.PaymentDirection = {
  DEBIT: 'DEBIT',
  CREDIT: 'CREDIT'
};

exports.PaymentStatus = exports.$Enums.PaymentStatus = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED'
};

exports.ExecutionStatus = exports.$Enums.ExecutionStatus = {
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
  TIMEOUT: 'TIMEOUT'
};

exports.PaymentMethodKind = exports.$Enums.PaymentMethodKind = {
  CARD: 'CARD',
  MOBILE_WALLET: 'MOBILE_WALLET',
  BANK_ACCOUNT: 'BANK_ACCOUNT',
  MPESA_MANDATE: 'MPESA_MANDATE'
};

exports.ThreeDsSessionKind = exports.$Enums.ThreeDsSessionKind = {
  ADHOC: 'ADHOC',
  SUBSCRIPTION: 'SUBSCRIPTION'
};

exports.ThreeDsSessionStatus = exports.$Enums.ThreeDsSessionStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  EXPIRED: 'EXPIRED'
};

exports.SubscriptionInterval = exports.$Enums.SubscriptionInterval = {
  DAILY: 'DAILY',
  WEEKLY: 'WEEKLY',
  MONTHLY: 'MONTHLY'
};

exports.SubscriptionStatus = exports.$Enums.SubscriptionStatus = {
  ACTIVE: 'ACTIVE',
  PAUSED: 'PAUSED',
  CANCELLED: 'CANCELLED',
  EXHAUSTED: 'EXHAUSTED'
};

exports.CpsFileType = exports.$Enums.CpsFileType = {
  PAYMENTS: 'PAYMENTS',
  COLLECTIONS: 'COLLECTIONS',
  MIXED: 'MIXED'
};

exports.CpsChannel = exports.$Enums.CpsChannel = {
  SFTP: 'SFTP',
  CONNECT_DIRECT: 'CONNECT_DIRECT'
};

exports.CpsBatchStatus = exports.$Enums.CpsBatchStatus = {
  PENDING: 'PENDING',
  VALIDATED: 'VALIDATED',
  FILE_GENERATED: 'FILE_GENERATED',
  SENT: 'SENT',
  ACK_RECEIVED: 'ACK_RECEIVED',
  PARTIALLY_ACCEPTED: 'PARTIALLY_ACCEPTED',
  REJECTED: 'REJECTED',
  SETTLED: 'SETTLED',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  RESPONSE_PROCESSING_FAILED: 'RESPONSE_PROCESSING_FAILED'
};

exports.CpsTransactionType = exports.$Enums.CpsTransactionType = {
  DEBIT_0000: 'DEBIT_0000',
  CREDIT_9999: 'CREDIT_9999'
};

exports.CpsTransactionStatus = exports.$Enums.CpsTransactionStatus = {
  QUEUED: 'QUEUED',
  PENDING: 'PENDING',
  VALIDATED: 'VALIDATED',
  SENT: 'SENT',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  UNPAID: 'UNPAID',
  REDIRECTED: 'REDIRECTED',
  SETTLED: 'SETTLED',
  FAILED: 'FAILED'
};

exports.CpsFileDirection = exports.$Enums.CpsFileDirection = {
  OUTBOUND: 'OUTBOUND',
  INBOUND: 'INBOUND'
};

exports.CpsFileCategory = exports.$Enums.CpsFileCategory = {
  INPUT: 'INPUT',
  ACK: 'ACK',
  NACK: 'NACK',
  UNPAID: 'UNPAID',
  STATEMENT: 'STATEMENT'
};

exports.CpsParseStatus = exports.$Enums.CpsParseStatus = {
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
  QUARANTINED: 'QUARANTINED'
};

exports.WebhookDeliveryStatus = exports.$Enums.WebhookDeliveryStatus = {
  PENDING: 'PENDING',
  DELIVERED: 'DELIVERED',
  FAILED: 'FAILED'
};

exports.SplitStatus = exports.$Enums.SplitStatus = {
  PENDING: 'PENDING',
  SETTLED: 'SETTLED',
  FAILED: 'FAILED'
};

exports.PaymentLinkStatus = exports.$Enums.PaymentLinkStatus = {
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
  EXHAUSTED: 'EXHAUSTED',
  CANCELLED: 'CANCELLED'
};

exports.MerchantUserRole = exports.$Enums.MerchantUserRole = {
  ADMIN: 'ADMIN',
  VIEWER: 'VIEWER'
};

exports.MerchantUserStatus = exports.$Enums.MerchantUserStatus = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  DISABLED: 'DISABLED'
};

exports.ApprovalStatus = exports.$Enums.ApprovalStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED'
};

exports.Prisma.ModelName = {
  Merchant: 'Merchant',
  MerchantPspConfig: 'MerchantPspConfig',
  ApiClient: 'ApiClient',
  PaymentInstruction: 'PaymentInstruction',
  PaymentExecution: 'PaymentExecution',
  StoredPaymentMethod: 'StoredPaymentMethod',
  ThreeDsSession: 'ThreeDsSession',
  Subscription: 'Subscription',
  PspSessionCache: 'PspSessionCache',
  CpsBatch: 'CpsBatch',
  CpsTransaction: 'CpsTransaction',
  CpsFileLog: 'CpsFileLog',
  CpsStatusHistory: 'CpsStatusHistory',
  CpsReconciliation: 'CpsReconciliation',
  CpsFileSequence: 'CpsFileSequence',
  WebhookEndpoint: 'WebhookEndpoint',
  WebhookEvent: 'WebhookEvent',
  PaymentSplit: 'PaymentSplit',
  PaymentLink: 'PaymentLink',
  ApiLog: 'ApiLog',
  MerchantUser: 'MerchantUser',
  SystemUser: 'SystemUser',
  SystemRole: 'SystemRole',
  Permission: 'Permission',
  RolePermission: 'RolePermission',
  MerchantMembership: 'MerchantMembership',
  ApprovalRequest: 'ApprovalRequest',
  DomainEventOutbox: 'DomainEventOutbox',
  DomainEventReceipt: 'DomainEventReceipt',
  DomainEventCursor: 'DomainEventCursor',
  DomainEventFailure: 'DomainEventFailure'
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
