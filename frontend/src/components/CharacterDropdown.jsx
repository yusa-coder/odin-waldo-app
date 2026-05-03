export function CharacterDropdown({ x, y, characters, foundCharacters, onSelect, imgWidth, imgHeight }) {
  const dropdownWidth = 170;
  const flipX = x + dropdownWidth > imgWidth;
  const flipY = y + 220 > imgHeight;

  const style = {
    left: flipX ? x - dropdownWidth : x,
    top: flipY ? y - 220 : y + 10,
  };

  return (
    <div className="character-dropdown" style={style} onClick={e => e.stopPropagation()}>
      <div className="dropdown-header">Who is this?</div>
      {characters.map(char => {
        const alreadyFound = foundCharacters.includes(char.name);
        return (
          <button
            key={char.name}
            className={`dropdown-btn ${alreadyFound ? 'already-found' : ''}`}
            onClick={() => !alreadyFound && onSelect(char.name)}
            disabled={alreadyFound}
          >
            <span>{char.emoji}</span>
            <span>{char.display_name}</span>
            {alreadyFound && <span style={{ marginLeft: 'auto', fontSize: '0.75rem' }}>✓</span>}
          </button>
        );
      })}
    </div>
  );
}