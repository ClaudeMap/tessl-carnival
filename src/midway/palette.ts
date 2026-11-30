import { theme } from '../carnival';

const { colors } = theme;

/**
 * The midway map's winter palette. Tent reds, creams and golds come from the
 * carnival theme; the sky, snow, paths and other scenery shades only the map
 * uses live here. The `grass` names are the open ground, now under snow.
 */
export const palette = {
  // A winter dusk: deep blue overhead, fading to a pale glow at the horizon.
  sky: '#c4d8ee',
  skyHigh: '#1f2c63',
  cloud: '#f4f8fc',
  cloudShade: '#d6e2ee',
  haze: '#e2ecf5',
  // The storm: a pale yellow bolt with a blue glow, and the flash it throws.
  bolt: '#fffbe0',
  boltGlow: 'rgba(170, 200, 255, 0.55)',
  flash: '#f4f8ff',
  // The winter wonderland: the northern lights, stars, and Santa's sleigh.
  aurora: ['rgba(110, 255, 180, 0.42)', 'rgba(100, 210, 255, 0.36)', 'rgba(205, 140, 255, 0.32)'],
  auroraFade: 'rgba(110, 220, 255, 0)',
  star: '#fffbe8',
  sparkle: '#fff6c2',
  sleigh: colors.stripeA,
  sleighShade: '#b8283a',
  runner: colors.accent,
  sack: '#8a5a3b',
  rudolph: '#ff3b3b',
  rudolphGlow: 'rgba(255, 80, 80, 0.45)',
  // Icicles, frost round the edges of the view, and the snowmen's carrots and coal.
  icicle: '#eaf7ff',
  icicleShade: '#b4d9f0',
  frost: 'rgba(240, 248, 255, 0.6)',
  frostClear: 'rgba(240, 248, 255, 0)',
  crystal: '#ffffff',
  carrot: '#f08a24',
  coal: '#2e2420',
  scarf: [colors.stripeA, '#2b8ccc', '#3f7a52', colors.accent],

  grass: '#eef4fa',
  grassDark: '#c9d8e8',
  grassEdge: '#b4c6da',
  grassLight: '#f8fbfe',
  path: '#d9d2c4',
  pathShade: '#c4bbaa',
  hedge: '#3f7a52',
  hedgeDark: '#2c5e3e',
  hedgeLight: '#55946a',
  snow: '#ffffff',
  snowShade: '#dde8f3',
  shadow: 'rgba(70, 100, 140, 0.22)',

  red: colors.stripeA,
  redShade: '#b8283a',
  cream: colors.stripeB,
  creamShade: '#e3d9c2',
  gold: colors.accent,
  goldShade: '#e0a91c',
  blue: '#2b8ccc',
  blueShade: '#1f6aa0',
  sky2: colors.water,
  pink: '#f59ac0',
  pinkShade: '#e076a4',
  purple: '#c084fc',
  wood: colors.wood,
  woodDark: '#6b4429',
  woodLight: '#b7834f',
  board: '#c8955b',
  metal: '#e9e4f2',
  metalShade: '#b9b0cc',
  ink: colors.background,
  opening: '#4a2a28',
  closed: '#a99cc4',
  closedShade: '#8a7daa',
  white: '#ffffff',

  reindeer: '#8a5a3b',
  reindeerShade: '#6e4429',
  antler: '#e6d3b0',
  hoof: '#2e2420',
  horses: ['#7a4a2c', '#f2ede4', '#3a2c2c', '#c49a6c'],
  manes: ['#3b2219', '#cfc6b6', '#1a1414', '#7a4a2c'],
  elfGreen: '#2f9e5a',
  elfGreenShade: '#237a45',

  // The ice rink, and the Santas skating on it.
  ice: '#d6eef9',
  iceShade: '#b3d8ec',
  iceShine: '#f2fbff',
  santaBelt: '#2e2420',
  lights: [colors.stripeA, colors.accent, '#2b8ccc', '#7bd389'],

  skins: ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#ffdbac'],
  hairs: ['#3b2219', '#1b1035', '#a55728', '#e6c35c', '#6b4429'],
  shirts: [colors.water, '#7bd389', '#b48ee0', colors.danger, '#2b8ccc', colors.stripeB],
  pants: ['#2d3a6b', '#3b2a4f', '#5a4a3a'],
  bunting: [colors.stripeA, colors.accent, '#2b8ccc', colors.stripeB],
  balloons: [colors.stripeA, colors.accent, '#2b8ccc', colors.water, '#f59ac0'],
  // The elves falling with the snow: green hats, white or red bobbles, green or red tunics.
  elfHats: ['#3f7a52', '#55946a', '#2c5e3e'],
  elfBobbles: ['#ffffff', colors.stripeA],
  elfTunics: ['#3f7a52', '#55946a', colors.stripeA, '#b8283a'],
} as const;
