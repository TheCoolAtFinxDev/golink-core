# M-PESA OpenAPI Sandbox — Integration Issue Report

**Date:** 2026-07-01  
**From:** Golink Technologies  
**To:** Vodacom Lesotho — M-PESA OpenAPI Support  
**Application Name:** GLK-Transact-FinX  
**Environment:** Sandbox — `openapi.m-pesa.com/sandbox/ipg/v2/vodacomLES/`  
**Trusted Source IP:** `102.209.117.154`  

---

## 1. Summary

We are integrating with the M-PESA OpenAPI (Lesotho — vodacomLES) on behalf of our merchants. During sandbox testing we have confirmed that **session authentication and all payment collection/disbursement endpoints work correctly**, but **six management and query endpoints consistently return `INS-999: Invalid Use Case`** or `503 Service Unavailable`, despite the corresponding use cases being subscribed in the developer portal.

We have verified our request format against the official Vodacom SDK samples and documentation. The issues are not caused by incorrect request construction — they appear to be sandbox backend activation gaps.

---

## 2. Working Endpoints (confirmed)

The following endpoints were tested and function correctly in sandbox:

| Endpoint | Method | Result |
|---|---|---|
| `getSession/` | GET | ✅ `INS-0` — SessionID returned |
| `c2bPayment/singleStage/` | POST | ✅ `INS-0` — USSD push initiated |
| `b2cPayment/` | POST | ✅ `INS-0` — Disbursement succeeded |
| `b2bPayment/` | POST | ✅ `INS-0` — B2B payment succeeded |
| `directDebitCreation/` | POST | ✅ `INS-0` — Mandate created (MandateID returned) |

---

## 3. Failing Endpoints

### 3.1 `queryDirectDebit/` — INS-999

**Use case subscribed in portal:** QUERY DIRECT DEBIT ✓  
**Method:** GET (URL parameters)  
**Request:**

```
GET /sandbox/ipg/v2/vodacomLES/queryDirectDebit/
  ?input_QueryBalanceAmount=False
  &input_Country=LES
  &input_Currency=LSL
  &input_CustomerMSISDN=000000000001
  &input_MsisdnToken=MfgtXXcOPbIHCsdKiGrN%2Bg%3D%3D
  &input_ServiceProviderCode=000000
  &input_ThirdPartyConversationID=0255d68b4e7d449f8b18fae3bd1c4580
  &input_ThirdPartyReference=SMOKETESTMANDATE001
  &input_MandateID=596146
```

**Response (HTTP 400):**
```json
{
  "output_ResponseCode": "INS-999",
  "output_ResponseDesc": "Invalid Use Case",
  "output_ConversationID": "200b8ea3977d46fbaf1c0e8ff19fa51d",
  "output_ThirdPartyConversationID": "0255d68b4e7d449f8b18fae3bd1c4580"
}
```

**Note:** MandateID `596146` was created successfully via `directDebitCreation/` in the same sandbox session.

---

### 3.2 `directDebitPayment/` — INS-999

**Use case subscribed in portal:** DIRECT DEBIT ✓  
**Method:** POST (JSON body)  
**Request:**

```json
POST /sandbox/ipg/v2/vodacomLES/directDebitPayment/

{
  "input_Amount":                   "10.00",
  "input_Country":                  "LES",
  "input_Currency":                 "LSL",
  "input_CustomerMSISDN":           "000000000001",
  "input_ServiceProviderCode":      "000000",
  "input_ThirdPartyConversationID": "ee2f6afe3dc948c8b8ad842ca17eb634",
  "input_ThirdPartyReference":      "SMOKETESTMANDATE001",
  "input_MandateID":                "596146"
}
```

**Response (HTTP 400):**
```json
{
  "output_ResponseCode": "INS-999",
  "output_ResponseDesc": "Invalid Use Case",
  "output_ConversationID": "5f2c14712d6e4432a5d4a6ea890d46a5",
  "output_ThirdPartyConversationID": "ee2f6afe3dc948c8b8ad842ca17eb634"
}
```

---

### 3.3 `directDebitCancel/` — INS-999

**Use case subscribed in portal:** CANCEL DIRECT DEBIT ✓  
**Method:** PUT (JSON body)  
**Request:**

```json
PUT /sandbox/ipg/v2/vodacomLES/directDebitCancel/

{
  "input_Country":                  "LES",
  "input_CustomerMSISDN":           "000000000001",
  "input_ServiceProviderCode":      "000000",
  "input_ThirdPartyConversationID": "936c4c8e338d47518217cdd71d6b97b2",
  "input_ThirdPartyReference":      "SMOKETESTMANDATE001",
  "input_MandateID":                "596146"
}
```

