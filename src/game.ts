import Canvas from './canvas';
import GameState, { Map } from './gameState';
import Input from './input';
import GameLoop from './gameLoop';
import Renderer from './render';
import Simulation from './simulation';
import { Tower, TowerType } from './types';

export default class Game {
  private canvas: Canvas;
  private input: Input;
  private gameState: GameState;
  private gameLoop: GameLoop;
  private renderer: Renderer;
  private simulation: Simulation;
  private presetMaps: Map[];
  private selectedTowerType: TowerType | null = null;
  private selectedTowerId: string | null = null;
  private menuYPositions = { containment: 300, howToPlay: 350 };

  constructor(container: HTMLElement) {
    this.canvas = new Canvas(container);
    this.input = new Input(this.canvas.element);
    this.gameState = new GameState();
    this.renderer = new Renderer(this.canvas.ctx);
    this.simulation = new Simulation();
    this.gameLoop = new GameLoop(this.update.bind(this), this.render.bind(this));

    this.presetMaps = this.createMaps();
    this.setupInputHandlers();
    this.gameState.phase = 'title';
  }

  private createMaps(): Map[] {
    return [
      {
        id: 'easy',
        name: 'SIMPLE PATH',
        difficulty: 'easy',
        topology: 'single',
        pathStyle: 'curved',
        previewPaths: [[
          { x: 100, y: 200 },
          { x: 200, y: 150 },
          { x: 300, y: 200 },
          { x: 400, y: 250 },
          { x: 500, y: 200 },
          { x: 600, y: 300 },
          { x: 700, y: 250 },
          { x: 800, y: 350 },
          { x: 900, y: 300 },
        ]],
      },
      {
        id: 'medium',
        name: 'BRANCHING LANES',
        difficulty: 'medium',
        topology: 'branching',
        pathStyle: 'curved',
        previewPaths: [
          [
            { x: 100, y: 200 },
            { x: 200, y: 180 },
            { x: 300, y: 150 },
            { x: 400, y: 180 },
            { x: 500, y: 160 },
            { x: 600, y: 200 },
            { x: 700, y: 180 },
            { x: 800, y: 220 },
            { x: 900, y: 200 },
          ],
          [
            { x: 100, y: 300 },
            { x: 200, y: 320 },
            { x: 300, y: 350 },
            { x: 400, y: 320 },
            { x: 500, y: 340 },
            { x: 600, y: 300 },
            { x: 700, y: 320 },
            { x: 800, y: 280 },
            { x: 900, y: 300 },
          ],
        ],
      },
      {
        id: 'hard',
        name: 'MULTIPLE PATHS',
        difficulty: 'hard',
        topology: 'multiple',
        pathStyle: 'straight',
        previewPaths: [
          [
            { x: 100, y: 150 },
            { x: 200, y: 150 },
            { x: 200, y: 250 },
            { x: 900, y: 250 },
          ],
          [
            { x: 100, y: 350 },
            { x: 300, y: 350 },
            { x: 300, y: 500 },
            { x: 900, y: 500 },
          ],
          [
            { x: 100, y: 550 },
            { x: 500, y: 550 },
            { x: 500, y: 350 },
            { x: 900, y: 350 },
          ],
        ],
      },
    ];
  }

