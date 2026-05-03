import { useState, useCallback } from 'react';
import { useTimer } from './hooks/useTimer';
import { GamePhoto } from './components/GamePhoto';
import { ScoreModal, LeaderboardModal } from './components/Modals';
import { ToastContainer, useToast } from './components/Toast';
import { startSession, submitScore, getLeaderboard } from './api';
import './styles/global.css';

const STATES = { START: 'start', LOADING: 'loading', PLAYING: 'playing', SCORE: 'score', LEADERBOARD: 'leaderboard' };

export default function App() {
  const [gameState, setGameState] = useState(STATES.START);
  const [sessionId, setSessionId] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [foundCharacters, setFoundCharacters] = useState([]);
  const [positions, setPositions] = useState({});
  const [completionDuration, setCompletionDuration] = useState(null);
  const [playerRank, setPlayerRank] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);

  const { toasts, showToast } = useToast();
  const { formatted, reset: resetTimer } = useTimer(gameState === STATES.PLAYING);

  const startGame = async () => {
    setGameState(STATES.LOADING);
    resetTimer();
    setFoundCharacters([]);
    setPositions({});
    setCompletionDuration(null);
    setPlayerRank(null);
    try {
      const { sessionId: id, characters: chars } = await startSession();
      setSessionId(id);
      setCharacters(chars);
      setGameState(STATES.PLAYING);
    } catch (err) {
      showToast('Failed to connect to server', 'error');
      setGameState(STATES.START);
    }
  };

  const handleCharacterFound = useCallback((characterName, position, message) => {
    if (characterName && position) {
      setFoundCharacters(prev => [...prev, characterName]);
      setPositions(prev => ({ ...prev, [characterName]: position }));
      showToast(message, 'success');
    } else {
      showToast(message, 'error');
    }
  }, [showToast]);

  const handleComplete = useCallback((duration) => {
    setCompletionDuration(duration);
    setGameState(STATES.SCORE);
  }, []);

  const handleScoreSubmit = async (playerName) => {
    try {
      const result = await submitScore({ sessionId, playerName });
      setPlayerRank(result.rank);
      const entries = await getLeaderboard();
      setLeaderboard(entries);
      setGameState(STATES.LEADERBOARD);
    } catch (err) {
      showToast('Failed to save score', 'error');
    }
  };

  const handleSkipScore = async () => {
    const entries = await getLeaderboard().catch(() => []);
    setLeaderboard(entries);
    setGameState(STATES.LEADERBOARD);
  };

  const handleShowLeaderboard = async () => {
    const entries = await getLeaderboard().catch(() => []);
    setLeaderboard(entries);
    setGameState(STATES.LEADERBOARD);
  };

  return (
    <>
      <ToastContainer toasts={toasts} />

      {gameState === STATES.PLAYING && (
        <>
          <nav className="navbar">
            <div className="navbar-title">Where's <span>Waldo?</span></div>
            <div className="navbar-controls">
              <div className="timer-display">{formatted}</div>
              <button className="btn btn-secondary" onClick={handleShowLeaderboard}>🏆 Scores</button>
              <button className="btn btn-red" onClick={() => setGameState(STATES.START)}>✕ Quit</button>
            </div>
          </nav>

          <div className="character-list">
            <span className="character-list-label">Find:</span>
            {characters.map(char => (
              <div key={char.name} className={`character-chip ${foundCharacters.includes(char.name) ? 'found' : 'not-found'}`}>
                <span>{char.emoji}</span>
                <span>{char.display_name}</span>
                {foundCharacters.includes(char.name) && <span>✓</span>}
              </div>
            ))}
            <div style={{ marginLeft: 'auto', fontSize: '0.85rem', fontWeight: 700, color: 'var(--yellow)' }}>
              {foundCharacters.length}/{characters.length} found
            </div>
          </div>
        </>
      )}

      {gameState === STATES.START && (
        <div className="start-screen">
          <h1>Where's<br />Waldo?</h1>
          <p className="subtitle">The Ultimate Photo Tagging Challenge</p>
          <div className="instructions">
            <p>🖱️ <strong>Click</strong> anywhere on the photo to open the targeting box</p>
            <p>👆 <strong>Select</strong> the character you think you've found</p>
            <p>✅ <strong>Correct</strong> guesses place a marker on the map</p>
            <p>⏱️ <strong>Find all characters</strong> as fast as you can!</p>
          </div>
          <button className="start-btn" onClick={startGame}>🔍 Start Searching!</button>
          <button className="btn btn-secondary" onClick={handleShowLeaderboard}>🏆 View Leaderboard</button>
        </div>
      )}

      {gameState === STATES.LOADING && (
        <div className="loading-screen">
          <div className="loading-title">🔍</div>
          <p>Loading the scene...</p>
        </div>
      )}

      {gameState === STATES.PLAYING && (
        <div className="game-area">
          <GamePhoto
            sessionId={sessionId}
            characters={characters}
            foundCharacters={foundCharacters}
            positions={positions}
            onCharacterFound={handleCharacterFound}
            onComplete={handleComplete}
          />
          <p style={{ fontSize: '0.8rem', color: 'var(--blue-mid)', fontWeight: 600 }}>
            💡 Click anywhere on the image to start searching!
          </p>
        </div>
      )}

      {gameState === STATES.SCORE && (
        <ScoreModal
          duration={completionDuration}
          onSubmit={handleScoreSubmit}
          onSkip={handleSkipScore}
        />
      )}

      {gameState === STATES.LEADERBOARD && (
        <LeaderboardModal
          entries={leaderboard}
          playerRank={playerRank}
          onClose={() => setGameState(gameState === STATES.LEADERBOARD && completionDuration ? STATES.START : STATES.PLAYING)}
          onPlayAgain={startGame}
        />
      )}
    </>
  );
}