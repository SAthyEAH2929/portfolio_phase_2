/**
 * Mobile Virtual Joystick & Touch Action Controls
 * Provides responsive touch controls for mobile & tablet exploration.
 */

export class Joystick {
  constructor(controls, onInteract) {
    this.controls = controls;
    this.onInteract = onInteract;

    this.container = document.getElementById('joystick-container');
    this.stick = document.getElementById('joystick-knob');
    this.base = document.getElementById('joystick-base');
    this.jumpBtn = document.getElementById('touch-jump-btn');
    this.interactBtn = document.getElementById('touch-interact-btn');

    this.active = false;
    this.touchId = null;
    this.center = { x: 0, y: 0 };
    this.radius = 45; // Max knob displacement

    this.init();
  }

  init() {
    if (!this.container || !this.base || !this.stick) return;

    // Detect if device supports touch
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.innerWidth < 900;
    if (isTouchDevice) {
      this.container.classList.remove('hidden');
    }

    // Touch events for joystick base
    this.base.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.changedTouches[0];
      this.touchId = touch.identifier;
      this.active = true;

      const rect = this.base.getBoundingClientRect();
      this.center = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };

      this.handleTouchMove(touch.clientX, touch.clientY);
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (!this.active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === this.touchId) {
          this.handleTouchMove(touch.clientX, touch.clientY);
          break;
        }
      }
    }, { passive: false });

    const endTouch = (e) => {
      if (!this.active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === this.touchId) {
          this.reset();
          break;
        }
      }
    };

    window.addEventListener('touchend', endTouch);
    window.addEventListener('touchcancel', endTouch);

    // Jump button
    if (this.jumpBtn) {
      this.jumpBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.controls.requestJump();
        this.jumpBtn.classList.add('active');
      }, { passive: false });

      this.jumpBtn.addEventListener('touchend', () => {
        this.jumpBtn.classList.remove('active');
      });
    }

    // Interact button
    if (this.interactBtn) {
      this.interactBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (this.onInteract) this.onInteract();
        this.interactBtn.classList.add('active');
      }, { passive: false });

      this.interactBtn.addEventListener('touchend', () => {
        this.interactBtn.classList.remove('active');
      });
    }
  }

  handleTouchMove(clientX, clientY) {
    let dx = clientX - this.center.x;
    let dy = clientY - this.center.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > this.radius) {
      dx = (dx / dist) * this.radius;
      dy = (dy / dist) * this.radius;
    }

    // Move visual knob
    this.stick.style.transform = `translate(${dx}px, ${dy}px)`;

    // Output normalized inputs: X = right/left, Y = forward/back
    // -dy because screen Y is downward, forward is upward
    const normX = dx / this.radius;
    const normY = -dy / this.radius;

    this.controls.setJoystickInput(normX, normY);
  }

  reset() {
    this.active = false;
    this.touchId = null;
    this.stick.style.transform = `translate(0px, 0px)`;
    this.controls.setJoystickInput(0, 0);
  }
}
