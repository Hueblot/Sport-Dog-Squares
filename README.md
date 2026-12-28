# Sport Dog Squares Live

Standalone public drawing room for FrenchTerriers.com, intended for `live.frenchterriers.com`.

## Stack
- Vite
- Three.js for the animated 3D ball chamber
- Supabase planned for authoritative draw state, real-time viewer presence, operator authentication, and permanent results
- Vercel planned for hosting and custom-domain routing

## Current build status
The public viewing-room interface and animated 3D chamber are scaffolded. The current branch is a development preview foundation only. It is not yet connected to a production drawing backend, authenticated operator controls, real viewer presence, or permanent official results.

## Required before a real raffle
- Server-side cryptographically secure draw selection with no duplicate numbers
- Authenticated operator-only controls
- Realtime synchronization for every public viewer
- Accurate live viewer presence/count
- Append-only audit history and recoverable draw state
- Test and verify all controls, reconnect behavior, and results
- Review applicable raffle, charitable gaming, and consumer-protection requirements before collecting entries or money

## Local development
```bash
npm install
npm run dev
```
