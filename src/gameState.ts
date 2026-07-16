export type GamePhase = 'title' | 'mapSelect' | 'howToPlay' | 'buildPhase' | 'roundPhase' | 'paused' | 'victory' | 'containmentFailed';

export interface Map {
  id: string;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topology: 'single' | 'branching' | 'multiple';
  pathStyle: 'curved' | 'straight';
  previewPaths: Array<Array<{ x: number; y: number }>>;
}

export default class GameState {
  phase: GamePhase = 'title';
  selectedMap: Map | null = null;
  currentRound = 0;
  maxRounds = 20;
  energy = 500;
  integrity = 100;
  score = 0;
  isPaused = false;
  buildPhaseTimeRemaining = 15000; // ms
  muted = false;

  setPhase(phase: GamePhase) {
    this.phase = phase;
  }

  selectMap(map: Map) {
    this.selectedMap = map;
    this.currentRound = 0;
    this.energy = 500;
    this.integrity = 100;
    this.score = 0;
    this.buildPhaseTimeRemaining = 15000; // Opening build phase is unlimited, but we'll use this for rounds
    this.phase = 'buildPhase';
  }

  update(dt: number) {
    if (this.phase === 'buildPhase' && this.currentRound > 0 && this.buildPhaseTimeRemaining > 0) {
      this.buildPhaseTimeRemaining -= dt * 1000;
    }
  }

  addEnergy(amount: number) {
    this.energy = Math.max(0, this.energy + amount);
  }

  spendEnergy(amount: number): boolean {
    if (this.energy >= amount) {
      this.energy -= amount;
      return true;
    }
    return false;
  }

  damageIntegrity(amount: number) {
    this.integrity = Math.max(0, this.integrity - amount);
    if (this.integrity <= 0) {
      this.phase = 'containmentFailed';
    }
  }

  addScore(amount: number) {
    this.score += amount;
  }

  toggleMute() {
    this.muted = !this.muted;
  }
}
