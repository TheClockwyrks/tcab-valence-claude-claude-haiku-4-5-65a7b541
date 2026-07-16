export default class GameLoop {
  private updateFn: (dt: number) => void;
  private renderFn: () => void;
  private lastTime = performance.now();
  private animationFrameId: number | null = null;

  constructor(updateFn: (dt: number) => void, renderFn: () => void) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
  }

  start() {
    this.loop();
  }

  stop() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private loop = () => {
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.016); // Cap at 60 FPS
    this.lastTime = now;

    this.updateFn(dt);
    this.renderFn();

    this.animationFrameId = requestAnimationFrame(this.loop);
  };
}
