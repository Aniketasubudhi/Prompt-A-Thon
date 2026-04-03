// ============================================================
// Boss System - Multi-phase bosses with cinematic intros
// ============================================================

export class Boss {
    constructor(x, y, bossId = 'rehman') {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.facingDir = -1;
        this.dead = false;
        this.active = false; // Becomes active when player enters arena
        this.defeated = false;

        const config = Boss.BOSSES[bossId] || Boss.BOSSES.rehman;
        this.bossId = bossId;
        this.name = config.name;
        this.title = config.title;
        this.width = config.width;
        this.height = config.height;
        this.hp = config.hp;
        this.maxHp = config.hp;
        this.damage = config.damage;
        this.speed = config.speed;
        this.color = config.color;
        this.accentColor = config.accentColor;
        this.phases = config.phases;
        this.currentPhase = 0;
        this.patterns = config.patterns;
        this.score = config.score;

        // Combat state
        this.state = 'intro'; // intro, idle, attack, vulnerable, hurt, dying
        this.stateTimer = 0;
        this.attackPattern = 0;
        this.attackTimer = 0;
        this.attackCooldown = 1.5;
        this.hitFlash = 0;
        this.gravity = 800;
        this.grounded = false;
        this.invincible = false;

        // Intro
        this.introTimer = 2.5;
        this.introPlayed = false;

        // Phase tracking
        this.phaseTransitioning = false;
        this.phaseTransitionTimer = 0;

        // Attack-specific state
        this.chargeSpeed = 0;
        this.isCharging = false;
        this.slamming = false;
        this.projectiles = [];
        this.spawnedMinions = [];

        // Visual
        this.shakeAmount = 0;
        this.glowIntensity = 0;
        this.animTimer = 0;
    }

    static BOSSES = {
        rehman: {
            name: 'Rehman Dakait',
            title: 'The Kingpin of Lyari',
            width: 40, height: 52,
            hp: 30, damage: 2, speed: 80,
            color: '#8B0000', accentColor: '#FFD700',
            phases: [1.0, 0.6, 0.3], // HP thresholds for phase changes
            patterns: ['charge', 'slam', 'throw'],
            score: 2000
        },
        aslam: {
            name: 'SP Chaudhary Aslam',
            title: 'The Iron Fist',
            width: 38, height: 50,
            hp: 40, damage: 3, speed: 70,
            color: '#1A237E', accentColor: '#F44336',
            phases: [1.0, 0.5, 0.25],
            patterns: ['shoot', 'baton_rush', 'call_backup'],
            score: 3000
        },
        khanani: {
            name: 'Javed Khanani',
            title: 'The Shadow Banker',
            width: 34, height: 48,
            hp: 35, damage: 2, speed: 90,
            color: '#1B5E20', accentColor: '#4CAF50',
            phases: [1.0, 0.5, 0.2],
            patterns: ['money_toss', 'vault_trap', 'escape_dash'],
            score: 3500
        },
        iqbal: {
            name: 'Major Iqbal',
            title: 'The Cold Strategist',
            width: 36, height: 50,
            hp: 50, damage: 3, speed: 100,
            color: '#2E4053', accentColor: '#E74C3C',
            phases: [1.0, 0.6, 0.3, 0.1],
            patterns: ['tactical_strike', 'grenade', 'sniper', 'command'],
            score: 5000
        },
        bade_sahab: {
            name: 'Bade Sahab',
            title: 'The Puppet Master',
            width: 42, height: 54,
            hp: 60, damage: 4, speed: 60,
            color: '#0D0D0D', accentColor: '#9C27B0',
            phases: [1.0, 0.7, 0.4, 0.15],
            patterns: ['shadow_strike', 'summon', 'cage_trap', 'final_form'],
            score: 10000
        }
    };

    activate() {
        this.active = true;
        this.state = 'intro';
        this.introTimer = 2.5;
    }

