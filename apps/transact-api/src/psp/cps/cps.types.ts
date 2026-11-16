// Per-merchant Nedbank CPS contract details, stored in MerchantPspConfig.config (rail: 'EFT').
// The physical SFTP connection to SPEG (host/port/key/fingerprint) is platform-wide and lives
// in env vars (see cps-sftp.service.ts) — there is one shared bridge server for all merchants.
export interface CpsConfig {
  /** 10-char client profile number assigned by Nedbank (alphanumeric, e.g. 'NEDLES0012'). */
  clientProfileNumber: string;
  /** Nominated (settlement) account — up to 16 digits. */
  nominatedAccountNumber: string;
  /** Account CPS charges/fees are drawn from. Defaults to nominatedAccountNumber. */
  chargesAccountNumber?: string;
  /** Filename prefix, e.g. 'PNGG00.CDPACK' — dictated by the Nedbank CPS spec for this contract. */
  fileNamePrefix: string;
  /** 2-char file indicator Nedbank allocates on the CPS profile (IFSCPSID), embedded in the
   *  filename — e.g. 'OL' for NEDLES0012 (per Nedbank's QA sample PNGG00.CDPACK.OLI002.D0.SQ320). */
  clientIndicator: string;
  /** Item client type when the payer/payee doesn't specify one: 01 financial institution,
   *  02 private, 03 non-resident. FCUBS ignores the value; Nedbank's own generator uses 01. */
  defaultClientType?: string;
}

export interface CpsItemInput {
  transactionType: '0000' | '9999';
  destinationBranchCode: string;
  destinationAccount: string;
  amount: string;
  actionDate: string;
  reference: string;
  destinationAccountName: string;
  clientType?: string;
  serviceType: string;
  internalReference: string;
}

export interface CpsTransactionRef {
  /** Client-supplied identifier (internalReference). */
  internalReference: string;
  /** Gateway-generated 34-digit CPS payment reference written into the file. */
  cpsPaymentRef: string;
}

export interface BuiltCpsFile {
  fileName: string;
  content: string;
  recordCount: number;
  /** One entry per transaction, in the same order as the input items. */
  transactionRefs: CpsTransactionRef[];
}

export interface ParsedInboundRecord {
  paymentReferenceNumber?: string;
  recordType: 'ACK' | 'NACK' | 'UNPAID' | 'STATEMENT';
  status: string;
  reasonCode?: string;
  reasonText?: string;
  settlementAmount?: string;
  statementRef?: string;
  rowNumber?: number;
  raw?: Record<string, unknown>;
  /** NACK only: the whole input file was rejected before item validation (e.g. CLIENT PROFILE
   *  DOES NOT EXIST, duplicate file). Matched to the batch via the header's file sequence. */
  fileLevel?: boolean;
  /** 24-char file sequence from the header record (profile10 + YYYYMMDD + seq6). */
  fileSequenceNumber?: string;
}
