import { useState } from 'react';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function ScoreModal({ duration, onSubmit, onSkip }) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setSubmitting(true);
    await onSubmit(name.trim());
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>🎉 You Did It!</h2>
        <p>You found everyone! Your time:</p>
        <div className="duration-display">{formatTime(duration)}</div>
        <p>Enter your name to save your score:</p>
        <input
          type="text"
          placeholder="Your name..."
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          maxLength={30}
          autoFocus
        />
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onSkip}>Skip</button>
          <button
            className="btn btn-green"
            onClick={handleSubmit}
            disabled={!name.trim() || submitting}
          >
            {submitting ? 'Saving...' : '🏆 Save Score'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function LeaderboardModal({ entries, playerRank, onClose, onPlayAgain }) {
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: 520 }}>
        <h2>🏆 Leaderboard</h2>
        {playerRank && (
          <p style={{ marginBottom: '1rem', color: 'var(--blue)', fontWeight: 800 }}>
            You ranked #{playerRank}!
          </p>
        )}
        {entries.length === 0 ? (
          <p>No scores yet. Be the first!</p>
        ) : (
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Player</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, i) => (
                <tr key={i} className={i + 1 === playerRank ? 'highlight-row' : ''}>
                  <td>{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</td>
                  <td>{entry.player_name}</td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 800 }}>
                    {formatTime(entry.duration_seconds)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="modal-actions" style={{ marginTop: '1.5rem' }}>
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          <button className="btn btn-primary" onClick={onPlayAgain}>🔄 Play Again</button>
        </div>
      </div>
    </div>
  );
}