// ============================================================
// Enemy System - Base class + enemy types for Shadow of Lyari
// ============================================================

export class Enemy {
    constructor(x, y, type = 'thug') {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.facingDir = -1;
        this.dead = false;
        this.active = true;
        this.deathTimer = 0;
        this.hitFlash = 0;
        this.type = type;

        const config = Enemy.TYPES[type] || Enemy.TYPES.thug;
        this.width = config.width;
        this.height = config.height;
        this.hp = config.hp;
        this.maxHp = config.hp;
        this.speed = config.speed;
        this.damage = config.damage;
        this.color = config.color;
        this.accentColor = config.accentColor;
        this.behavior = config.behavior;
        this.detectionRange = config.detectionRange;
        this.attackRange = config.attackRange;
        this.attackCooldown = config.attackCooldown;
        this.attackTimer = 0;
        this.score = config.score;

        // AI state
        this.aiState = 'idle'; // idle, patrol, chase, attack, hurt, dead
        this.patrolDir = 1;
        this.patrolDistance = config.patrolDistance || 120;
        this.patrolOriginX = x;
        this.stateTimer = 0;
        this.gravity = 800;
        this.grounded = false;
        this.alertTimer = 0; // Visual alert indicator
    }

    static TYPES = {
        thug: {
            width: 22, height: 32,
            hp: 2, speed: 60, damage: 1,
            color: '#5D4037', accentColor: '#FF5722',
            behavior: 'patrol', detectionRange: 150, attackRange: 30,
            attackCooldown: 1.0, patrolDistance: 120, score: 100
        },
        knifer: {
            width: 20, height: 30,
            hp: 1, speed: 100, damage: 2,
            color: '#4A148C', accentColor: '#E040FB',
            behavior: 'chase', detectionRange: 200, attackRange: 24,
            attackCooldown: 0.6, patrolDistance: 80, score: 150
        },
        gunner: {
            width: 24, height: 34,
            hp: 2, speed: 40, damage: 1,
            color: '#1B5E20', accentColor: '#76FF03',
            behavior: 'ranged', detectionRange: 300, attackRange: 250,
            attackCooldown: 2.0, patrolDistance: 60, score: 200
        },
        enforcer: {
            width: 28, height: 38,
            hp: 4, speed: 45, damage: 2,
            color: '#263238', accentColor: '#FF3D00',
            behavior: 'patrol', detectionRange: 120, attackRange: 35,
            attackCooldown: 1.5, patrolDistance: 80, score: 250
        },
        scout: {
            width: 18, height: 28,
            hp: 1, speed: 120, damage: 1,
            color: '#37474F', accentColor: '#00BCD4',
            behavior: 'chase', detectionRange: 250, attackRange: 20,
            attackCooldown: 0.8, patrolDistance: 150, score: 120
        },
        corruptCop: {
            width: 24, height: 36,
            hp: 3, speed: 55, damage: 2,
            color: '#1A237E', accentColor: '#FFC107',
            behavior: 'patrol', detectionRange: 200, attackRange: 40,
            attackCooldown: 1.2, patrolDistance: 100, score: 300
        }
    };

    update(dt, playerX, playerY, collision, projectiles) {
        if (this.dead) {
            this.deathTimer += dt;
            this.y += 50 * dt; // Fall
            return;
        }

        this.hitFlash = Math.max(0, this.hitFlash - dt);
        this.attackTimer -= dt;
        this.stateTimer += dt;

        // Gravity
        this.vy += this.gravity * dt;
        this.vy = Math.min(this.vy, 500);

        // Distance to player
        const dx = playerX - (this.x + this.width / 2);
        const dy = playerY - (this.y + this.height / 2);
        const dist = Math.sqrt(dx * dx + dy * dy);
        const dirToPlayer = dx > 0 ? 1 : -1;

        // AI behavior
        switch (this.behavior) {
            case 'patrol':
            case 'chase':
                this.updatePatrolChase(dt, dist, dirToPlayer, dx, dy);
                break;
            case 'ranged':
                this.updateRanged(dt, dist, dirToPlayer, dx, dy, projectiles);
                break;
        }

        // Apply movement with collision
        if (collision) {
            const result = collision.moveAndCollide(
                { x: this.x, y: this.y, width: this.width, height: this.height },
                this.vx * dt, this.vy * dt
            );
            this.x = result.x;
            this.y = result.y;
            if (result.hitBottom) {
                this.vy = 0;
                this.grounded = true;
            } else {
                this.grounded = false;
            }
            if (result.hitLeft || result.hitRight) {
                this.patrolDir *= -1;
                this.vx = 0;
            }
        } else {
            this.x += this.vx * dt;
            this.y += this.vy * dt;
        }
    }

