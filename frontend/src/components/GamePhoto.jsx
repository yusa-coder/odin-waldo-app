import { useState, useRef, useCallback } from 'react';
import { CharacterDropdown } from './CharacterDropdown';
import { FoundMarker } from './FoundMarker';
import { validateClick } from '../api';

const BOX_HALF_W = 5;
const BOX_HALF_H = 5;

export function GamePhoto({ sessionId, characters, foundCharacters, positions, onCharacterFound, onComplete }) {
  const imgRef = useRef(null);
  const [targeting, setTargeting] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleImageClick = useCallback((e) => {
    if (loading || !imgLoaded) return;
    if (targeting) { setTargeting(null); return; }

    const img = imgRef.current;
    const rect = img.getBoundingClientRect();
    const pxX = e.clientX - rect.left;
    const pxY = e.clientY - rect.top;
    const pctX = (pxX / rect.width) * 100;
    const pctY = (pxY / rect.height) * 100;

    setTargeting({ pxX, pxY, pctX, pctY });
  }, [targeting, loading, imgLoaded]);

  const handleCharacterSelect = useCallback(async (characterName) => {
    if (!targeting || loading) return;
    setLoading(true);

    try {
      const result = await validateClick({
        sessionId,
        characterName,
        clickX: targeting.pctX,
        clickY: targeting.pctY,
        boxHalfWidth: BOX_HALF_W,
        boxHalfHeight: BOX_HALF_H,
      });

      if (result.correct) {
        onCharacterFound(characterName, result.characterPosition, result.message);
        if (result.completion) onComplete(result.completion.duration);
      } else {
        onCharacterFound(null, null, result.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setTargeting(null);
    }
  }, [targeting, loading, sessionId, onCharacterFound, onComplete]);

  const getBoxStyle = () => {
    if (!targeting || !imgRef.current) return {};
    const img = imgRef.current;
    const boxW = (BOX_HALF_W * 2 / 100) * img.clientWidth;
    const boxH = (BOX_HALF_H * 2 / 100) * img.clientHeight;
    return {
      left: targeting.pxX - boxW / 2,
      top: targeting.pxY - boxH / 2,
      width: boxW,
      height: boxH,
    };
  };

  const getDropdownPos = () => {
    if (!targeting || !imgRef.current) return {};
    const img = imgRef.current;
    const boxW = (BOX_HALF_W * 2 / 100) * img.clientWidth;
    const boxH = (BOX_HALF_H * 2 / 100) * img.clientHeight;
    return {
      x: targeting.pxX + boxW / 2,
      y: targeting.pxY - boxH / 2,
    };
  };

  const dropPos = getDropdownPos();

  return (
    <div className="photo-container" onClick={handleImageClick}>

      {!imgLoaded && !imgError && (
        <div style={{
          width: '800px',
          minHeight: '500px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f0f0f0',
          gap: '1rem',
        }}>
          <div style={{ fontSize: '2rem', animation: 'bob 1s ease-in-out infinite' }}>🔍</div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#666' }}>Loading photo...</div>
        </div>
      )}

      {imgError && (
        <div style={{
          width: '800px',
          minHeight: '500px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#fff0f0',
          gap: '1rem',
          border: '3px dashed #e63946',
        }}>
          <div style={{ fontSize: '2rem' }}>❌</div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#e63946' }}>
            Photo not found!
          </div>
          <div style={{ fontSize: '0.85rem', color: '#666', textAlign: 'center' }}>
            Put your image file at:<br />
            <code style={{ background: '#eee', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
              frontend/public/photo.jpg
            </code>
          </div>
        </div>
      )}

      <img
        ref={imgRef}
        src="/photo.jpg"
        alt="Find the characters"
        draggable={false}
        onLoad={() => setImgLoaded(true)}
        onError={() => setImgError(true)}
        style={{ display: imgLoaded ? 'block' : 'none' }}
      />

      {targeting && <div className="targeting-box" style={getBoxStyle()} />}

      {targeting && imgRef.current && (
        <CharacterDropdown
          x={dropPos.x}
          y={dropPos.y}
          characters={characters}
          foundCharacters={foundCharacters}
          onSelect={handleCharacterSelect}
          imgWidth={imgRef.current.clientWidth}
          imgHeight={imgRef.current.clientHeight}
        />
      )}

      {characters
        .filter(c => foundCharacters.includes(c.name))
        .map(c => {
          const pos = positions[c.name];
          if (!pos) return null;
          return (
            <FoundMarker
              key={c.name}
              x={pos.x}
              y={pos.y}
              emoji={c.emoji}
              name={c.display_name}
            />
          );
        })}
    </div>
  );
}