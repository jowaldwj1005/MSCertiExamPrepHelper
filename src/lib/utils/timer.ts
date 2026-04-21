export function formatTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function getTimerColor(remainingSeconds: number, totalSeconds: number): string {
  const ratio = remainingSeconds / totalSeconds;
  if (ratio > 0.25) return 'text-foreground';
  if (ratio > 0.1) return 'text-yellow-500';
  return 'text-red-500';
}
