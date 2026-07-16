import GameState, { Map } from './gameState';
import { Unit, Tower, Projectile, Effect, UnitType, DamageType, TowerType } from './types';

export default class Simulation {
  units: Unit[] = [];
  towers: Tower[] = [];
  projectiles: Projectile[] = [];
  effects: Effect[] = [];
  currentMap: Map | null = null;
  roundActive = false;
  roundUnitsSpawned = 0;
  roundUnitsToSpawn = 0;
  roundTimer = 0;
  spawnTimer = 0;
  spawnInterval = 1.0; // seconds between spawns
  private nextId = 0;

  update(dt: number, gameState: GameState) {
    if (!gameState.selectedMap) return;
    if (gameState.isPaused) return;

    this.currentMap = gameState.selectedMap;

    // Spawn units during round
    if (this.roundActive && this.roundUnitsSpawned < this.roundUnitsToSpawn) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnWaveUnit(gameState);
        this.spawnTimer = this.spawnInterval;
      }
    }

    // Update units
    for (let unit of this.units) {
      this.updateUnit(unit, gameState, dt);
    }

    // Update towers and targeting
    for (let tower of this.towers) {
      this.updateTower(tower, dt);
    }

    // Update projectiles and handle collisions
    for (let projectile of this.projectiles) {
      this.updateProjectile(projectile, gameState, dt);
    }

    // Update effects
    for (let effect of this.effects) {
      effect.age += dt;
      if (effect.age >= effect.duration) {
        effect.removed = true;
      }
    }

    // Cleanup
    this.units = this.units.filter(u => !u.removed);
    this.projectiles = this.projectiles.filter(p => !p.removed);
    this.effects = this.effects.filter(e => !e.removed);

    // Check round completion
    if (this.roundActive && this.units.length === 0 && this.roundUnitsSpawned >= this.roundUnitsToSpawn) {
      this.endRound(gameState);
    }
  }

  private spawnWaveUnit(gameState: GameState) {
    let type: UnitType;
    const round = gameState.currentRound;

    // Vary unit types based on round progression
    if (round < 3) {
      // Early rounds: mostly atoms
      const rand = Math.random();
      type = rand < 0.8 ? 'atom' : (rand < 0.95 ? 'dimer' : 'atom');
    } else if (round < 7) {
      // Mid game: introduce heavier units
      const rand = Math.random();
      const options: UnitType[] = ['atom', 'atom', 'dimer', 'polymer', 'noble', 'isotope'];
      type = options[Math.floor(rand * options.length)];
    } else if (round < 15) {
      // Late game: more variety
      const rand = Math.random();
      const options: UnitType[] = ['atom', 'dimer', 'polymer', 'noble', 'isotope', 'chelate', 'shroud'];
      type = options[Math.floor(rand * options.length)];
    } else {
      // Final rounds: all types including boss potential
      const rand = Math.random();
      if (rand < 0.1) {
        type = 'macromass';
      } else {
        const options: UnitType[] = ['atom', 'polymer', 'isotope', 'chelate', 'shroud'];
        type = options[Math.floor(Math.random() * options.length)];
      }
    }

    const pathIndex = this.roundUnitsSpawned % this.currentMap!.previewPaths.length;
    this.spawnUnit(type, pathIndex);
    this.roundUnitsSpawned++;
  }

  private updateUnit(unit: Unit, gameState: GameState, dt: number) {
    if (!this.currentMap) return;

    // Move unit along path
    const paths = this.currentMap.previewPaths;
    if (paths[unit.pathIndex]) {
      const path = paths[unit.pathIndex];
      unit.pathProgress += unit.speed * dt;

      const pathLength = this.calculatePathLength(path);

      if (unit.pathProgress >= pathLength) {
        // Unit reached collector
        gameState.damageIntegrity(unit.leak);
        this.addEffect('neutralize', unit.x, unit.y);
        unit.removed = true;
      } else {
        // Update position based on progress
        const pos = this.getPositionAlongPath(path, unit.pathProgress);
        unit.x = pos.x;
        unit.y = pos.y;
      }
    }
  }

  private calculatePathLength(path: any[]): number {
    let length = 0;
    for (let i = 1; i < path.length; i++) {
      const dx = path[i].x - path[i - 1].x;
      const dy = path[i].y - path[i - 1].y;
      length += Math.sqrt(dx * dx + dy * dy);
    }
    return length;
  }

  private getPositionAlongPath(path: any[], progress: number): { x: number; y: number } {
    let traveled = 0;
    for (let i = 1; i < path.length; i++) {
      const dx = path[i].x - path[i - 1].x;
      const dy = path[i].y - path[i - 1].y;
      const segmentLen = Math.sqrt(dx * dx + dy * dy);
      if (traveled + segmentLen >= progress) {
        const ratio = (progress - traveled) / segmentLen;
        return {
          x: path[i - 1].x + dx * ratio,
          y: path[i - 1].y + dy * ratio,
        };
      }
      traveled += segmentLen;
    }
    return path[path.length - 1];
  }

  private updateTower(tower: Tower, dt: number) {
    tower.fireAnimation = Math.max(0, tower.fireAnimation - dt);
  }

  private updateProjectile(projectile: Projectile, gameState: GameState, dt: number) {
    const dx = projectile.targetX - projectile.x;
    const dy = projectile.targetY - projectile.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < projectile.speed * dt) {
      projectile.removed = true;
      // Deal damage to target
      if (projectile.targetId) {
        const target = this.units.find(u => u.id === projectile.targetId);
        if (target) {
          this.damageUnit(target, gameState, projectile.damage);
        }
      }
    } else {
      const speed = projectile.speed * dt;
      projectile.x += (dx / dist) * speed;
      projectile.y += (dy / dist) * speed;
      projectile.rotation = Math.atan2(dy, dx);
    }
  }

  private damageUnit(unit: Unit, gameState: GameState, damage: number) {
    if (unit.shells <= 0) return;
    unit.shells -= damage;
    this.addEffect('spark', unit.x, unit.y);
    if (unit.shells <= 0) {
      unit.removed = true;
      // Award energy
      gameState.addEnergy(unit.energy);
      gameState.addScore(unit.energy);
    }
  }

  spawnUnit(type: UnitType, pathIndex: number): Unit {
    const unitStats = this.getUnitStats(type);
    const unit: Unit = {
      id: `unit-${this.nextId++}`,
      type,
      x: 100,
      y: 100,
      pathIndex,
      pathProgress: 0,
      shells: unitStats.shells,
      traits: unitStats.traits,
      speed: unitStats.speed,
      energy: unitStats.energy,
      leak: unitStats.leak,
      removed: false,
    };
    this.units.push(unit);
    return unit;
  }

  addTower(type: TowerType, x: number, y: number): Tower {
    const tower: Tower = {
      id: `tower-${this.nextId++}`,
      type,
      x,
      y,
      tier: 1,
      branch: null,
      targetPriority: 'first',
      inertPriority: false,
      selected: false,
      rotation: 0,
      fireAnimation: 0,
    };
    this.towers.push(tower);
    return tower;
  }

  getTower(id: string): Tower | undefined {
    return this.towers.find(t => t.id === id);
  }

  removeTower(id: string) {
    this.towers = this.towers.filter(t => t.id !== id);
  }

  addProjectile(damageType: DamageType, fromX: number, fromY: number, toX: number, toY: number, damage: number, targetId: string | null) {
    const projectile: Projectile = {
      id: `projectile-${this.nextId++}`,
      damageType,
      x: fromX,
      y: fromY,
      targetX: toX,
      targetY: toY,
      speed: 300,
      damage,
      targetId,
      rotation: 0,
      removed: false,
    };
    this.projectiles.push(projectile);
  }

  addEffect(type: 'spark' | 'split' | 'neutralize' | 'reveal', x: number, y: number) {
    const effect: Effect = {
      id: `effect-${this.nextId++}`,
      type,
      x,
      y,
      age: 0,
      duration: 0.5,
      removed: false,
    };
    this.effects.push(effect);
  }

  startRound(gameState: GameState) {
    if (!this.currentMap) return;
    this.roundActive = true;
    this.roundUnitsSpawned = 0;
    this.roundTimer = 0;
    this.spawnTimer = 0.5; // Start spawning quickly
    this.roundUnitsToSpawn = 8 + 2 * gameState.currentRound;
  }

  private endRound(gameState: GameState) {
    this.roundActive = false;
    const bonus = 20 + 5 * gameState.currentRound;
    gameState.addEnergy(bonus);
    gameState.currentRound++;

    if (gameState.currentRound >= gameState.maxRounds) {
      const victoryBonus = 250 * gameState.integrity;
      gameState.addScore(victoryBonus);
      gameState.setPhase('victory');
    } else {
      gameState.setPhase('buildPhase');
      gameState.buildPhaseTimeRemaining = 15000;
    }
  }

  private getUnitStats(type: UnitType) {
    const stats: Record<UnitType, any> = {
      atom: { shells: 3, traits: [], speed: 80, energy: 6, leak: 3 },
      dimer: { shells: 0, traits: ['bonded'], speed: 50, energy: 5, leak: 1 },
      polymer: { shells: 0, traits: ['bonded'], speed: 40, energy: 10, leak: 2 },
      noble: { shells: 3, traits: ['inert'], speed: 60, energy: 6, leak: 3 },
      isotope: { shells: 5, traits: ['heavy'], speed: 36, energy: 12, leak: 3 },
      chelate: { shells: 0, traits: ['inert', 'bonded'], speed: 48, energy: 12, leak: 2 },
      shroud: { shells: 5, traits: ['inert', 'heavy'], speed: 40, energy: 16, leak: 3 },
      macromass: { shells: 26, traits: ['heavy'], speed: 28, energy: 140, leak: 12 },
    };
    return stats[type];
  }
}
