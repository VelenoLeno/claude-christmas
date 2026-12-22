// Tones that hold up on dark and light terminals, and with 256 colors.
export const C = {
  clay: '#d9774b', ink: '#2a1710', red: '#d61919', deepRed: '#a31919', green: '#199e4a', pine: '#187446',
  gold: '#e0a019', glow: '#ffd45e', orange: '#f08419', blue: '#4d8fc4', ice: '#9fd0ea', violet: '#a274cf', pink: '#e58aa5',
  brown: '#9a6238', bark: '#6b3d14', slate: '#3f4a66', mist: '#8b9bad', snow: '#e6eef6', shade: '#b4bccb', flake: '#8fb2cf',
  toast: '#d9a45c',
} as const

export const LIGHTS = [C.red, C.glow, C.blue, C.pink] as const
export const light = (n: number): string => LIGHTS[((n % 4) + 4) % 4] ?? C.gold
