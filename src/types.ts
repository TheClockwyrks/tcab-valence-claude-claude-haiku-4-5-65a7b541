export type DamageType = 'energy' | 'kinetic' | 'nuclear';
export type UnitTrait = 'bonded' | 'heavy' | 'inert';
export type TowerType = 'emitter' | 'ionizer' | 'cleaver' | 'reactor' | 'beam' | 'catalyst' | 'moderator';
export type TargetingPriority = 'first' | 'last' | 'nearest' | 'farthest' | 'strongest' | 'weakest';
export type TowerBranch = 'A' | 'B';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Unit {
  id: string;
  type: UnitType;
  x: number;
  y: number;
  pathIndex: number;
  pathProgress: number;
  shells: number;
  traits: UnitTrait[];
  speed: number;
  energy: number;
  leak: number;
  removed: boolean;
}

export type UnitType = 'atom' | 'dimer' | 'polymer' | 'noble' | 'isotope' | 'chelate' | 'shroud' | 'macromass';

export interface Tower {
  id: string;
  type: TowerType;
  x: number;
  y: number;
  tier: 1 | 2 | 3;
  branch: TowerBranch | null;
  targetPriority: TargetingPriority;
  inertPriority: boolean;
  selected: boolean;
  rotation: number;
  fireAnimation: number;
  fireTimer?: number;
}

export interface Projectile {
  id: string;
  damageType: DamageType;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  damage: number;
  targetId: string | null;
  rotation: number;
  removed: boolean;
}

export interface Effect {
  id: string;
  type: 'spark' | 'split' | 'neutralize' | 'reveal';
  x: number;
  y: number;
  age: number;
  duration: number;
  removed: boolean;
}

export interface AssetManager {
  getImage(name: string): HTMLImageElement;
  getAnimationFrames(name: string): HTMLImageElement[];
  getAudio(name: string): AudioBuffer;
}
