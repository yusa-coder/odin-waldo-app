const BASE = '/api';

export async function startSession() {
  const res = await fetch(`${BASE}/sessions/start`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to start session');
  return res.json();
}

export async function validateClick({ sessionId, characterName, clickX, clickY, boxHalfWidth, boxHalfHeight }) {
  const res = await fetch(`${BASE}/sessions/${sessionId}/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ characterName, clickX, clickY, boxHalfWidth, boxHalfHeight }),
  });
  if (!res.ok) throw new Error('Validation failed');
  return res.json();
}

export async function submitScore({ sessionId, playerName }) {
  const res = await fetch(`${BASE}/sessions/${sessionId}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerName }),
  });
  if (!res.ok) throw new Error('Failed to submit score');
  return res.json();
}

export async function getLeaderboard() {
  const res = await fetch(`${BASE}/leaderboard`);
  if (!res.ok) throw new Error('Failed to fetch leaderboard');
  return res.json();
}