**Response (HTTP 400):**
```json
{
  "output_ResponseCode": "INS-999",
  "output_ResponseDesc": "Invalid Use Case",
  "output_ConversationID": "56a9204547c543b3b851b8c9d35c1397",
  "output_ThirdPartyConversationID": "936c4c8e338d47518217cdd71d6b97b2"
}
```

---

### 3.4 `queryTransactionStatus/` — INS-999

**Use case subscribed in portal:** TX STATUS QUERY ✓  
**Method:** GET (URL parameters)  
**Request:**

```
GET /sandbox/ipg/v2/vodacomLES/queryTransactionStatus/
  ?input_QueryReference=BBKufQGlKyDr
  &input_Country=LES
  &input_ServiceProviderCode=000000
  &input_ThirdPartyConversationID=5105968be9f6429d9fa290bc21a83d5c
```

*Note: `BBKufQGlKyDr` is the `output_TransactionID` returned by a successful `c2bPayment/singleStage/` call in the same session.*

**Response (HTTP 400):**
```json
{
  "output_ResponseCode": "INS-999",
  "output_ResponseDesc": "Invalid Use Case",
  "output_ConversationID": "0b166e732ff949af9d7b6d823efd43b1",
  "output_ThirdPartyConversationID": "5105968be9f6429d9fa290bc21a83d5c"
}
```

---

### 3.5 `reversal/` — INS-999

**Use case subscribed in portal:** REVERSAL ✓  
**Method:** PUT (JSON body)  
**Request:**

```json
PUT /sandbox/ipg/v2/vodacomLES/reversal/

{
  "input_Country":                  "LES",
  "input_ReversalAmount":           "10.00",
  "input_TransactionID":            "BBKufQGlKyDr",
  "input_ServiceProviderCode":      "000000",
  "input_ThirdPartyConversationID": "1f0180632c0f4a1c8940ef0586d8f482"
}
```

*Note: `BBKufQGlKyDr` is the `output_TransactionID` from the successful C2B payment referenced above.*

**Response (HTTP 400):**
```json
{
  "output_ResponseCode": "INS-999",
  "output_ResponseDesc": "Invalid Use Case",
  "output_ConversationID": "ed67377893c646298a3fa50f946d1f95",
  "output_ThirdPartyConversationID": "04829a7aa9ac40778a9a936f281db6c0"
}
```

---

### 3.6 `queryBeneficiaryName/` — 503 Service Unavailable

**Use case subscribed in portal:** QUERY BENEFICIARY NAME ✓  
**Method:** GET (URL parameters)  
**Request:**

```
GET /sandbox/ipg/v2/vodacomLES/queryBeneficiaryName/
  ?input_CustomerMSISDN=266000000001
  &input_Country=LES
  &input_ServiceProviderCode=000000
  &input_ThirdPartyConversationID=609f7f7f71024650bb2850f3417c0d14
  &input_KYCQueryType=Name
```

**Response (HTTP 503):**
```
<html><body><h1>503 Service Unavailable</h1>
No server is available to handle this request.</body></html>
```

*This endpoint returns a raw HAProxy/load-balancer 503, indicating no backend server is deployed for this route in the sandbox environment.*

---

## 4. Authentication Confirmation

Authentication is working correctly for the affected endpoints — the failing calls all include a valid encrypted session key obtained from a successful `getSession/` call immediately before, and all responses include a valid `output_ConversationID` generated by Vodacom's platform. The session key, RSA-PKCS1v1.5 double encryption, and `Origin` header (`102.209.117.154` — our registered Trusted Source) are all correct.

---

## 5. Request

Please could you:

1. **Activate the following use cases** on the sandbox backend for application **GLK-Transact-FinX** (Trusted Source: `102.209.117.154`):
   - QUERY DIRECT DEBIT
   - DIRECT DEBIT (payment)
   - CANCEL DIRECT DEBIT
   - TX STATUS QUERY
   - REVERSAL

2. **Deploy the `queryBeneficiaryName/` endpoint** in the sandbox environment — it is currently returning a load-balancer 503 with no backend.

3. **Advise** whether the sandbox environment for `vodacomLES` has any known limitations compared to production for mandate-related endpoints.

---

## 6. Contact

For any queries or to request additional information, please contact:

**Company:** Golink Technologies  
**Email:** integrations@golink.co.ls  
**Reference:** GLK-Transact-FinX sandbox integration