    update(dt, playerX, playerY, collision, particles) {
        if (!this.active || this.defeated) return;

        this.animTimer += dt;
        this.hitFlash = Math.max(0, this.hitFlash - dt);
        this.shakeAmount = Math.max(0, this.shakeAmount - dt * 10);
        this.glowIntensity = Math.max(0, this.glowIntensity - dt * 2);

        // Gravity
        this.vy += this.gravity * dt;
        this.vy = Math.min(this.vy, 500);

        // Intro sequence
        if (this.state === 'intro') {
            this.introTimer -= dt;
            this.vx = 0;
            if (this.introTimer <= 0) {
                this.state = 'idle';
                this.introPlayed = true;
            }
            this.applyMovement(dt, collision);
            return;
        }

        // Phase transition
        if (this.phaseTransitioning) {
            this.phaseTransitionTimer -= dt;
            this.invincible = true;
            this.shakeAmount = 3;
            this.glowIntensity = 1;
            this.vx = 0;
            if (this.phaseTransitionTimer <= 0) {
                this.phaseTransitioning = false;
                this.invincible = false;
                this.state = 'idle';
                this.attackTimer = 0.5; // Brief pause after phase change
            }
            this.applyMovement(dt, collision);
            return;
        }

        // Dying
        if (this.state === 'dying') {
            this.stateTimer += dt;
            this.shakeAmount = 2 + this.stateTimer;
            if (this.stateTimer > 3) {
                this.defeated = true;
                this.dead = true;
                if (particles) particles.emitExplosion(
                    this.x + this.width / 2, this.y + this.height / 2, 40
                );
            }
            this.applyMovement(dt, collision);
            return;
        }

        const dx = playerX - (this.x + this.width / 2);
        const dirToPlayer = dx > 0 ? 1 : -1;
        this.facingDir = dirToPlayer;
        const dist = Math.abs(dx);

        this.attackTimer -= dt;

        // State machine
        switch (this.state) {
            case 'idle':
                this.vx = 0;
                if (this.attackTimer <= 0) {
                    this.chooseAttack(dist, dirToPlayer);
                }
                break;

            case 'attack':
                this.executeAttack(dt, playerX, playerY, dirToPlayer, dist, particles);
                break;

            case 'hurt':
                this.stateTimer -= dt;
                if (this.stateTimer <= 0) {
                    this.state = 'idle';
                    this.attackTimer = 0.3;
                }
                break;

            case 'vulnerable':
                this.stateTimer -= dt;
                this.invincible = false;
                if (this.stateTimer <= 0) {
                    this.state = 'idle';
                    this.invincible = false;
                }
                break;
        }

        // Update projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.life <= 0) this.projectiles.splice(i, 1);
        }

