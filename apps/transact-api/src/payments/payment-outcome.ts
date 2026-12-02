/**
 * Pulls a provider result code and message out of a PSP response for display. Providers name these
 * differently (M-PESA output_ResponseCode/Desc, iVeri ResultCode/ResultDescription, EcoCash/CPay
 * code/message …), so look for the usual keys at the top level and one level down.
 */
const CODE_KEYS = ['output_ResponseCode', 'ResultCode', 'resultCode', 'responseCode', 'ResponseCode', 'errorCode', 'error_code', 'statusCode', 'code'];
const MESSAGE_KEYS = ['output_ResponseDesc', 'ResultDescription', 'resultDescription', 'responseDescription', 'ResponseDesc', 'errorMessage', 'error_description', 'statusDescription', 'description', 'message', 'reason', 'error'];

export interface ProviderOutcome {
  code?: string;
  message?: string;
}

export function providerOutcome(payload: unknown): ProviderOutcome {
  const levels: Array<Record<string, unknown>> = [];
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    const top = payload as Record<string, unknown>;
    levels.push(top);
    for (const v of Object.values(top)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) levels.push(v as Record<string, unknown>);
    }
  }
  const pick = (keys: string[]) => {
    for (const level of levels) {
      for (const k of keys) {
        const v = level[k];
        if ((typeof v === 'string' && v.trim()) || typeof v === 'number') return String(v);
      }
    }
    return undefined;
  };
  return { code: pick(CODE_KEYS), message: pick(MESSAGE_KEYS) };
}
