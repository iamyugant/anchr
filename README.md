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

To enable deployment after cloning, go to **Settings → Pages → Build and deployment → Source: GitHub Actions**. Pushes to `main` run the workflow in `.github/workflows/deploy.yml`.

**First-time flow:** Get Started → Walkthrough → Sign up → Create PIN → Home

**Returning users:** Sign in with your PIN after sign-out

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS + shadcn/ui
- React Router 7
- Lucide icons

## Theme

Warm teal palette (`#0F766E`) designed for trust and approachability — inspired by modern neobanks.

## License

MIT
