# Sport Dog Squares Live

Standalone live drawing room for FrenchTerriers.com, intended for `live.frenchterriers.com`.

## Stack
- Vite + Three.js for the broadcast-style 3D chamber
- Firebase Authentication for operator sign-in
- Firebase Realtime Database for synchronized drawing state and viewer presence
- Vercel API route for authenticated, server-side cryptographic drawing
- Vercel hosting and custom-domain routing

## Current status
The 3D public viewing room is scaffolded. Firebase client initialization and a server-side drawing endpoint are included, but the Firebase project, security rules, operator interface, realtime subscriptions, presence display, and environment secrets still need configuration and testing. Do not use this for a paid/public raffle until those steps are complete.

## Firebase setup
Create a separate Firebase project on the Spark plan. Enable Email/Password Authentication and Realtime Database. Set client database rules to deny writes by default; the server uses the Admin SDK. Configure the Vercel environment variables below.

### Vercel environment variables
Client:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_DATABASE_URL`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

Server-only:
- `FIREBASE_DATABASE_URL`
- `FIREBASE_SERVICE_ACCOUNT` (entire service-account JSON, private)
- `OPERATOR_UID` (authorized operator's Firebase Authentication UID)

Never put the service-account JSON or operator secrets in client-side variables or GitHub.

## Local development
```bash
npm install
npm run dev
```

## Before launch
- Build the private operator sign-in and draw/reset controls
- Add realtime public state and accurate viewer presence
- Configure Firebase rules and Vercel secrets
- Test concurrent draw requests, duplicate prevention, reconnects, and history persistence
- Verify production deployment and custom-domain DNS
- Review applicable raffle, charitable gaming, and consumer-protection requirements before collecting entries or money
