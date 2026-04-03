// ============================================================
// Input Manager - Keyboard + Touch + Gamepad
// ============================================================

export class InputManager {
    constructor() {
        this.keys = {};
        this.keysJustPressed = {};
        this.keysJustReleased = {};
        this.previousKeys = {};
        this.touches = [];
        this.touchButtons = {};

        // Action mapping: action -> [keys]
        this.actionMap = {
            left:       ['ArrowLeft', 'KeyA'],
            right:      ['ArrowRight', 'KeyD'],
            jump:       ['Space', 'ArrowUp', 'KeyW'],
            crouch:     ['ArrowDown', 'KeyS'],
            dash:       ['ShiftLeft', 'ShiftRight'],
            attack:     ['KeyJ', 'KeyZ'],
            special:    ['KeyK', 'KeyX'],
            interact:   ['KeyE', 'KeyF'],
            pause:      ['Escape', 'KeyP'],
            switchChar: ['Tab', 'KeyQ'],
            intelVision:['KeyV', 'KeyC'],
        };

        this._bindEvents();
    }

    _bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (!this.keys[e.code]) {
                this.keysJustPressed[e.code] = true;
            }
            this.keys[e.code] = true;
            // Prevent default for game keys
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
            this.keysJustReleased[e.code] = true;
        });

        // Touch events for mobile
        window.addEventListener('touchstart', (e) => {
            e.preventDefault();
            for (const touch of e.changedTouches) {
                this.touches.push({
                    id: touch.identifier,
                    x: touch.clientX,
                    y: touch.clientY
                });
            }
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            e.preventDefault();
            for (const touch of e.changedTouches) {
                const existing = this.touches.find(t => t.id === touch.identifier);
                if (existing) {
                    existing.x = touch.clientX;
                    existing.y = touch.clientY;
                }
            }
        }, { passive: false });

        window.addEventListener('touchend', (e) => {
            for (const touch of e.changedTouches) {
                this.touches = this.touches.filter(t => t.id !== touch.identifier);
            }
        }, { passive: false });
    }

    // Check if an action is currently held
    isAction(action) {
        const bindings = this.actionMap[action];
        if (!bindings) return false;
        return bindings.some(key => this.keys[key]);
    }

    // Check if an action was just pressed this frame
    isActionJustPressed(action) {
        const bindings = this.actionMap[action];
        if (!bindings) return false;
        return bindings.some(key => this.keysJustPressed[key]);
    }

    // Check if an action was just released this frame
    isActionJustReleased(action) {
        const bindings = this.actionMap[action];
        if (!bindings) return false;
        return bindings.some(key => this.keysJustReleased[key]);
    }

    // Get horizontal axis (-1, 0, 1)
    getAxis() {
        let x = 0;
        if (this.isAction('left')) x -= 1;
        if (this.isAction('right')) x += 1;
        return x;
    }

    // Call at end of each frame to clear just-pressed/released
    endFrame() {
        this.keysJustPressed = {};
        this.keysJustReleased = {};
    }
}
