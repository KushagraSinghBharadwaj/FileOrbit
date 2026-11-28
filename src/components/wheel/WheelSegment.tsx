import type { FormatOption } from "../../config/formats";

interface WheelSegmentProps {
  format: FormatOption;
  index: number;
  total: number;
  selected: boolean;
  onSelect: (format: FormatOption) => void;
}

export default function WheelSegment({
  format,
  index,
  total,
  selected,
  onSelect,
}: WheelSegmentProps) {
  const angle = (360 / total) * index;

  return (
    <button
      type="button"
      className={`wheel-segment${selected ? " selected" : ""}`}
      style={{
        transform: `rotate(${angle}deg) translateY(-218px) rotate(-${angle}deg)`,
      }}
      onClick={() => onSelect(format)}
      aria-label={`Convert to ${format.name}`}
      aria-pressed={selected}
    >
      <span className="segment-symbol">{format.symbol}</span>
      <span className="segment-extension">{format.extension}</span>
    </button>
  );
}