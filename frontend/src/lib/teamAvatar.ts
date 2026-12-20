const TONES = [
  "bg-avatar-1 text-on-solid",
  "bg-avatar-2 text-on-solid",
  "bg-avatar-3 text-on-solid",
  "bg-avatar-4 text-on-solid",
  "bg-avatar-5 text-on-solid",
  "bg-avatar-6 text-on-solid",
  "bg-avatar-7 text-on-solid",
  "bg-avatar-8 text-on-solid",
] as const;

export function teamInitialTone(name: string): string {
  const key = name.trim().toUpperCase();
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 33 + key.charCodeAt(i)) >>> 0;
  }
  return TONES[hash % TONES.length];
}