  private setupInputHandlers() {
    this.canvas.element.addEventListener('click', (e) => {
      const rect = this.canvas.element.getBoundingClientRect();
      const x = (e.clientX - rect.left);
      const y = (e.clientY - rect.top);

      this.handleClick(x, y);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Space') {
        e.preventDefault();
        if (this.gameState.phase === 'roundPhase' || this.gameState.phase === 'paused') {
          this.gameState.isPaused = !this.gameState.isPaused;
        } else if (this.gameState.phase === 'buildPhase') {
          this.simulationStartRound();
        }
      }
      if (e.key === 'Escape') {
        if (this.gameState.phase === 'paused') {
          this.gameState.phase = 'roundPhase';
          this.gameState.isPaused = false;
        } else if (this.gameState.phase === 'roundPhase') {
          this.gameState.phase = 'paused';
          this.gameState.isPaused = true;
        }
      }
      if (e.key === 'm' || e.key === 'M') {
        this.gameState.toggleMute();
      }
    });
  }

  private handleClick(x: number, y: number) {
    if (this.gameState.phase === 'title') {
      if (y > this.menuYPositions.containment - 20 && y < this.menuYPositions.containment + 20) {
        this.gameState.phase = 'mapSelect';
      } else if (y > this.menuYPositions.howToPlay - 20 && y < this.menuYPositions.howToPlay + 20) {
        this.gameState.phase = 'howToPlay';
      }
    } else if (this.gameState.phase === 'mapSelect') {
      const mapHeight = 180;
      const mapStart = 180;
      const mapIndex = Math.floor((y - mapStart) / mapHeight);
      if (mapIndex >= 0 && mapIndex < this.presetMaps.length) {
        this.gameState.selectMap(this.presetMaps[mapIndex]);
      }
    } else if (this.gameState.phase === 'howToPlay') {
      this.gameState.phase = 'title';
    } else if ((this.gameState.phase === 'buildPhase' || this.gameState.phase === 'roundPhase') && x < 1000) {
      // Click on board
      if (this.selectedTowerType) {
        // Attempt to place tower
        const cost = this.getTowerCost(this.selectedTowerType);
        if (this.gameState.spendEnergy(cost)) {
          this.simulation.addTower(this.selectedTowerType, x, y);
          this.selectedTowerType = null;
        }
      } else {
        // Select tower
        for (const tower of this.simulation.towers) {
          const dist = Math.hypot(tower.x - x, tower.y - y);
          if (dist < 20) {
            this.selectTower(tower.id);
            break;
          }
        }
      }
    } else if ((this.gameState.phase === 'buildPhase' || this.gameState.phase === 'roundPhase') && x > 1000) {
      // Click on build panel
      this.handleBuildPanelClick(x, y);
    } else if (this.gameState.phase === 'buildPhase' && this.gameState.currentRound === 0) {
      if (x < 1000) {
        this.simulationStartRound();
      }
    } else if (this.gameState.phase === 'victory' || this.gameState.phase === 'containmentFailed') {
      if (this.gameState.selectedMap) {
        this.gameState.selectMap(this.gameState.selectedMap);
        this.simulation = new Simulation();
      }
    }
  }

  private handleBuildPanelClick(x: number, y: number) {
    const towerTypes: TowerType[] = ['emitter', 'ionizer', 'cleaver', 'reactor', 'beam', 'catalyst', 'moderator'];
    const startY = 130;
    const spacing = 28;

    for (let i = 0; i < towerTypes.length; i++) {
      const towerY = startY + i * spacing;
      if (y > towerY - 10 && y < towerY + 10) {
        const cost = this.getTowerCost(towerTypes[i]);
        if (this.gameState.energy >= cost) {
          this.selectedTowerType = towerTypes[i];
        }
        break;
      }
    }
  }

  private selectTower(towerId: string) {
    // Deselect previous
    const prevTower = this.simulation.getTower(this.selectedTowerId || '');
    if (prevTower) {
      prevTower.selected = false;
    }

    // Select new
    this.selectedTowerId = towerId;
    const tower = this.simulation.getTower(towerId);
    if (tower) {
      tower.selected = true;
    }
  }

  private getTowerCost(type: TowerType): number {
    const costs: Record<TowerType, number> = {
      emitter: 70,
      ionizer: 105,
      cleaver: 150,
      reactor: 240,
      beam: 300,
      catalyst: 165,
      moderator: 150,
    };
    return costs[type];
  }

  private simulationStartRound() {
    this.gameState.phase = 'roundPhase';
    this.gameState.buildPhaseTimeRemaining = 15000;
    this.simulation.startRound(this.gameState);
  }

  private update(dt: number) {
    this.gameState.update(dt);
    this.simulation.update(dt, this.gameState);

    // Handle tower targeting and firing
    if (!this.gameState.isPaused && this.gameState.phase === 'roundPhase') {
      this.updateTowerFiring(dt);
    }
  }

  private updateTowerFiring(dt: number) {
    for (const tower of this.simulation.towers) {
      // Find targets
      const targets = this.simulation.units.filter(unit => {
        const dist = Math.hypot(unit.x - tower.x, unit.y - tower.y);
        return dist < this.getTowerRange(tower.type);
      });

      if (targets.length > 0) {
        // Choose target based on priority
        const target = targets[0]; // Simplified: just take first

        // Fire at target
        const fireRate = this.getTowerFireRate(tower.type);
        if (!tower.fireTimer) tower.fireTimer = 0;
        tower.fireTimer -= dt;

        if (tower.fireTimer <= 0) {
          const damage = this.getTowerDamage(tower.type);
          this.simulation.addProjectile(
            this.getTowerDamageType(tower.type),
            tower.x,
            tower.y,
            target.x,
            target.y,
            damage,
            target.id
          );
          tower.fireAnimation = 0.1;
          tower.fireTimer = 1 / fireRate;
        }
      }
    }
  }

  private getTowerRange(type: TowerType): number {
    const ranges: Record<TowerType, number> = {
      emitter: 100,
      ionizer: 110,
      cleaver: 88,
      reactor: 118,
      beam: 200,
      catalyst: 120,
      moderator: 120,
    };
    return ranges[type];
  }

  private getTowerFireRate(type: TowerType): number {
    const rates: Record<TowerType, number> = {
      emitter: 1.8,
      ionizer: 3.0,
      cleaver: 1.2,
      reactor: 0.6,
      beam: 0.85,
      catalyst: 0,
      moderator: 0,
    };
    return rates[type];
  }

  private getTowerDamage(type: TowerType): number {
    const damages: Record<TowerType, number> = {
      emitter: 1,
      ionizer: 1,
      cleaver: 2,
      reactor: 2,
      beam: 4,
      catalyst: 0,
      moderator: 0,
    };
    return damages[type];
  }

  private getTowerDamageType(type: TowerType) {
    const types: Record<TowerType, 'energy' | 'kinetic' | 'nuclear'> = {
      emitter: 'energy',
      ionizer: 'energy',
      cleaver: 'kinetic',
      reactor: 'nuclear',
      beam: 'energy',
      catalyst: 'energy',
      moderator: 'energy',
    };
    return types[type];
  }

  private render() {
    this.renderer.render(this.gameState, this.simulation);
  }

  run() {
    this.gameLoop.start();
  }
}
