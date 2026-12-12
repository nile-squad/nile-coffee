# ☕ Nile Coffee: accept mobile money with Nylon Pay

A small coffee shop that takes MTN and Airtel Money payments in Uganda.
It's built with [Nylon Pay](https://nylonpay.com) and the [Nile](https://nile-js.github.io/nile/) backend framework.

The customer:

1. Picks a coffee and enters their name and mobile money number
2. Sees the name registered on that number (Nylon Pay `verifyPhone`)
3. Taps **Pay now** and approves the payment on their phone (Nylon Pay `collectPayment`)
4. Sees **Payment received!** as soon as it goes through

## Run it

You need [Bun](https://bun.sh) and Nylon Pay **sandbox** keys from your dashboard (**Sandbox → Sandbox keys → Create API key**).

```bash
bun install
cp .env.example .env   # then add your sandbox npk_ and nps_ keys
bun run dev
```

Open http://localhost:8000.

### Testing in the sandbox

With sandbox keys, no real money moves. After you tap **Pay now**, open the **phone simulator** in the Nylon Pay dashboard and type your sandbox PIN to approve the payment.
You have about 2 minutes and 3 tries.

## How it works

```
Browser (assets/index.html)
   │  POST /api/services  { service: "payments", action: "pay", payload }
   ▼
Nile server (src/)
   │  nylonpay.collectPayment(...)   ← API secret stays here, never in the browser
   ▼
Nylon Pay  →  MTN / Airtel  →  customer's phone
```

| Action | File | What it does |
|---|---|---|
| `menu` | `src/services/payments/actions/menu.ts` | Lists the coffees and prices |
| `verify-phone` | `src/services/payments/actions/verify-phone.ts` | Shows the name on a mobile money number |
| `pay` | `src/services/payments/actions/pay.ts` | Starts the payment and listens for `success` / `failed` events |
| `status` | `src/services/payments/actions/status.ts` | The page checks this every 2 seconds |

Things worth copying into your own app:

- **Prices live on the server** (`modules/menu.ts`). The browser sends only the item id, so nobody can change the price.
- **References are UUIDs.** Nylon Pay requires them, and reusing a reference replays the same payment instead of charging twice.
- **The secret key is only on the server.** Never put `nps_...` in browser or mobile app code.

## Not production-ready

Orders are kept in memory and lost when the server restarts. For a real shop, save orders in a database and confirm payments with [webhooks](https://docs.nylonpay.com/docs).

## Photos

The photos in `assets/img/` are CC0 or public domain, found with [Openverse](https://openverse.org). Sources are listed in `assets/img/CREDITS.md`.
To use your own photo, replace `assets/img/<item-id>.jpg` (square, about 800×800).
