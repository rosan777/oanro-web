# JUNO assistant: setup and controls

JUNO is the optional shopping assistant (button and chat panel; full-screen sheet on phones) with
typed chat, dictation and a hands-free mode in Bangla, English and Banglish. It searches the published
catalog, explains the owner's delivery, payment and return rules, shows a tracking form, and hands over
to a person. Prices, stock, rules and order status always come from server code reading the
database, never from model text. Code: `src/lib/assistant/`, `src/components/assistant-widget.tsx`.

## Turning it on and off

- **Admin → Website → JUNO bot · On / Off** → _Show JUNO on the website_ → Save. A new database starts
  with the bot off. Saving clears the storefront cache, so the change shows on the next page load.
- `ASSISTANT_ENABLED=false` on the host is an emergency stop that overrides the admin switch.
  Leave it unset for normal control.
- Staff need `assistant.view` or `assistant.edit` (Admin → Staff & roles); no built-in role has them.
- The tables come from migration `drizzle/0018_assistant.sql`.

## Providers (all optional)

Without keys the assistant still answers FAQs and rules, searches products and hands over to a
person. Generated replies and voice transcription need a key.

| Service               | Used for                             | Variables                                                |
| --------------------- | ------------------------------------ | -------------------------------------------------------- |
| Groq                  | main chat and Whisper speech-to-text | `GROQ_API_KEY`                                           |
| Cloudflare Workers AI | backup chat                          | `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`          |
| Cloudflare Turnstile  | bot check on the first message       | `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` |

`ASSISTANT_PROVIDER_ORDER` sets the chat order. Optional model names, daily caps and per-visitor
limits are listed in `.env.example`; only allow-listed models in `src/lib/assistant/config.ts` are
accepted. Cerebras and OpenRouter adapters exist but stay off unless both the key and
`ASSISTANT_APPROVE_<ID>=true` are set. Gemini is never used for visitor chat. Provider quotas and terms
change, so check them before relying on a free tier, and turn on Groq's Zero Data Retention.

## Daily cleanup

`GET /api/cron/assistant-cleanup` with `Authorization: Bearer $CRON_SECRET` deletes chats, unanswered
excerpts, hand-off rows, stale rate-limit rows and old usage rows. It is safe to repeat and runs daily
from `vercel.json`. On another host, schedule the same request once a day. A 401 means the secret is
missing or wrong.

## Rollback

- Fast: switch the bot off in admin, or set `ASSISTANT_ENABLED=false`.
- Code: revert the assistant commits. The seven `assistant_*` tables can stay unused. Dropping them
  deletes chats and FAQs permanently, so take a database backup first.

## Security model

The model sees its server-built prompt, the visitor's redacted message, up to six recent redacted
turns from the server log, and the results of three read-only tools (`searchProducts`, `getProduct`,
`getPolicy`) that return public fields of published products and the owner's public rules. It never
sees secrets, cookies, orders, customers, costs, drafts or other chats. Chat, transcription, tracking
and hand-off requests must come from the same site. Chat history is held on the server under an
httpOnly session cookie, limits are stored in the database and fail closed for AI, and replies render
as React elements with internal links only. Redaction cannot catch every name or address.
