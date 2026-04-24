# SkyZar Web

Flight booking web application built with Next.js, Firebase, and Tailwind CSS.

## Stack

- **Framework**: Next.js 16 (App Router)
- **Auth**: Firebase Authentication
- **Styling**: Tailwind CSS + inline styles
- **Animations**: Framer Motion
- **Smooth Scroll**: Lenis
- **Language**: TypeScript

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Create a `.env.local` file in the root with your Firebase config:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

## Features

- Flight search and booking
- Multi-language support (EN, EN-GB, TR, AR, FR)
- SkyZar Wallet & loyalty points
- E-ticket generation
- User profile management
- Flash deals & top destinations
