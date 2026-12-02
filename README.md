# anchr

Interactive mobile banking prototype built with React, TypeScript, and Vite. Explore a full fintech flow inside an iPhone 17 Pro Max device frame.

## Features

- **Onboarding** — splash, walkthrough, US phone sign-up (+1), PIN create/confirm
- **Home dashboard** — balance, cards, quick actions, saved payments
- **Payments** — pay, send, request, transfer with live balance updates
- **Cards & security** — add cards, monitoring, sessions, change PIN
- **Persistent state** — balance, transactions, and preferences saved in localStorage

## Demo

```bash
npm install
npm run dev
```

Open http://localhost:5173/

## Live demo

The prototype is deployed to GitHub Pages at **https://iamyugant.github.io/anchr/**

Use the full `/anchr/` URL (not `iamyugant.github.io` alone). If the page looks empty, hard refresh with **Cmd+Shift+R** (Mac) or **Ctrl+Shift+R** (Windows).

**First-time flow:** Get Started → Walkthrough → Sign up → Create PIN → Home

**Returning users:** Sign in with your PIN after sign-out

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS + shadcn/ui
- React Router 7
- Lucide icons

## Theme

Deep Fir, Fjord and Celadon on warm paper, from the Elegant Greens palette. The logo, palette and usage rules are in [`brand/`](brand/BRAND.md); colour tokens live in `src/index.css`.

## License

MIT
