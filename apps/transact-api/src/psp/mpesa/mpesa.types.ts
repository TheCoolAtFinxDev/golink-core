export interface MpesaConfig {
  apiKey: string;
  shortCode: string;
  baseUrl: string;
  callbackBaseUrl: string;
  // rsaPublicKey is intentionally absent — Vodacom's platform key is hardcoded in the provider
}

export interface MpesaAuthResponse {
  output_SessionID?: string;
  output_ResponseCode?: string;
  output_ResponseDesc?: string;
}

export interface MpesaC2bResponse {
  output_TransactionID?: string;
  output_ConversationID?: string;
  output_ResponseCode?: string;
  output_ResponseDesc?: string;
  output_ThirdPartyConversationID?: string;
}

// B2C and B2B responses are structurally identical to C2B
export type MpesaB2cResponse = MpesaC2bResponse;
export type MpesaB2bResponse = MpesaC2bResponse;

export interface MpesaDirectDebitCreateResponse {
  output_ResponseCode?: string;
  output_ResponseDesc?: string;
  output_TransactionReference?: string;
  output_MsisdnToken?: string;
  output_ConversationID?: string;
  output_MandateID?: string;
  output_ThirdPartyConversationID?: string;
}

// Direct Debit Payment response is structurally identical to C2B
export type MpesaDirectDebitPaymentResponse = MpesaC2bResponse & { output_MsisdnToken?: string };