        this.applyMovement(dt, collision);
    }

    applyMovement(dt, collision) {
        if (collision) {
            const result = collision.moveAndCollide(
                { x: this.x, y: this.y, width: this.width, height: this.height },
                this.vx * dt, this.vy * dt
            );
            this.x = result.x;
            this.y = result.y;
            if (result.hitBottom) { this.vy = 0; this.grounded = true; }
            else this.grounded = false;
            if (result.hitLeft || result.hitRight) this.vx = 0;
        } else {
            this.x += this.vx * dt;
            this.y += this.vy * dt;
        }
    }

    chooseAttack(dist, dirToPlayer) {
        const phase = this.currentPhase;
        const patterns = this.patterns;
        const patternIdx = Math.min(phase, patterns.length - 1);
        // Cycle through available patterns with some randomness
        this.attackPattern = Math.floor(Math.random() * (patternIdx + 1));
        this.state = 'attack';
        this.stateTimer = 0;
        this.isCharging = false;
        this.slamming = false;
    }

    executeAttack(dt, playerX, playerY, dirToPlayer, dist, particles) {
        const pattern = this.patterns[this.attackPattern] || this.patterns[0];
        this.stateTimer += dt;

        switch (pattern) {
            case 'charge':
                if (this.stateTimer < 0.5) {
                    // Wind up
                    this.vx = 0;
                    this.shakeAmount = 2;
                } else if (this.stateTimer < 1.5) {
                    // Charge forward
                    this.vx = dirToPlayer * this.speed * 3;
                    this.isCharging = true;
                    if (particles) particles.emitRunDust(
                        this.x + this.width / 2, this.y + this.height, -dirToPlayer
                    );
                } else {
                    this.isCharging = false;
                    this.vx = 0;
                    this.state = 'vulnerable';
                    this.stateTimer = 1.5;
                    this.attackTimer = this.attackCooldown;
                }
                break;

            case 'slam':
                if (this.stateTimer < 0.6) {
                    // Jump up
                    if (this.stateTimer < 0.1) this.vy = -500;
                    this.vx = dirToPlayer * this.speed;
                } else if (this.stateTimer < 0.8) {
                    // Hang
                    this.vy = 0;
                } else {
                    // Slam down
                    this.vy = 800;
                    if (this.grounded && !this.slamming) {
                        this.slamming = true;
                        this.shakeAmount = 8;
                        if (particles) particles.emitExplosion(
                            this.x + this.width / 2, this.y + this.height, 15, '#8B4513', '#FFD700'
                        );
                        // End attack after slam lands
                        this.state = 'idle';
                        this.attackTimer = this.attackCooldown * 0.8;
                    }
                }
                break;

            case 'throw':
            case 'money_toss':
            case 'shoot':
                if (this.stateTimer < 0.3) {
                    this.vx = 0;
                } else if (this.stateTimer < 0.5) {
                    // Fire projectile
                    if (!this._fired) {
                        this._fired = true;
                        const count = 1 + this.currentPhase;
                        for (let i = 0; i < count; i++) {
                            const spread = (i - (count - 1) / 2) * 0.2;
                            const angle = Math.atan2(
                                playerY - this.y,
                                playerX - this.x
                            ) + spread;
                            this.projectiles.push({
                                x: this.x + this.width / 2,
                                y: this.y + this.height / 3,
                                vx: Math.cos(angle) * 250,
                                vy: Math.sin(angle) * 250,
                                width: 8, height: 8,
                                damage: this.damage,
                                life: 3,
                                color: this.accentColor
                            });
                        }
                    }
                } else {
                    this._fired = false;
                    this.state = 'idle';
                    this.attackTimer = this.attackCooldown;
                }
                break;

            default:
                // Generic melee rush
                if (this.stateTimer < 0.3) {
                    this.vx = 0;
                } else if (this.stateTimer < 1.0) {
                    this.vx = dirToPlayer * this.speed * 2;
                } else {
                    this.state = 'idle';
                    this.attackTimer = this.attackCooldown;
                }
                break;
        }
    }

    takeDamage(amount, knockbackDir = 0) {
        if (this.dead || this.invincible) return;

        this.hp -= amount;
        this.hitFlash = 0.12;
        this.shakeAmount = 4;
        this.glowIntensity = 0.8;

        if (this.hp <= 0) {
            this.hp = 0;
            this.state = 'dying';
            this.stateTimer = 0;
            this.invincible = true;
            return;
        }

        // Check for phase transition
        const hpRatio = this.hp / this.maxHp;
        for (let i = this.phases.length - 1; i >= 0; i--) {
            if (hpRatio <= this.phases[i] && this.currentPhase < i) {
                this.currentPhase = i;
                this.phaseTransitioning = true;
                this.phaseTransitionTimer = 1.5;
                this.state = 'hurt';
                this.stateTimer = 0.5;

                // Phase-up stats
                this.speed *= 1.15;
                this.attackCooldown *= 0.85;
                break;
            }
        }

        // Knockback
        if (!this.phaseTransitioning) {
            this.vx = knockbackDir * 80;
            this.vy = -60;
            this.state = 'hurt';
            this.stateTimer = 0.4;
        }
    }

    draw(ctx) {
        if (this.defeated) return;

        ctx.save();

        // Screen shake offset
        const sx = (Math.random() - 0.5) * this.shakeAmount;
        const sy = (Math.random() - 0.5) * this.shakeAmount;

        // Hit flash
        if (this.hitFlash > 0) {
            ctx.filter = 'brightness(2.5)';
        }

        // Death flashing
        if (this.state === 'dying') {
            if (Math.floor(this.stateTimer * 15) % 2 === 0) {
                ctx.globalAlpha = 0.6;
            }
        }

        ctx.translate(this.x + this.width / 2 + sx, this.y + this.height / 2 + sy);
        ctx.scale(this.facingDir, 1);
        ctx.translate(-this.width / 2, -this.height / 2);

        const w = this.width;
        const h = this.height;

        // Glow aura
        if (this.glowIntensity > 0 || this.phaseTransitioning) {
            const glow = this.phaseTransitioning ? 1 : this.glowIntensity;
            ctx.shadowColor = this.accentColor;
            ctx.shadowBlur = 20 * glow;
        }

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(w / 2, h + 3, w * 0.45, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Legs
        ctx.fillStyle = '#111';
        const legAnim = this.state === 'attack' || this.vx !== 0
            ? Math.sin(this.animTimer * 10) * 4 : 0;
        ctx.fillRect(6, h - 16 + legAnim, 8, 14);
        ctx.fillRect(w - 14, h - 16 - legAnim, 8, 14);

        // Boots
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(4, h - 4 + legAnim, 10, 4);
        ctx.fillRect(w - 16, h - 4 - legAnim, 10, 4);

        // Body (larger than normal enemies)
        ctx.fillStyle = this.color;
        ctx.fillRect(2, 10, w - 4, h - 26);

        // Accent belt/sash
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(2, h / 2 - 2, w - 4, 4);

        // Arms
        ctx.fillStyle = this.color;
        if (this.isCharging) {
            ctx.fillRect(w - 2, 12, 12, 6); // Arms forward
        } else {
            ctx.fillRect(w - 2, 14, 5, 14);
            ctx.fillRect(-3, 14, 5, 14);
        }

        // Head
        ctx.fillStyle = '#C4956A';
        ctx.fillRect(5, 0, w - 10, 14);

        // Hair/headgear
        ctx.fillStyle = '#111';
        ctx.fillRect(5, 0, w - 10, 5);

        // Eyes - menacing
        ctx.fillStyle = '#fff';
        ctx.fillRect(w - 14, 6, 4, 3);
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(w - 13, 7, 3, 2);

        // Boss-specific visuals
        this.drawBossSpecific(ctx, w, h);

        // Phase indicator dots
        ctx.fillStyle = this.accentColor;
        for (let i = 0; i <= this.currentPhase; i++) {
            ctx.beginPath();
            ctx.arc(w / 2 - 8 + i * 8, -8, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();

        // Draw projectiles
        for (const p of this.projectiles) {
            ctx.save();
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.width / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    drawBossSpecific(ctx, w, h) {
        switch (this.bossId) {
            case 'rehman':
                // Scar across face
                ctx.strokeStyle = '#800';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(w - 16, 4);
                ctx.lineTo(w - 8, 12);
                ctx.stroke();
                // Gold chain
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(8, 10, w - 16, 2);
                break;

            case 'aslam':
                // Police cap
                ctx.fillStyle = '#1A237E';
                ctx.fillRect(3, -3, w - 6, 6);
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(w / 2 - 4, -3, 8, 3); // Badge
                break;

            case 'khanani':
                // Glasses
                ctx.strokeStyle = '#FFD700';
                ctx.lineWidth = 1;
                ctx.strokeRect(w - 16, 5, 5, 4);
                ctx.strokeRect(w - 10, 5, 5, 4);
                // Tie
                ctx.fillStyle = '#4CAF50';
                ctx.fillRect(w / 2 - 2, 12, 4, 10);
                break;

            case 'iqbal':
                // Military beret
                ctx.fillStyle = '#2E4053';
                ctx.fillRect(3, -2, w - 6, 5);
                ctx.fillStyle = '#E74C3C';
                ctx.fillRect(w - 12, -2, 3, 3); // Star
                // Medals
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(8, 14, 3, 3);
                ctx.fillRect(13, 14, 3, 3);
                break;

            case 'bade_sahab':
                // Shadow aura
                ctx.fillStyle = 'rgba(128,0,255,0.3)';
                ctx.fillRect(-4, -4, w + 8, h + 8);
                // Crown/turban
                ctx.fillStyle = '#4A0080';
                ctx.fillRect(4, -4, w - 8, 7);
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(w / 2 - 3, -6, 6, 4); // Gem
                break;
        }
    }

    // Get boss HP bar info for HUD
    getHPInfo() {
        return {
            name: this.name,
            title: this.title,
            hp: this.hp,
            maxHp: this.maxHp,
            phase: this.currentPhase,
            color: this.accentColor
        };
    }
}
