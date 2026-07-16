import Canvas from './canvas';
import GameState, { Map } from './gameState';
import Input from './input';
import GameLoop from './gameLoop';
import Renderer from './render';
import Simulation from './simulation';

export default class Game {
  private canvas: Canvas;
  private input: Input;
  private gameState: GameState;
  private gameLoop: GameLoop;
  private renderer: Renderer;
  private simulation: Simulation;
  private presetMaps: Map[];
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
      // Start game or go to how to play
      if (y > this.menuYPositions.containment - 20 && y < this.menuYPositions.containment + 20) {
        this.gameState.phase = 'mapSelect';
      } else if (y > this.menuYPositions.howToPlay - 20 && y < this.menuYPositions.howToPlay + 20) {
        this.gameState.phase = 'howToPlay';
      }
    } else if (this.gameState.phase === 'mapSelect') {
      // Select a map based on click region
      const mapHeight = 180;
      const mapStart = 180;
      const mapIndex = Math.floor((y - mapStart) / mapHeight);
      if (mapIndex >= 0 && mapIndex < this.presetMaps.length) {
        this.gameState.selectMap(this.presetMaps[mapIndex]);
      }
    } else if (this.gameState.phase === 'howToPlay') {
      this.gameState.phase = 'title';
    } else if (this.gameState.phase === 'buildPhase' && this.gameState.currentRound === 0) {
      // Start first round on click in build area
      if (x < 1000) {
        this.simulationStartRound();
      }
    } else if (this.gameState.phase === 'victory' || this.gameState.phase === 'containmentFailed') {
      // Reset and go back to map select
      if (this.gameState.selectedMap) {
        this.gameState.selectMap(this.gameState.selectedMap);
        this.simulation = new Simulation();
      }
    }
  }

  private simulationStartRound() {
    this.gameState.phase = 'roundPhase';
    this.gameState.buildPhaseTimeRemaining = 15000;
    this.simulation.startRound(this.gameState);
  }

  private update(dt: number) {
    this.gameState.update(dt);
    this.simulation.update(dt, this.gameState);
  }

  private render() {
    this.renderer.render(this.gameState, this.simulation);
  }

  run() {
    this.gameLoop.start();
  }
}
