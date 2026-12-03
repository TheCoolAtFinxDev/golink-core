#!/usr/bin/env bash
# Runs every scenario of Vodacom's "Test Results Template" against the M-PESA Lesotho sandbox.
# Payloads mirror MpesaPaymentProvider exactly (amount toFixed(2), 32-hex conversation ID,
# alphanumeric upper-case transaction reference). Output: results.jsonl (one line per scenario).
set -euo pipefail
cd "$(dirname "$0")"
: "${MPESA_API_KEY:?}"
OUT=results.jsonl; : > "$OUT"
SC=000000
conv(){ openssl rand -hex 16; }
ref(){ echo "GLNK$(openssl rand -hex 4 | tr a-f A-F)"; }
rec(){ # section scenario expected json-line
  python3 -I -c "import json,sys;d=json.loads(sys.argv[4]);d.update(section=sys.argv[1],scenario=sys.argv[2],expected=sys.argv[3]);print(json.dumps(d))" "$1" "$2" "$3" "$4" >> "$OUT"; echo "$1 | $2 | $(tail -1 $OUT | python3 -c 'import json,sys;d=json.load(sys.stdin);r=d["response"];print(d["status"], r.get("output_ResponseCode") if isinstance(r,dict) else r)')"; }

rec SESSION "Session Id Requisition" INS-0 "$(node call.js SESSION)"

c2b(){ rec C2B "$1" "$2" "$(node call.js POST /c2bPayment/singleStage/ "{\"input_Amount\":\"10.00\",\"input_Country\":\"LES\",\"input_Currency\":\"LSL\",\"input_CustomerMSISDN\":\"$3\",\"input_ServiceProviderCode\":\"$SC\",\"input_ThirdPartyConversationID\":\"$(conv)\",\"input_TransactionReference\":\"$(ref)\",\"input_PurchasedItemsDesc\":\"Golink Test Payment\"}")"; }
c2b "Valid Payment" INS-0 000000000001
c2b "Request Timeout" INS-9 000000000002
c2b "USSD Push Timeout" INS-9 000000000003
c2b "Transaction Failed [Incorrect Pin]" INS-6 000000000004
c2b "Internal error" INS-1 000000000005
c2b "Invalid Amount Used" INS-15 000000000007
c2b "Insufficient Balance" INS-2006 000000000008
c2b "Service Not Available" INS-1 000000000009

b2c(){ rec B2C "$1" "$2" "$(node call.js POST /b2cPayment/ "{\"input_Amount\":\"10.00\",\"input_Country\":\"LES\",\"input_Currency\":\"LSL\",\"input_CustomerMSISDN\":\"$3\",\"input_ServiceProviderCode\":\"$SC\",\"input_ThirdPartyConversationID\":\"$(conv)\",\"input_TransactionReference\":\"$(ref)\",\"input_PaymentItemsDesc\":\"Golink Test Payout\"}")"; }
b2c "Valid Payment" INS-0 000000000001
b2c "Internal error" INS-1 000000000002
b2c "Transaction Failed" INS-6 000000000003
b2c "Request Timeout" INS-9 000000000004
b2c "Invalid Amount Used" INS-15 000000000005
b2c "Insufficient Balance" INS-2006 000000000006
b2c "Service Not Available" INS-1 000000000007

q(){ rec QUERY "$1" "$2" "$(node call.js GET /queryTransactionStatus/ "{\"input_QueryReference\":\"$3\",\"input_ServiceProviderCode\":\"$SC\",\"input_ThirdPartyConversationID\":\"$(conv)\",\"input_Country\":\"LES\"}")"; }
q "Valid Transaction Query" INS-0 000000000001
q "Internal error(000000000002)" INS-1 000000000002
q "Transaction Failed" INS-6 000000000003
q "Service Not Available" INS-1 000000000007
q "Valid Query (Reversed Transaction)" INS-0 000000000000000000001
q "Missing Reference" INS-45 000000000000000000002
q "Internal error(000000000000000000005)" INS-1 000000000000000000005

rv(){ rec REVERSAL "$1" "$2" "$(node call.js PUT /reversal/ "{\"input_ReversalAmount\":\"10.00\",\"input_Country\":\"LES\",\"input_ServiceProviderCode\":\"$SC\",\"input_ThirdPartyConversationID\":\"$(conv)\",\"input_TransactionID\":\"$3\"}")"; }
rv "Valid Reversal Transaction" INS-0 0000000000001
rv "Internal error" INS-1 0000000000002
rv "Transaction Failed" INS-6 0000000000003
rv "Invalid Amount Used" INS-15 0000000000004
rv "Insufficient balance" INS-2006 0000000000005
rv "This transaction do not belong to you" INS-35 0000000000006
rv "Service is not available" INS-1 0000000000007
