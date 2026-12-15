import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { formatTime } from "./use-track-player";
import styles from "./playlist-view.module.css";

const center = 100;
const radius = 98;
const startAngle = -60;
const sweep = 120;

function point(angle: number) {
  const radians = angle * Math.PI / 180;
  return {
    x: center + radius * Math.cos(radians),
    y: center + radius * Math.sin(radians),
  };
}

const start = point(startAngle);
function arcTo(end: ReturnType<typeof point>) {
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 0 1 ${end.x} ${end.y}`;
}

const arc = arcTo(point(startAngle + sweep));

export function RecordProgress({ elapsed, duration, onPreview, onSeek }: {
  elapsed: number;
  duration: number;
  onPreview: (seconds: number | null) => void;
  onSeek: (seconds: number) => void;
}) {
  const pointer = useRef<number | null>(null);
  const ratio = duration > 0 ? Math.min(1, Math.max(0, elapsed / duration)) : 0;
  const thumb = point(startAngle + ratio * sweep);

  function readPosition(event: PointerEvent<SVGGElement>) {
    const bounds = event.currentTarget.ownerSVGElement?.getBoundingClientRect();
    if (!bounds) return elapsed;
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    const angle = Math.atan2(y, x) * 180 / Math.PI;
    return Math.min(1, Math.max(0, (angle - startAngle) / sweep)) * duration;
  }

  function handleKeys(event: KeyboardEvent<SVGGElement>) {
    let position: number;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowLeft": position = elapsed - 1; break;
      case "ArrowUp":
      case "ArrowRight": position = elapsed + 1; break;
      case "PageDown": position = elapsed - duration / 10; break;
      case "PageUp": position = elapsed + duration / 10; break;
      case "Home": position = 0; break;
      case "End": position = duration; break;
      default: return;
    }
    event.preventDefault();
    onSeek(Math.min(duration, Math.max(0, position)));
  }

  return (
    <svg className={styles.recordProgress} viewBox="0 0 200 200">
      <circle className={styles.recordOutline} cx={center} cy={center} r={radius} aria-hidden="true" />
      {duration > 0 && (
        <g role="slider" tabIndex={0} aria-label="Позиция трека на пластинке"
          aria-valuemin={0} aria-valuemax={duration} aria-valuenow={ratio * duration}
          aria-valuetext={`${formatTime(ratio * duration)} из ${formatTime(duration)}`}
          onKeyDown={handleKeys}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            event.currentTarget.setPointerCapture(event.pointerId);
            pointer.current = event.pointerId;
            onPreview(readPosition(event));
          }}
          onPointerMove={(event) => {
            if (pointer.current === event.pointerId) onPreview(readPosition(event));
          }}
          onPointerUp={(event) => {
            if (pointer.current !== event.pointerId) return;
            pointer.current = null;
            onSeek(readPosition(event));
            onPreview(null);
          }}
          onLostPointerCapture={(event) => {
            if (pointer.current !== event.pointerId) return;
            pointer.current = null;
            onPreview(null);
          }}>
          <path className={styles.seekTrack} d={arc} />
          {ratio > 0 && <path className={styles.seekFill} d={arcTo(thumb)} />}
          <path className={styles.seekHitArea} d={arc} />
          <circle className={styles.seekThumb} cx={thumb.x} cy={thumb.y} r={4} />
        </g>
      )}
    </svg>
  );
}
