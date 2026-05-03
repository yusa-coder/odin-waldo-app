export function FoundMarker({ x, y, emoji, name }) {
  return (
    <div
      className="found-marker"
      style={{ left: `${x}%`, top: `${y}%` }}
      title={name}
    >
      <div className="found-marker-inner">{emoji}</div>
    </div>
  );
}