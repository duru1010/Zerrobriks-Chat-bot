# ZERA AI — Zerobriks Property Assistant

A Next.js chatbot starter based on the supplied ZERA AI Product & Software Requirements Specification.

## Requirements
- Node.js 20.9 or newer
- npm

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000

On Windows PowerShell, copy the environment template with:
```powershell
Copy-Item .env.example .env.local
```

## Enable AI replies
Add your OpenAI API key to `.env.local`:
```env
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4o-mini
```
Restart the dev server after changing environment variables. Keep the API key only on the server. Never put it in a `NEXT_PUBLIC_` variable or browser code.

Without an API key, the app runs in DEMO MODE with scripted replies. With a valid key, it uses the OpenAI API and the knowledge instructions in `src/lib/knowledge.ts`.

## Included
- Responsive ZERA AI chat UI
- English/Hindi/Marathi language selector
- Main menu: find property, list property, learn Zerobriks, get assistance
- Chat endpoint at `POST /api/chat`
- Knowledge base grounded in the supplied PRD/SRS
- Safe demo responses that do not pretend to search real listings or save data

## Important: production integrations are not included yet
The source document lists proposed backend contracts, not confirmed working endpoints. This starter does **not** connect to:
- Live property search / listing inventory
- Customer master or requirement persistence
- OTP or account authentication
- Consent storage
- Membership / payment / refund records
- Support ticket creation
- Admin panel or analytics

Before production, connect the existing Zerobriks backend through authenticated server-side service calls. Validate ownership and permissions on every operation. Add consent and privacy workflows, rate limiting, logging without personal data, retention/deletion controls, and security testing. Never let the AI model connect directly to the production database.

## Suggested next integration sequence
1. Confirm existing backend stack, API base URL, authentication and schemas.
2. Implement property search with validated hard filters and real listing responses.
3. Add consent and requirement-save endpoints with idempotency keys.
4. Add authenticated profile and membership reads.
5. Add support tickets and admin conversation inbox.
6. Test guest, tenant, buyer, owner and support journeys, including failures and permission denials.

## Project structure
```text
src/
  app/
    api/chat/route.ts
    globals.css
    layout.tsx
    page.tsx
  lib/
    demo.ts
    knowledge.ts
```
