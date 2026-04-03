// ============================================================
// SHADOW OF LYARI - Core Game Engine
// A gritty espionage-thriller 2D platformer
// ============================================================

export class Engine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.lastTime = 0;
        this.deltaTime = 0;
        this.fixedStep = 1 / 60;
        this.accumulator = 0;
        this.frames = 0;
        this.running = false;
        this.scenes = {};
        this.currentScene = null;
        this.globalAlpha = 1;
        this.transitionState = null; // { from, to, progress, duration }

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        if (this.currentScene && this.scenes[this.currentScene]?.onResize) {
            this.scenes[this.currentScene].onResize(this.width, this.height);
        }
    }

    addScene(name, scene) {
        this.scenes[name] = scene;
        scene.engine = this;
        scene.ctx = this.ctx;
        scene.canvas = this.canvas;
    }

    switchScene(name, transitionDuration = 0.5) {
        if (transitionDuration > 0 && this.currentScene) {
            this.transitionState = {
                from: this.currentScene,
                to: name,
                progress: 0,
                duration: transitionDuration
            };
        } else {
            if (this.currentScene && this.scenes[this.currentScene]?.onExit) {
                this.scenes[this.currentScene].onExit();
            }
            this.currentScene = name;
            if (this.scenes[name]?.onEnter) {
                this.scenes[name].onEnter();
            }
        }
    }

    start(initialScene) {
        this.currentScene = initialScene;
        if (this.scenes[initialScene]?.onEnter) {
            this.scenes[initialScene].onEnter();
        }
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    loop(timestamp) {
        if (!this.running) return;

        this.deltaTime = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;
        this.accumulator += this.deltaTime;

        // Fixed timestep updates
        while (this.accumulator >= this.fixedStep) {
            this.fixedUpdate(this.fixedStep);
            this.accumulator -= this.fixedStep;
        }

        // Render
        this.render(this.accumulator / this.fixedStep);
        this.frames++;

        requestAnimationFrame((t) => this.loop(t));
    }

    fixedUpdate(dt) {
        // Handle scene transitions
        if (this.transitionState) {
            this.transitionState.progress += dt / this.transitionState.duration;
            if (this.transitionState.progress >= 1) {
                const to = this.transitionState.to;
                if (this.scenes[this.currentScene]?.onExit) {
                    this.scenes[this.currentScene].onExit();
                }
                this.currentScene = to;
                if (this.scenes[to]?.onEnter) {
                    this.scenes[to].onEnter();
                }
                this.transitionState = null;
            }
            return;
        }

        const scene = this.scenes[this.currentScene];
        if (scene?.fixedUpdate) scene.fixedUpdate(dt);
    }

    render(alpha) {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        if (this.transitionState) {
            const p = this.transitionState.progress;
            // Fade to black, then fade in
            if (p < 0.5) {
                const scene = this.scenes[this.transitionState.from];
                if (scene?.render) scene.render(ctx, alpha);
                ctx.fillStyle = `rgba(0,0,0,${p * 2})`;
                ctx.fillRect(0, 0, this.width, this.height);
            } else {
                const scene = this.scenes[this.transitionState.to];
                if (scene?.render) scene.render(ctx, alpha);
                ctx.fillStyle = `rgba(0,0,0,${(1 - p) * 2})`;
                ctx.fillRect(0, 0, this.width, this.height);
            }
            return;
        }

        const scene = this.scenes[this.currentScene];
        if (scene?.render) scene.render(ctx, alpha);
    }

    stop() {
        this.running = false;
    }
}
