export class InputHandler {
  constructor(canvas) {
    this.keys = {};
    this.up = false;
    this.down = false;
    this.left = false;
    this.right = false;
    this.drift = false;
    this.enter = false;
    this.restart = false;
    this.mute = false;
    this.clickCoord = null;

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'KeyM') this.mute = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      if (e.code === 'KeyM') this.mute = false;
    });

    if (canvas) {
      canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        this.clickCoord = { x, y };
      });
    }
  }

  update() {
    this.up = !!(this.keys['ArrowUp'] || this.keys['KeyW']);
    this.down = !!(this.keys['ArrowDown'] || this.keys['KeyS']);
    this.left = !!(this.keys['ArrowLeft'] || this.keys['KeyA']);
    this.right = !!(this.keys['ArrowRight'] || this.keys['KeyD']);
    this.drift = !!this.keys['Space'];
    this.enter = !!this.keys['Enter'];
    this.restart = !!this.keys['KeyR'];
  }

  consumeClick() {
    const c = this.clickCoord;
    this.clickCoord = null;
    return c;
  }
}
