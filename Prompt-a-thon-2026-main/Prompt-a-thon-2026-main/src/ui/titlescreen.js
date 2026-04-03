// ============================================================
// Title Screen Scene
// ============================================================

export class TitleScreen {
    constructor() {
        this.engine = null;
        this.ctx = null;
        this.canvas = null;
        this.timer = 0;
        this.selectedOption = 0;
        this.options = ['NEW GAME', 'CONTINUE', 'CONTROLS'];
        this.hasSave = false;
        this.showControls = false;
        this.buildingSeeds = [];
        for (let i = 0; i < 20; i++) {
            this.buildingSeeds.push({
                x: i * 80 + Math.random() * 30,
                w: 40 + Math.random() * 50,
                h: 100 + Math.random() * 200,
                lit: Math.random()
            });
        }
        this.particles = [];
    }

    onEnter() {
        this.timer = 0;
        this.selectedOption = 0;
        this.showControls = false;
    }

    onExit() {}

    onResize(w, h) {}

    fixedUpdate(dt) {
        this.timer += dt;

        // Floating particles (city dust/embers)
        if (Math.random() < 0.1) {
            this.particles.push({
                x: Math.random() * (this.canvas?.width || 800),
                y: (this.canvas?.height || 600) + 10,
                vx: (Math.random() - 0.5) * 20,
                vy: -Math.random() * 40 - 20,
                size: Math.random() * 3 + 1,
                life: 3 + Math.random() * 3,
                color: Math.random() > 0.5 ? '#FF8C00' : '#FFD700'
            });
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        const input = this.engine?.input;
        if (!input) return;

        if (this.showControls) {
            if (input.isActionJustPressed('jump') || input.isActionJustPressed('pause') || input.isActionJustPressed('attack')) {
                this.showControls = false;
            }
            input.endFrame();
            return;
        }

        if (input.isActionJustPressed('jump') || input.isActionJustPressed('attack')) {
            this.selectOption();
        }

        if (input.keysJustPressed['ArrowUp'] || input.keysJustPressed['KeyW']) {
            this.selectedOption = (this.selectedOption - 1 + this.options.length) % this.options.length;
        }
        if (input.keysJustPressed['ArrowDown'] || input.keysJustPressed['KeyS']) {
            this.selectedOption = (this.selectedOption + 1) % this.options.length;
        }

        input.endFrame();
    }

    selectOption() {
        const opt = this.options[this.selectedOption];
        if (opt === 'NEW GAME') {
            this.engine.switchScene('gameplay', 0.8);
        } else if (opt === 'CONTINUE') {
            if (this.hasSave) {
                this.engine.switchScene('gameplay', 0.8);
            }
        } else if (opt === 'CONTROLS') {
            this.showControls = true;
        }
    }

    render(ctx, alpha) {
        const w = this.engine.width;
        const h = this.engine.height;

        // Dark sky
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#050510');
        grad.addColorStop(0.6, '#0a0a2a');
        grad.addColorStop(1, '#1a0a0a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Stars
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        for (let i = 0; i < 60; i++) {
            const sx = (i * 137 + 50) % w;
            const sy = (i * 97 + 20) % (h * 0.4);
            const twinkle = Math.sin(this.timer * 2 + i) > 0 ? 1 : 0.3;
            ctx.globalAlpha = twinkle * 0.7;
            ctx.fillRect(sx, sy, 1.5, 1.5);
        }
        ctx.globalAlpha = 1;

        // Moon
        ctx.fillStyle = 'rgba(255,240,200,0.8)';
        ctx.beginPath();
        ctx.arc(w * 0.75, h * 0.15, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#050510';
        ctx.beginPath();
        ctx.arc(w * 0.75 + 10, h * 0.15 - 8, 27, 0, Math.PI * 2);
        ctx.fill();

        // Skyline silhouette
        ctx.fillStyle = '#0a0a14';
        for (const b of this.buildingSeeds) {
            const bx = b.x % w;
            ctx.fillRect(bx, h - b.h, b.w, b.h);
            // Random lit windows
            for (let wy = h - b.h + 10; wy < h - 20; wy += 16) {
                for (let wx = bx + 5; wx < bx + b.w - 5; wx += 14) {
                    const lit = Math.sin(wx * 0.3 + wy * 0.2 + this.timer * 0.5 + b.lit * 10) > 0.5;
                    ctx.fillStyle = lit ? 'rgba(255,200,80,0.4)' : 'rgba(0,0,0,0)';
                    ctx.fillRect(wx, wy, 6, 8);
                }
            }
            ctx.fillStyle = '#0a0a14';
        }

        // Ground fog
        ctx.fillStyle = 'rgba(20,10,10,0.6)';
        ctx.fillRect(0, h - 80, w, 80);

        // Floating particles
        for (const p of this.particles) {
            ctx.globalAlpha = Math.min(1, p.life / 1.5) * 0.6;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        // ---- TITLE ----
        const titleY = h * 0.22;
        const titleScale = 1 + Math.sin(this.timer * 1.5) * 0.02;

        ctx.save();
        ctx.translate(w / 2, titleY);
        ctx.scale(titleScale, titleScale);

        // Title shadow
        ctx.fillStyle = 'rgba(200,0,0,0.3)';
        ctx.font = 'bold 52px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SHADOW OF LYARI', 3, 3);

        // Title main
        ctx.fillStyle = '#E74C3C';
        ctx.fillText('SHADOW OF LYARI', 0, 0);

        // Subtitle
        ctx.fillStyle = '#FFD700';
        ctx.font = '16px monospace';
        ctx.fillText('A N   U N D E R C O V E R   O P E R A T I O N', 0, 35);

        ctx.restore();

        // ---- MENU OPTIONS ----
        if (this.showControls) {
            this.drawControls(ctx, w, h);
            return;
        }

        const menuY = h * 0.52;
        for (let i = 0; i < this.options.length; i++) {
            const isSelected = i === this.selectedOption;
            const opt = this.options[i];
            const oY = menuY + i * 45;

            if (opt === 'CONTINUE' && !this.hasSave) {
                ctx.fillStyle = 'rgba(100,100,100,0.4)';
            } else if (isSelected) {
                // Selection highlight
                const pulse = Math.sin(this.timer * 4) * 0.15 + 0.85;
                ctx.fillStyle = `rgba(231,76,60,${0.2 * pulse})`;
                ctx.fillRect(w / 2 - 120, oY - 18, 240, 36);

                ctx.fillStyle = '#FFD700';
                ctx.font = 'bold 20px monospace';
                ctx.fillText('>', w / 2 - 100, oY + 7);
            } else {
                ctx.fillStyle = '#aaa';
            }

            ctx.font = isSelected ? 'bold 20px monospace' : '18px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(opt, w / 2, oY + 7);
        }

        // ---- FOOTER ----
        ctx.fillStyle = 'rgba(150,150,150,0.5)';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('IEEE Computer Society 80th Anniversary Tribute', w / 2, h - 35);
        ctx.fillText('Arrow Keys / WASD to move | Space to jump | J to attack | Shift to dash', w / 2, h - 18);

        // Prompt-a-thon badge
        ctx.fillStyle = '#E74C3C';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'right';
        ctx.fillText('PROMPT-A-THON 2026', w - 15, h - 10);
    }

    drawControls(ctx, w, h) {
        // Controls overlay
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 24px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('CONTROLS', w / 2, h * 0.15);

        const controls = [
            ['MOVE', 'Arrow Keys / WASD'],
            ['JUMP', 'Space / W / Up'],
            ['DOUBLE JUMP', 'Jump again in air'],
            ['WALL JUMP', 'Jump while sliding on wall'],
            ['DASH', 'Shift'],
            ['CROUCH', 'Down / S'],
            ['SLIDE', 'Crouch while running'],
            ['ATTACK', 'J / Z'],
            ['SPECIAL', 'K / X'],
            ['INTEL VISION', 'V / C'],
            ['INTERACT', 'E / F'],
            ['PAUSE', 'Escape / P'],
        ];

        ctx.font = '13px monospace';
        for (let i = 0; i < controls.length; i++) {
            const y = h * 0.25 + i * 28;
            ctx.fillStyle = '#E74C3C';
            ctx.textAlign = 'right';
            ctx.fillText(controls[i][0], w / 2 - 20, y);
            ctx.fillStyle = '#ddd';
            ctx.textAlign = 'left';
            ctx.fillText(controls[i][1], w / 2 + 20, y);
        }

        ctx.fillStyle = '#888';
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Press SPACE to return', w / 2, h - 40);
    }
}
