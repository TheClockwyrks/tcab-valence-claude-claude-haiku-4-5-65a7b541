export default class Canvas {
  element: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private scale = 1;

  constructor(container: HTMLElement) {
    this.element = document.createElement('canvas');
    this.element.width = this.width;
    this.element.height = this.height;
    container.appendChild(this.element);

    const ctx = this.element.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D context');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;

    window.addEventListener('resize', () => this.handleResize());
    this.handleResize();
  }

  private handleResize() {
    const win = window;
    const availWidth = win.innerWidth;
    const availHeight = win.innerHeight;

    const scaleW = availWidth / this.width;
    const scaleH = availHeight / this.height;
    this.scale = Math.min(scaleW, scaleH, 1);

    this.element.style.position = 'absolute';
    this.element.style.left = '50%';
    this.element.style.top = '50%';
    this.element.style.transform = `translate(-50%, -50%) scale(${this.scale})`;
    this.element.style.transformOrigin = '0 0';
    this.element.style.width = (this.width * this.scale) + 'px';
    this.element.style.height = (this.height * this.scale) + 'px';
  }

  getWidth() { return this.width; }
  getHeight() { return this.height; }
}
