import GameState from './gameState';
import Simulation from './simulation';
import { Unit, Tower } from './types';

export default class Renderer {
  private ctx: CanvasRenderingContext2D;
  private imageCache = new Map<string, HTMLImageElement>();
  private animFrameCache = new Map<string, HTMLImageElement[]>();

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  render(gameState: GameState, simulation: Simulation) {
    const ctx = this.ctx;
    ctx.fillStyle = '#090d13';
    ctx.fillRect(0, 0, 1280, 720);

    switch (gameState.phase) {
      case 'title':
        this.renderTitle(gameState);
        break;
      case 'mapSelect':
        this.renderMapSelect(gameState);
        break;
      case 'howToPlay':
        this.renderHowToPlay();
        break;
      case 'buildPhase':
      case 'roundPhase':
        this.renderBoard(gameState, simulation);
        break;
      case 'paused':
        this.renderBoard(gameState, simulation);
        this.renderPauseMenu();
        break;
      case 'victory':
        this.renderVictory(gameState);
        break;
      case 'containmentFailed':
        this.renderGameOver(gameState);
        break;
    }
  }

  private renderTitle(gameState: GameState) {
    const ctx = this.ctx;

    // Title
    ctx.fillStyle = '#e8eef5';
    ctx.font = 'bold 80px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VALENCE', 640, 150);

    // Tagline
    ctx.font = '16px "Courier New", monospace';
    ctx.fillStyle = '#93a2b2';
    ctx.fillText('Break matter down before it reaches the collector', 640, 200);

    // Menu items
    ctx.font = '20px "Courier New", monospace';
    ctx.fillStyle = '#46d6e6';
    ctx.textAlign = 'center';
    ctx.fillText('CONTAINMENT', 640, 300);

    ctx.fillStyle = '#93a2b2';
    ctx.fillText('HOW TO PLAY', 640, 350);

