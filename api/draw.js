import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getDatabase } from 'firebase-admin/database';
import { randomInt } from 'node:crypto';

function adminApp() {
  if (getApps().length) return getApps()[0];
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Missing Firebase service account');
  return initializeApp({ credential: cert(JSON.parse(raw)), databaseURL: process.env.FIREBASE_DATABASE_URL });
}
const send = (res, status, body) => res.status(status).setHeader('Cache-Control', 'no-store').json(body);

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const app = adminApp();
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!token) return send(res, 401, { error: 'Sign-in required' });
    const decoded = await getAuth(app).verifyIdToken(token);
    if (!process.env.OPERATOR_UID || decoded.uid !== process.env.OPERATOR_UID) return send(res, 403, { error: 'Operator access required' });
    const roomRef = getDatabase(app).ref('liveRoom');
    const action = req.body?.action || 'draw';

    if (action === 'draw') {
      const transaction = await roomRef.transaction((room) => {
        const state = room || { status: 'standby', drawnNumbers: [], history: [] };
        const drawn = Array.isArray(state.drawnNumbers) ? state.drawnNumbers : [];
        const remaining = Array.from({ length: 100 }, (_, i) => i + 1).filter((n) => !drawn.includes(n));
        if (!remaining.length) return;
        const number = remaining[randomInt(remaining.length)];
        const entry = { number, sequence: drawn.length + 1, drawnAt: new Date().toISOString() };
        return { ...state, status: 'drawing', lastResult: entry, drawnNumbers: [...drawn, number], history: [...(Array.isArray(state.history) ? state.history : []), entry], updatedAt: entry.drawnAt };
      }, undefined, false);
      if (!transaction.committed) return send(res, 409, { error: 'All 100 numbers have already been drawn.' });
      return send(res, 200, { ok: true, result: transaction.snapshot.val()?.lastResult });
    }
    if (action === 'reset') {
      await roomRef.set({ status: 'standby', drawnNumbers: [], history: [], lastResult: null, updatedAt: new Date().toISOString() });
      return send(res, 200, { ok: true, reset: true });
    }
    return send(res, 400, { error: 'Unknown action' });
  } catch (error) {
    console.error('Drawing API error:', error);
    return send(res, 500, { error: 'The drawing could not be completed.' });
  }
}
