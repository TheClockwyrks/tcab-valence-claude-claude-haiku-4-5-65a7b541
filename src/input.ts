export interface InputState {
  mouseX: number;
  mouseY: number;
  mouseDown: boolean;
  keys: Set<string>;
}

export default class Input {
  state: InputState = {
    mouseX: 0,
    mouseY: 0,
    mouseDown: false,
    keys: new Set(),
  };

  constructor(canvas: HTMLCanvasElement) {
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.state.mouseX = e.clientX - rect.left;
      this.state.mouseY = e.clientY - rect.top;
    });

    canvas.addEventListener('mousedown', () => {
      this.state.mouseDown = true;
    });

    canvas.addEventListener('mouseup', () => {
      this.state.mouseDown = false;
    });

    document.addEventListener('keydown', (e) => {
      this.state.keys.add(e.key.toLowerCase());
    });

    document.addEventListener('keyup', (e) => {
      this.state.keys.delete(e.key.toLowerCase());
    });
  }

  isKeyPressed(key: string): boolean {
    return this.state.keys.has(key.toLowerCase());
  }
}
