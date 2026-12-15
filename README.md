# Patient Appointment Readiness mock APIs

This Vercel project provides four dependent mock APIs for demonstrating API chaining in Automation Anywhere Connector Builder. All records are synthetic.

An importable API definition is included in [`openapi.json`](./openapi.json). After deployment, replace its placeholder server URL with your Vercel domain before importing it into Connector Builder.

## Deploy

From this directory, run:

```bash
npx vercel@latest
```

For a production URL, run `npx vercel --prod` or import this folder into a Vercel project connected to a Git repository.

Authentication is optional. To require an API key, create a Vercel environment variable named `DEMO_API_KEY`. Clients must then send it in the `X-API-Key` header.

## Connector Builder configuration

Use the deployed Vercel domain as the connector Base URL, for example:

```text
https://your-project.vercel.app
```

### Step 1 — Patient lookup

```http
GET /patients/lookup?patientReference=PT-10482
```

Important response fields:

- `patientId`
- `payerMemberId`
- `fullName` — Marcus Hernandez

### Step 2 — Next appointment

```http
GET /appointments/next?patientId={Step1.patientId}
```

Important response fields:

- `appointmentId`
- `scheduledAt`
- `serviceCode`
- `provider` — Dr. Sara Tancredi

### Step 3 — Coverage eligibility

```http
POST /coverage/eligibility
Content-Type: application/json
```

```json
{
  "memberId": "{Step1.payerMemberId}",
  "dateOfService": "{Step2.scheduledAt}",
  "serviceCode": "{Step2.serviceCode}"
}
```

Important response fields:

- `coverageActive`
- `serviceCovered`
- `copay`
- `referralRequired`

### Step 4 — Appointment readiness

```http
POST /appointments/readiness
Content-Type: application/json
```

```text
{
  "appointmentId": "{Step2.appointmentId}",
  "coverageActive": {Step3.coverageActive},
  "serviceCovered": {Step3.serviceCovered},
  "referralRequired": {Step3.referralRequired}
}
```

Map the final three values as JSON booleans rather than quoted strings. The readiness endpoint deliberately rejects string values so that incorrect mappings are visible during testing.

## Expected final response

```json
{
  "appointmentId": "APT-6240",
  "ready": false,
  "missingItems": [
    "Cardiology referral",
    "Patient consent form"
  ],
  "completedItems": [
    "Demographics confirmed",
    "Medication list reviewed"
  ],
  "fastingRequired": false,
  "arrivalMinutesEarly": 20,
  "instructions": "Bring a photo ID, insurance card, and current medication list."
}
```

## Local verification

```bash
npm test
npx vercel dev
```

The APIs return explanatory `400`, `401`, `404`, and `405` responses to make configuration errors easy to diagnose during a live demo.