    ctx.font = '12px "Courier New", monospace';
    ctx.fillStyle = '#5d6b7a';
    ctx.fillText('Click to select', 640, 400);
  }

  private renderMapSelect(gameState: GameState) {
    const ctx = this.ctx;
    ctx.fillStyle = '#e8eef5';
    ctx.font = 'bold 40px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SELECT MAP', 640, 80);

    // Show maps
    ctx.font = '18px "Courier New", monospace';
    const maps = [
      { name: 'SIMPLE PATH', difficulty: 'EASY', y: 220 },
      { name: 'BRANCHING LANES', difficulty: 'MEDIUM', y: 340 },
      { name: 'MULTIPLE PATHS', difficulty: 'HARD', y: 460 },
    ];

    for (const map of maps) {
      ctx.fillStyle = '#46d6e6';
      ctx.fillText(map.name, 640, map.y);
      ctx.font = '12px "Courier New", monospace';
      ctx.fillStyle = '#93a2b2';
      ctx.fillText(`(${map.difficulty})`, 640, map.y + 25);
      ctx.font = '18px "Courier New", monospace';
    }

    // Back option
    ctx.font = '14px "Courier New", monospace';
    ctx.fillStyle = '#5d6b7a';
    ctx.fillText('(Click to select)', 640, 600);
  }

  private renderHowToPlay() {
    const ctx = this.ctx;
    ctx.fillStyle = '#e8eef5';
    ctx.font = 'bold 30px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HOW TO PLAY', 640, 60);

    ctx.font = '13px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#93a2b2';

    const lines = [
      'Break down matter units before they reach the collector.',
      'Matter has hit points (shells) stripped by damage.',
      '',
      'TRAITS:',
      '  Bonded: Extra bond pool. Any tower chips it, kinetic fastest.',
      '  Heavy: Only kinetic/nuclear damage. Decays to particles.',
      '  Inert: Untargetable until detected.',
      '',
      'TOWERS:',
      '  Emitter (energy), Ionizer (energy), Cleaver (kinetic)',
      '  Reactor (nuclear), Beam (energy)',
      '  Catalyst (reveal/excite), Moderator (slow)',
      '',
      'ECONOMY: Energy from neutralized units. Spend on towers.',
      'INTEGRITY: Lost when units leak. Reaches 0 = game over.',
      'SCORING: Energy value + round bonus + victory bonus.',
    ];

    let y = 110;
    for (const line of lines) {
      ctx.fillText(line, 100, y);
      y += 22;
    }

    ctx.font = '12px "Courier New", monospace';
    ctx.fillStyle = '#5d6b7a';
    ctx.fillText('(Click to return)', 640, 700);
  }

  private renderBoard(gameState: GameState, simulation: Simulation) {
    const ctx = this.ctx;

    // Draw board substrate
    ctx.fillStyle = '#10171f';
    ctx.fillRect(0, 56, 1000, 664);

    // Draw paths
    if (gameState.selectedMap) {
      this.renderPaths(gameState.selectedMap);
    }

    // Draw units
    for (const unit of simulation.units) {
      this.renderUnit(unit);
    }

    // Draw projectiles
    for (const projectile of simulation.projectiles) {
      this.renderProjectile(projectile);
    }

    // Draw towers
    for (const tower of simulation.towers) {
      this.renderTower(tower);
    }

    // Draw effects
    for (const effect of simulation.effects) {
      this.renderEffect(effect);
    }

    // Draw HUD
    this.renderStatusBar(gameState);
    this.renderBuildPanel(gameState, simulation);
  }

  private renderPaths(map: any) {
    const ctx = this.ctx;

    // Draw path track
    for (const path of map.previewPaths) {
      ctx.strokeStyle = '#22303e';
      ctx.lineWidth = 50;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (path.length > 0) {
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) {
          ctx.lineTo(path[i].x, path[i].y);
        }
        ctx.stroke();
      }

      // Draw flow glow
      ctx.strokeStyle = '#3d6b8c';
      ctx.lineWidth = 24;
      ctx.beginPath();
      if (path.length > 0) {
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) {
          ctx.lineTo(path[i].x, path[i].y);
        }
        ctx.stroke();
      }
    }

    // Draw inlets and collectors
    for (const path of map.previewPaths) {
      if (path.length > 0) {
        // Inlet
        ctx.fillStyle = '#3d6b8c';
        ctx.fillRect(path[0].x - 12, path[0].y - 12, 24, 24);

        // Collector
        ctx.fillStyle = '#ff5a52';
        ctx.fillRect(path[path.length - 1].x - 12, path[path.length - 1].y - 12, 24, 24);
      }
    }
  }

  private renderUnit(unit: Unit) {
    const ctx = this.ctx;

    // Draw nucleus orb
    const colors: Record<string, string> = {
      atom: '#7fe0a0',
      dimer: '#7fe0a0',
      polymer: '#7fe0a0',
      noble: '#c4cbd6',
      isotope: '#c7e14a',
      chelate: '#c4cbd6',
      shroud: '#c7e14a',
      macromass: '#a45cff',
    };

    ctx.fillStyle = colors[unit.type];
    ctx.fillRect(unit.x - 8, unit.y - 8, 16, 16);

    // Draw shells (simple circles for now)
    if (unit.shells > 0 && !unit.traits.includes('bonded')) {
      ctx.strokeStyle = '#eaf3ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(unit.x, unit.y, 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw inert mark if inert
    if (unit.traits.includes('inert')) {
      ctx.strokeStyle = '#5d6b7a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(unit.x, unit.y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private renderProjectile(projectile: any) {
    const ctx = this.ctx;
    const colors: Record<string, string> = {
      energy: '#4aa6ff',
      kinetic: '#ff8646',
      nuclear: '#ff5470',
    };
    ctx.fillStyle = colors[projectile.damageType] || '#ffcf4a';
    ctx.save();
    ctx.translate(projectile.x, projectile.y);
    ctx.rotate(projectile.rotation);
    ctx.fillRect(-6, -2, 12, 4);
    ctx.restore();
  }

  private renderTower(tower: Tower) {
    const ctx = this.ctx;
    const colors: Record<string, string> = {
      emitter: '#8fb9ff',
      ionizer: '#4aa6ff',
      cleaver: '#ff8646',
      reactor: '#ff5470',
      beam: '#c9f24a',
      catalyst: '#e267c8',
      moderator: '#46d6c2',
    };

    ctx.fillStyle = colors[tower.type];
    ctx.fillRect(tower.x - 12, tower.y - 12, 24, 24);

    if (tower.tier > 1) {
      ctx.strokeStyle = '#ffcf4a';
      ctx.lineWidth = 2;
      ctx.strokeRect(tower.x - 14, tower.y - 14, 28, 28);
    }

    if (tower.selected) {
      ctx.strokeStyle = '#46d6e6';
      ctx.lineWidth = 3;
      ctx.strokeRect(tower.x - 16, tower.y - 16, 32, 32);

      // Draw range
      ctx.strokeStyle = 'rgba(70, 214, 230, 0.2)';
      ctx.lineWidth = 1;
      const range = this.getTowerRange(tower.type);
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, range, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private getTowerRange(type: any): number {
    const ranges: Record<string, number> = {
      emitter: 100,
      ionizer: 110,
      cleaver: 88,
      reactor: 118,
      beam: 200,
      catalyst: 120,
      moderator: 120,
    };
    return ranges[type] || 100;
  }

  private renderEffect(effect: any) {
    const ctx = this.ctx;
    const alpha = 1 - (effect.age / effect.duration);
    ctx.globalAlpha = Math.max(0, alpha);

    switch (effect.type) {
      case 'spark':
        ctx.fillStyle = '#ffcf4a';
        const size = 15 * (1 - alpha);
        ctx.fillRect(effect.x - size / 2, effect.y - size / 2, size, size);
        break;
      case 'neutralize':
        ctx.fillStyle = '#46d6e6';
        const neutSize = 20 * (1 - alpha);
        ctx.fillRect(effect.x - neutSize / 2, effect.y - neutSize / 2, neutSize, neutSize);
        break;
    }

    ctx.globalAlpha = 1;
  }

  private renderStatusBar(gameState: GameState) {
    const ctx = this.ctx;
    ctx.fillStyle = '#121821';
    ctx.fillRect(0, 0, 1280, 56);

    ctx.fillStyle = '#e8eef5';
    ctx.font = '14px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ENERGY: ' + gameState.energy, 20, 22);
    ctx.fillText('INTEGRITY: ' + gameState.integrity, 20, 42);

    ctx.textAlign = 'right';
    ctx.fillText('ROUND ' + (gameState.currentRound + 1) + ' / ' + gameState.maxRounds, 1250, 22);
    ctx.fillText('SCORE: ' + gameState.score, 1250, 42);
  }

  private renderBuildPanel(gameState: GameState, simulation: Simulation) {
    const ctx = this.ctx;
    ctx.fillStyle = '#121821';
    ctx.fillRect(1000, 56, 280, 664);

    ctx.fillStyle = '#e8eef5';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('TOWERS', 1020, 100);

    // Show towers for sale
    const towers = [
      { name: 'Emitter', cost: 70 },
      { name: 'Ionizer', cost: 105 },
      { name: 'Cleaver', cost: 150 },
      { name: 'Reactor', cost: 240 },
      { name: 'Beam', cost: 300 },
      { name: 'Catalyst', cost: 165 },
      { name: 'Moderator', cost: 150 },
    ];

    let y = 130;
    ctx.font = '11px "Courier New", monospace';
    for (const tower of towers) {
      const affordable = gameState.energy >= tower.cost;
      ctx.fillStyle = affordable ? '#46d6e6' : '#5d6b7a';
      ctx.fillText(`${tower.name}: ${tower.cost}E`, 1020, y);
      y += 28;
    }

    // Show round info and start button
    if (gameState.phase === 'buildPhase') {
      if (gameState.currentRound === 0) {
        ctx.fillStyle = '#e8eef5';
        ctx.font = 'bold 13px "Courier New", monospace';
        ctx.fillText('START ROUND', 1020, 580);
        ctx.font = '11px "Courier New", monospace';
        ctx.fillStyle = '#93a2b2';
        ctx.fillText('(Click board or Space)', 1020, 600);
      } else {
        ctx.font = '13px "Courier New", monospace';
        ctx.fillStyle = '#e8eef5';
        const timeLeft = Math.max(0, gameState.buildPhaseTimeRemaining / 1000).toFixed(1);
        ctx.fillText(`Time: ${timeLeft}s`, 1020, 580);
        ctx.font = '11px "Courier New", monospace';
        ctx.fillStyle = '#93a2b2';
        ctx.fillText('(Space to start)', 1020, 600);
      }
    } else if (gameState.phase === 'roundPhase') {
      ctx.fillStyle = '#e8eef5';
      ctx.font = '13px "Courier New", monospace';
      ctx.fillText('ROUND ACTIVE', 1020, 580);
      ctx.font = '11px "Courier New", monospace';
      ctx.fillStyle = '#93a2b2';
      ctx.fillText(gameState.isPaused ? '(PAUSED - Space)' : '(Space to pause)', 1020, 600);
    }
  }

  private renderPauseMenu() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, 1280, 720);

    ctx.fillStyle = '#e8eef5';
    ctx.font = 'bold 50px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 200);

    ctx.font = '16px "Courier New", monospace';
    ctx.fillStyle = '#93a2b2';
    ctx.fillText('Space to resume', 640, 300);
    ctx.fillText('ESC for menu', 640, 350);
  }

  private renderVictory(gameState: GameState) {
    const ctx = this.ctx;
    ctx.fillStyle = '#e8eef5';
    ctx.font = 'bold 60px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VICTORY', 640, 150);

    ctx.font = '18px "Courier New", monospace';
    ctx.fillText('Score: ' + gameState.score, 640, 250);
    ctx.fillText('Integrity Remaining: ' + gameState.integrity, 640, 300);

    ctx.font = '14px "Courier New", monospace';
    ctx.fillStyle = '#93a2b2';
    ctx.fillText('(Click to play again)', 640, 400);
  }

  private renderGameOver(gameState: GameState) {
    const ctx = this.ctx;
    ctx.fillStyle = '#ff5a52';
    ctx.font = 'bold 60px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CONTAINMENT FAILED', 640, 150);

    ctx.fillStyle = '#e8eef5';
    ctx.font = '18px "Courier New", monospace';
    ctx.fillText('Score: ' + gameState.score, 640, 250);
    ctx.fillText('Round Reached: ' + (gameState.currentRound + 1), 640, 300);

    ctx.font = '14px "Courier New", monospace';
    ctx.fillStyle = '#93a2b2';
    ctx.fillText('(Click to try again)', 640, 400);
  }
}