    updatePatrolChase(dt, dist, dirToPlayer) {
        if (dist < this.detectionRange) {
            // Chase
            this.aiState = 'chase';
            this.alertTimer = 0.5;
            this.facingDir = dirToPlayer;

            if (dist < this.attackRange) {
                // Attack
                this.vx = 0;
                if (this.attackTimer <= 0) {
                    this.aiState = 'attack';
                    this.attackTimer = this.attackCooldown;
                }
            } else {
                this.vx = dirToPlayer * this.speed;
            }
        } else {
            // Patrol
            this.aiState = 'patrol';
            this.vx = this.patrolDir * this.speed * 0.5;
            this.facingDir = this.patrolDir;

            if (Math.abs(this.x - this.patrolOriginX) > this.patrolDistance) {
                this.patrolDir *= -1;
            }
        }
    }

    updateRanged(dt, dist, dirToPlayer, dx, dy, projectiles) {
        this.facingDir = dirToPlayer;

        if (dist < this.attackRange && dist > 60) {
            // In range, stop and shoot
            this.vx = 0;
            this.aiState = 'attack';
            if (this.attackTimer <= 0 && projectiles) {
                this.attackTimer = this.attackCooldown;
                const angle = Math.atan2(dy, dx);
                projectiles.push(new Projectile(
                    this.x + this.width / 2,
                    this.y + this.height / 3,
                    Math.cos(angle) * 200,
                    Math.sin(angle) * 200,
                    this.damage,
                    '#FF0'
                ));
            }
        } else if (dist < 60) {
            // Too close, back up
            this.vx = -dirToPlayer * this.speed;
        } else {
            // Patrol
            this.aiState = 'patrol';
            this.vx = this.patrolDir * this.speed * 0.4;
            if (Math.abs(this.x - this.patrolOriginX) > this.patrolDistance) {
                this.patrolDir *= -1;
            }
        }
    }

    takeDamage(amount, knockbackDir = 0) {
        if (this.dead) return;
        this.hp -= amount;
        this.hitFlash = 0.15;
        this.vx = knockbackDir * 150;
        this.vy = -100;

        if (this.hp <= 0) {
            this.dead = true;
            this.aiState = 'dead';
        }
    }

    draw(ctx) {
        if (!this.active && this.deathTimer > 1) return;

        ctx.save();

        // Death fade
        if (this.dead) {
            ctx.globalAlpha = Math.max(0, 1 - this.deathTimer);
        }

        // Hit flash
        if (this.hitFlash > 0) {
            ctx.filter = 'brightness(3)';
        }

        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.scale(this.facingDir, 1);
        ctx.translate(-this.width / 2, -this.height / 2);

        const w = this.width;
        const h = this.height;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.ellipse(w / 2, h + 2, w * 0.35, 2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Legs
        ctx.fillStyle = '#1a1a1a';
        const legAnim = this.aiState === 'patrol' || this.aiState === 'chase'
            ? Math.sin(this.stateTimer * 8) * 3 : 0;
        ctx.fillRect(3, h - 12 + legAnim, 5, 10);
        ctx.fillRect(w - 8, h - 12 - legAnim, 5, 10);

        // Shoes
        ctx.fillStyle = '#222';
        ctx.fillRect(1, h - 3 + legAnim, 7, 3);
        ctx.fillRect(w - 10, h - 3 - legAnim, 7, 3);

        // Body
        ctx.fillStyle = this.color;
        ctx.fillRect(2, 6, w - 4, h - 18);

        // Accent
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(2, 8, w - 4, 2);

        // Head
        ctx.fillStyle = '#C4956A';
        ctx.fillRect(3, 0, w - 6, 9);

        // Eyes - angry
        ctx.fillStyle = '#fff';
        ctx.fillRect(w - 9, 3, 3, 2);
        ctx.fillStyle = '#c00';
        ctx.fillRect(w - 8, 3, 2, 2);

        // Arms
        ctx.fillStyle = this.color;
        if (this.aiState === 'attack') {
            ctx.fillRect(w - 2, 8, 8, 4); // Punching
        } else {
            ctx.fillRect(w - 2, 10, 3, 10);
            ctx.fillRect(-1, 10, 3, 10);
        }

        // Type-specific details
        if (this.type === 'knifer') {
            ctx.fillStyle = '#CCC';
            ctx.fillRect(w + 2, 8, 6, 2); // Knife
        } else if (this.type === 'gunner') {
            ctx.fillStyle = '#555';
            ctx.fillRect(w, 10, 10, 3); // Gun barrel
        } else if (this.type === 'corruptCop') {
            ctx.fillStyle = '#1A237E';
            ctx.fillRect(3, -2, w - 6, 4); // Cap
        }

        // Alert indicator
        if (this.alertTimer > 0) {
            this.alertTimer -= 1 / 60;
            ctx.fillStyle = '#FF0';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('!', w / 2, -8);
        }

        ctx.restore();
    }
}

// Projectile for ranged enemies
export class Projectile {
    constructor(x, y, vx, vy, damage, color = '#FF0') {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.width = 6;
        this.height = 4;
        this.damage = damage;
        this.color = color;
        this.dead = false;
        this.life = 3; // seconds
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= dt;
        if (this.life <= 0) this.dead = true;
    }

    draw(ctx) {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
        ctx.restore();
    }
}
