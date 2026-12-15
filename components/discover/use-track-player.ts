import { useRef, useState, type ComponentPropsWithRef } from "react";
import type { PlayableTrack } from "@/lib/music-data";

export function formatTime(seconds: number) {
  const elapsed = Math.floor(seconds);
  return `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;
}

export function useTrackPlayer() {
  const ref = useRef<HTMLAudioElement>(null);
  const request = useRef(0);
  const [track, setTrack] = useState<PlayableTrack | null>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const [volume, setVolumeValue] = useState(1);

  function pause() {
    request.current += 1;
    ref.current?.pause();
    setPlaying(false);
  }

  function play(next: PlayableTrack) {
    const audio = ref.current;
    if (!audio) return;

    const changed = audio.getAttribute("src") !== next.audioSrc || Boolean(audio.error);
    if (!changed && !audio.paused) return;

    const playbackRequest = ++request.current;
    setError(false);
    if (changed) {
      setTrack(next);
      setPlaying(false);
      setElapsed(0);
      setDuration(0);
      audio.src = next.audioSrc;
    }

    audio.play().catch(() => {
      if (request.current !== playbackRequest) return;
      setPlaying(false);
      setError(true);
    });
  }

  function toggle(next: PlayableTrack) {
    const audio = ref.current;
    if (audio?.getAttribute("src") === next.audioSrc && !audio.paused) pause();
    else play(next);
  }

  function seek(seconds: number) {
    const audio = ref.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = seconds;
    setElapsed(audio.currentTime);
  }

  function setVolume(volume: number) {
    if (!ref.current) return;
    ref.current.volume = volume;
    setVolumeValue(volume);
  }

  const audioProps: ComponentPropsWithRef<"audio"> = {
    ref,
    preload: "none",
    onPlaying: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onWaiting: () => setPlaying(false),
    onEnded: () => setPlaying(false),
    onError: () => {
      setPlaying(false);
      setError(true);
    },
    onDurationChange: ({ currentTarget }) => {
      setDuration(Number.isFinite(currentTarget.duration) ? currentTarget.duration : 0);
    },
    onTimeUpdate: ({ currentTarget }) => setElapsed(currentTarget.currentTime),
  };

  return { audioProps, ref, track, playing, elapsed, duration, error, volume, play, toggle, seek, setVolume };
}
