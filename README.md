# Sport Dog Squares Live

Standalone public live drawing room for FrenchTerriers.com, intended for `live.frenchterriers.com`.

## Current stack
- Vite + Three.js for the 3D 100-ball chamber
- Firebase Authentication and Realtime Database for operator access, public board state, and viewer presence
- Vercel for hosting and secure server-side drawing endpoints

## Current development status
The public viewing room, 100-square draft editor, Firebase client foundation, operator sign-in UI, presence counter foundation, board publishing, and broadcast audio URL controls are under development. They are not production-ready until Firebase is configured, database rules are deployed, and end-to-end tests pass.

## Firebase setup
1. Create a separate Firebase project on the Spark plan.
2. Enable Email/Password and Anonymous sign-in under Authentication.
3. Create a Realtime Database.
4. Deploy `database.rules.json` after replacing `REPLACE_WITH_YOUR_OPERATOR_EMAIL` with the verified operator email.
5. Add the Vite environment values to the Vercel project:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_DATABASE_URL`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_APP_ID`
6. Create the operator account with the same verified email used in the database rules.

The Firebase web configuration is public client configuration, not an Admin SDK secret. Never put service-account credentials in browser code.

## Music
The room can play a publicly accessible HTTPS audio URL. Visitors must tap Enable Sound because browsers restrict autoplay. A local audio file is only a local preview; shared music must be hosted at a public URL. Music hosting/storage and rights to publicly broadcast tracks must be handled before production.

## Before a real drawing
- Implement and test a server-side cryptographically secure draw endpoint (never trust client-side random selection).
- Enforce operator permissions in Firebase rules and server-side authorization.
- Verify presence cleanup, reconnect behavior, viewer count accuracy, and board publication.
- Persist immutable draw history and recoverable state.
- Test audio across mobile/desktop browsers and ensure music source CORS/access behavior works.
- Review applicable raffle, charitable gaming, and consumer-protection requirements before collecting entries or money.
