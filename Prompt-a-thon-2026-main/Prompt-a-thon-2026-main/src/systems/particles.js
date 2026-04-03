// ============================================================
// Particle System - Dust, sparks, blood, explosions, etc.
// ============================================================

export class Particle {
    constructor(x, y, vx, vy, size, color, life = 1) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.size = size;
        this.color = color;
        this.life = life;
        this.maxLife = life;
        this.gravity = 0;
        this.friction = 0.98;
        this.shrink = true;
        this.dead = false;
    }

    update(dt) {
        this.vy += this.gravity * dt * 60;
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.x += this.vx * dt * 60;
        this.y += this.vy * dt * 60;
        this.life -= dt;
        if (this.life <= 0) this.dead = true;
    }

    draw(ctx) {
        const alpha = Math.max(0, this.life / this.maxLife);
        const size = this.shrink ? this.size * alpha : this.size;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(0.5, size), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 500;
    }

    add(particle) {
        if (this.particles.length < this.maxParticles) {
            this.particles.push(particle);
        }
    }

    // Preset: dust puff on landing
    emitDust(x, y, count = 8) {
        for (let i = 0; i < count; i++) {
            const p = new Particle(
                x + (Math.random() - 0.5) * 20,
                y,
                (Math.random() - 0.5) * 3,
                -Math.random() * 2 - 0.5,
                Math.random() * 3 + 2,
                '#8B7355',
                0.6 + Math.random() * 0.3
            );
            p.gravity = 2;
            this.add(p);
        }
    }

    // Preset: run dust trail
    emitRunDust(x, y, dir = 1) {
        const p = new Particle(
            x,
            y,
            -dir * (Math.random() * 2 + 1),
            -Math.random() * 1.5,
            Math.random() * 2 + 1.5,
            '#A0937D',
            0.4 + Math.random() * 0.2
        );
        p.gravity = 1;
        this.add(p);
    }

    // Preset: wall slide sparks
    emitWallSparks(x, y, dir = 1) {
        for (let i = 0; i < 2; i++) {
            const p = new Particle(
                x, y + Math.random() * 10,
                dir * (Math.random() * 2 + 1),
                Math.random() * 2 - 1,
                Math.random() * 2 + 1,
                Math.random() > 0.5 ? '#FFD700' : '#FF8C00',
                0.3 + Math.random() * 0.2
            );
            this.add(p);
        }
    }

    // Preset: dash afterimage trail
    emitDashTrail(x, y, w, h, color = 'rgba(100,180,255,0.5)') {
        const p = new Particle(
            x + Math.random() * w,
            y + Math.random() * h,
            0, 0,
            Math.random() * 3 + 2,
            color,
            0.3
        );
        p.shrink = true;
        this.add(p);
    }

    // Preset: hit impact
    emitHitSparks(x, y, count = 12) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
            const speed = Math.random() * 4 + 2;
            const p = new Particle(
                x, y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                Math.random() * 3 + 1,
                Math.random() > 0.5 ? '#FF4444' : '#FFAA00',
                0.4 + Math.random() * 0.3
            );
            p.gravity = 3;
            this.add(p);
        }
    }

    // Preset: collectible sparkle
    emitCollectSparkle(x, y, color = '#FFD700', count = 10) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            const p = new Particle(
                x, y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                Math.random() * 2 + 1,
                color,
                0.5 + Math.random() * 0.5
            );
            p.gravity = -1;
            this.add(p);
        }
    }

    // Preset: death/explosion burst
    emitExplosion(x, y, count = 30, color1 = '#FF4400', color2 = '#FFAA00') {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 6 + 2;
            const p = new Particle(
                x, y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                Math.random() * 4 + 2,
                Math.random() > 0.5 ? color1 : color2,
                0.6 + Math.random() * 0.4
            );
            p.gravity = 4;
            this.add(p);
        }
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(dt);
            if (this.particles[i].dead) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        for (const p of this.particles) {
            p.draw(ctx);
        }
    }

    clear() {
        this.particles = [];
    }
}
