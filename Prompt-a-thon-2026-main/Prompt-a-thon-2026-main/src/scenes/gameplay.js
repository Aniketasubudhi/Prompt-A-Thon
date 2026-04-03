// ============================================================
// Gameplay Scene - Main game loop tying all systems together
// ============================================================

import { Player } from '../entities/player/player.js';
import { Enemy, Projectile } from '../entities/enemies/enemy.js';
import { Boss } from '../entities/bosses/boss.js';
import { Level } from '../levels/level.js';
import { Camera } from '../core/camera.js';
import { CollisionSystem, AABB } from '../core/collision.js';
import { ParticleSystem } from '../systems/particles.js';
import { HUD } from '../ui/hud.js';
import { SaveSystem } from '../systems/save.js';
import { WORLD_1_LEVEL_1, WORLD_1_BOSS } from '../levels/world1_data.js';

export class GameplayScene {
    constructor() {
        this.engine = null;
        this.ctx = null;
        this.canvas = null;

        this.player = null;
        this.enemies = [];
        this.boss = null;
        this.projectiles = [];
        this.collectibles = [];
        this.level = null;
        this.camera = null;
        this.collision = null;
        this.particles = null;
        this.hud = null;
        this.save = null;

        this.paused = false;
        this.gameOver = false;
        this.gameOverTimer = 0;
        this.levelComplete = false;
        this.levelCompleteTimer = 0;

        // Active checkpoint
        this.activeCheckpoint = null;
        this.activatedCheckpoints = new Set();

        // Activated triggers (one-shot)
        this.activatedTriggers = new Set();

        // Level sequence
        this.levelSequence = [
            { data: WORLD_1_LEVEL_1, key: 'w1_l1' },
            { data: WORLD_1_BOSS, key: 'w1_boss' },
        ];
        this.currentLevelIdx = 0;
    }

    onEnter() {
        this.particles = new ParticleSystem();
        this.hud = new HUD();
        this.save = new SaveSystem();
        this.camera = new Camera(this.engine.width, this.engine.height);

        this.loadLevel(this.levelSequence[this.currentLevelIdx].data);

        this.paused = false;
        this.gameOver = false;
        this.levelComplete = false;
    }

    onExit() {
        this.particles.clear();
    }

    onResize(w, h) {
        if (this.camera) this.camera.resize(w, h);
    }

    loadLevel(levelData) {
        this.level = new Level(levelData);
        this.collision = new CollisionSystem(levelData.tileSize || 32);
        this.collision.setLevel(levelData);

        // Spawn player
        const spawn = levelData.playerSpawn;
        this.player = new Player(spawn.x, spawn.y, 'hamza');

        // Spawn enemies
        this.enemies = [];
        for (const es of levelData.enemySpawns || []) {
            this.enemies.push(new Enemy(es.x, es.y, es.type));
        }

        // Spawn boss
        this.boss = null;
        if (levelData.bossSpawn) {
            this.boss = new Boss(
                levelData.bossSpawn.x,
                levelData.bossSpawn.y,
                levelData.bossSpawn.bossId
            );
        }

        // Collectibles
        this.collectibles = (levelData.collectibles || []).map(c => ({
            ...c, collected: false, bobTimer: Math.random() * Math.PI * 2
        }));

        // Register triggers
        for (let i = 0; i < (levelData.triggers || []).length; i++) {
            const t = levelData.triggers[i];
            this.collision.addTrigger(t.x, t.y, t.w, t.h, t.type, { ...t.data, idx: i });
        }

        this.projectiles = [];
        this.activatedTriggers = new Set();
        this.activatedCheckpoints = new Set();
        this.activeCheckpoint = null;

        // Camera bounds
        this.camera.bounds = {
            minX: 0, minY: 0,
            maxX: this.level.widthPx,
            maxY: this.level.heightPx
        };
        this.camera.x = spawn.x - this.engine.width / 2;
        this.camera.y = spawn.y - this.engine.height / 2;

        this.hud.hideBossHP();
        this.gameOver = false;
        this.levelComplete = false;
    }

    fixedUpdate(dt) {
        const input = this.engine.input;

        // Pause toggle
        if (input.isActionJustPressed('pause')) {
            this.paused = !this.paused;
        }

        if (this.paused) {
            input.endFrame();
            return;
        }

        // Game over state
        if (this.gameOver) {
            this.gameOverTimer += dt;
            if (this.gameOverTimer > 3 && input.isActionJustPressed('jump')) {
                this.respawn();
            }
            input.endFrame();
            return;
        }

        // Level complete state
        if (this.levelComplete) {
            this.levelCompleteTimer += dt;
            if (this.levelCompleteTimer > 2) {
                this.advanceLevel();
            }
            input.endFrame();
            return;
        }

        // Update player
        this.player.update(dt, input, this.collision, this.particles);

        // Player death check
        if (this.player.dead) {
            this.gameOver = true;
            this.gameOverTimer = 0;
            this.particles.emitExplosion(
                this.player.x + this.player.width / 2,
                this.player.y + this.player.height / 2,
                25, '#E74C3C', '#FFD700'
            );
            this.camera.shake(10, 0.5);
        }

        // Update enemies
        for (const enemy of this.enemies) {
            if (enemy.dead && enemy.deathTimer > 1.5) {
                enemy.active = false;
                continue;
            }
            enemy.update(dt, this.player.x, this.player.y, this.collision, this.projectiles);

            // Enemy-player collision (contact damage)
            if (!enemy.dead && !this.player.invincible && !this.player.dashing) {
                if (this.collision.checkEntityCollision(this.player, enemy)) {
                    const dir = this.player.x < enemy.x ? -1 : 1;
                    this.player.takeDamage(enemy.damage, dir);
                    this.camera.shake(4, 0.2);
                }
            }

            // Player attack hitting enemy
            if (this.player.attacking && this.player.attackHitbox && !enemy.dead) {
                const atkBox = this.player.attackHitbox;
                const eBox = new AABB(enemy.x, enemy.y, enemy.width, enemy.height);
                const aBox = new AABB(atkBox.x, atkBox.y, atkBox.width, atkBox.height);
                if (aBox.overlaps(eBox)) {
                    const dmg = this.player.powerUp === 'doubleDamage'
                        ? this.player.attackDamage * 2
                        : this.player.attackDamage;
                    const kDir = this.player.facingDir;
                    enemy.takeDamage(dmg, kDir);
                    this.player.hitstopTimer = 0.06;
                    this.camera.shake(3, 0.15);
                    this.particles.emitHitSparks(
                        enemy.x + enemy.width / 2,
                        enemy.y + enemy.height / 2, 8
                    );

                    if (enemy.dead) {
                        this.player.score += enemy.score;
                        this.particles.emitExplosion(
                            enemy.x + enemy.width / 2,
                            enemy.y + enemy.height / 2, 15
                        );
                    }
                }
            }
        }

        // Remove inactive enemies
        this.enemies = this.enemies.filter(e => e.active || !e.dead);

        // Update boss
        if (this.boss && this.boss.active && !this.boss.defeated) {
            this.boss.update(dt, this.player.x, this.player.y, this.collision, this.particles);
            this.hud.showBossHP(this.boss.getHPInfo());

            // Boss contact damage
            if (!this.boss.dead && !this.player.invincible) {
                if (this.collision.checkEntityCollision(this.player, this.boss)) {
                    const dir = this.player.x < this.boss.x ? -1 : 1;
                    this.player.takeDamage(this.boss.damage, dir);
                    this.camera.shake(5, 0.3);
                }
            }

            // Boss projectile collision with player
            for (let i = this.boss.projectiles.length - 1; i >= 0; i--) {
                const p = this.boss.projectiles[i];
                const pBox = new AABB(p.x - p.width / 2, p.y - p.height / 2, p.width, p.height);
                const plBox = new AABB(this.player.x, this.player.y, this.player.width, this.player.height);
                if (pBox.overlaps(plBox) && !this.player.invincible && !this.player.dashing) {
                    this.player.takeDamage(p.damage, p.vx > 0 ? 1 : -1);
                    this.boss.projectiles.splice(i, 1);
                    this.camera.shake(4, 0.2);
                }
            }

            // Player attack hitting boss
            if (this.player.attacking && this.player.attackHitbox && !this.boss.dead) {
                const atkBox = this.player.attackHitbox;
                const bBox = new AABB(this.boss.x, this.boss.y, this.boss.width, this.boss.height);
                const aBox = new AABB(atkBox.x, atkBox.y, atkBox.width, atkBox.height);
                if (aBox.overlaps(bBox)) {
                    const dmg = this.player.powerUp === 'doubleDamage'
                        ? this.player.attackDamage * 2
                        : this.player.attackDamage;
                    this.boss.takeDamage(dmg, this.player.facingDir);
                    this.player.hitstopTimer = 0.08;
                    this.camera.shake(5, 0.2);
                    this.particles.emitHitSparks(
                        this.boss.x + this.boss.width / 2,
                        this.boss.y + this.boss.height / 2, 12
                    );
                }
            }

            // Boss defeated
            if (this.boss.defeated) {
                this.hud.hideBossHP();
                this.player.score += this.boss.score;
                this.hud.showNotification(`${this.boss.name} DEFEATED!`, 4, '#FFD700');
                this.camera.shake(12, 1);
                this.levelComplete = true;
                this.levelCompleteTimer = 0;
            }
        }

        // Update enemy projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.update(dt);
            if (p.dead) {
                this.projectiles.splice(i, 1);
                continue;
            }
            // Hit player
            const pBox = new AABB(p.x - p.width / 2, p.y - p.height / 2, p.width, p.height);
            const plBox = new AABB(this.player.x, this.player.y, this.player.width, this.player.height);
            if (pBox.overlaps(plBox) && !this.player.invincible && !this.player.dashing) {
                this.player.takeDamage(p.damage, p.vx > 0 ? 1 : -1);
                this.projectiles.splice(i, 1);
                this.camera.shake(3, 0.15);
            }
        }

        // Update collectibles (bobbing animation)
        for (const c of this.collectibles) {
            if (!c.collected) c.bobTimer += dt * 3;
        }

        // Check collectible pickups
        for (const c of this.collectibles) {
            if (c.collected) continue;
            const cBox = new AABB(c.x - 8, c.y - 8, 16, 16);
            const pBox = new AABB(this.player.x, this.player.y, this.player.width, this.player.height);
            if (cBox.overlaps(pBox)) {
                c.collected = true;
                this.onCollect(c);
            }
        }

        // Check trigger zones
        const triggers = this.collision.checkTriggers(this.player);
        for (const trigger of triggers) {
            const tIdx = trigger.data.idx;
            if (this.activatedTriggers.has(tIdx)) continue;

            switch (trigger.type) {
                case 'dialogue':
                    this.hud.showDialogue(trigger.data.speaker, trigger.data.text, 5);
                    this.activatedTriggers.add(tIdx);
                    break;
                case 'levelEnd':
                    this.levelComplete = true;
                    this.levelCompleteTimer = 0;
                    this.activatedTriggers.add(tIdx);
                    break;
                case 'bossActivate':
                    if (this.boss && !this.boss.active) {
                        this.boss.activate();
                    }
                    this.activatedTriggers.add(tIdx);
                    break;
            }
        }

        // Checkpoint proximity check
        const levelData = this.levelSequence[this.currentLevelIdx]?.data;
        if (levelData?.checkpoints) {
            for (const cp of levelData.checkpoints) {
                if (this.activatedCheckpoints.has(cp.id)) continue;
                const dist = Math.abs(this.player.x - cp.x) + Math.abs(this.player.y - cp.y);
                if (dist < 48) {
                    this.activatedCheckpoints.add(cp.id);
                    this.activeCheckpoint = { x: cp.x, y: cp.y };
                    this.hud.showNotification('SAFEHOUSE REACHED', 2, '#4CAF50');
                    this.save.setCheckpoint(cp.x, cp.y, levelData.world, levelData.level);
                }
            }
        }

        // Camera
        this.camera.follow(this.player, this.player.facingDir);
        this.camera.update(dt);

        // Particles
        this.particles.update(dt);

        // HUD
        this.hud.update(dt);

        input.endFrame();
    }

    onCollect(c) {
        const px = c.x;
        const py = c.y;

        switch (c.type) {
            case 'coin':
                this.player.score += 50;
                this.particles.emitCollectSparkle(px, py, '#FFD700', 8);
                break;
            case 'health':
                this.player.heal(1);
                this.particles.emitCollectSparkle(px, py, '#4CAF50', 10);
                this.hud.showNotification('+1 HP', 1.5, '#4CAF50');
                break;
            case 'intel':
                this.player.intelCount++;
                this.player.score += 200;
                this.particles.emitCollectSparkle(px, py, '#00BCD4', 12);
                this.hud.showNotification('INTEL ACQUIRED', 2, '#00BCD4');
                break;
            case 'archive':
                this.player.archiveCount++;
                this.player.score += 500;
                this.particles.emitCollectSparkle(px, py, '#9C27B0', 15);
                this.hud.collectArchive();
                break;
            case 'powerup':
                this.player.applyPowerUp(c.subtype || 'speed', 10);
                this.particles.emitCollectSparkle(px, py, '#FF9800', 12);
                this.hud.showNotification('POWER UP: ' + (c.subtype || 'SPEED').toUpperCase(), 2, '#FF9800');
                break;
        }
    }

    respawn() {
        if (this.activeCheckpoint) {
            this.player.x = this.activeCheckpoint.x;
            this.player.y = this.activeCheckpoint.y;
        } else {
            const spawn = this.levelSequence[this.currentLevelIdx].data.playerSpawn;
            this.player.x = spawn.x;
            this.player.y = spawn.y;
        }
        this.player.vy = 0;
        this.player.vx = 0;
        this.player.hp = this.player.maxHp;
        this.player.dead = false;
        this.player.invincible = true;
        this.player.invincibleTimer = 2;
        this.gameOver = false;
        this.gameOverTimer = 0;

        // Reset enemies
        const ld = this.levelSequence[this.currentLevelIdx].data;
        this.enemies = [];
        for (const es of ld.enemySpawns || []) {
            this.enemies.push(new Enemy(es.x, es.y, es.type));
        }

        // Reset boss if needed
        if (ld.bossSpawn && this.boss) {
            this.boss = new Boss(ld.bossSpawn.x, ld.bossSpawn.y, ld.bossSpawn.bossId);
        }

        this.projectiles = [];
        this.particles.clear();
    }

    advanceLevel() {
        this.currentLevelIdx++;
        if (this.currentLevelIdx >= this.levelSequence.length) {
            // Game complete - back to title for now
            this.hud.showNotification('WORLD 1 COMPLETE!', 3, '#FFD700');
            this.currentLevelIdx = 0;
            this.engine.switchScene('title', 1.0);
            return;
        }
        this.loadLevel(this.levelSequence[this.currentLevelIdx].data);
    }

    render(ctx, alpha) {
        const w = this.engine.width;
        const h = this.engine.height;

        // Background (screen-space, parallax handled internally)
        this.level.drawBackground(ctx, this.camera.x, this.camera.y, w, h);

        // World-space rendering
        this.camera.applyTransform(ctx);

        // Tiles
        this.level.drawTiles(ctx, this.camera.x, this.camera.y, w, h);

        // Collectibles
        this.drawCollectibles(ctx);

        // Checkpoints
        this.drawCheckpoints(ctx);

        // Enemies
        for (const enemy of this.enemies) {
            enemy.draw(ctx);
        }

        // Enemy projectiles
        for (const p of this.projectiles) {
            p.draw(ctx);
        }

        // Boss
        if (this.boss) {
            this.boss.draw(ctx);
        }

        // Player
        this.player.draw(ctx);

        // Particles (world space)
        this.particles.draw(ctx);

        this.camera.resetTransform(ctx);

        // Foreground vignette
        this.level.drawForeground(ctx, this.camera.x, this.camera.y, w, h);

        // HUD (screen space)
        this.hud.draw(ctx, w, h, this.player);

        // Pause overlay
        if (this.paused) {
            this.drawPauseScreen(ctx, w, h);
        }

        // Game over overlay
        if (this.gameOver) {
            this.drawGameOver(ctx, w, h);
        }

        // Level complete overlay
        if (this.levelComplete && !this.gameOver) {
            this.drawLevelComplete(ctx, w, h);
        }
    }

    drawCollectibles(ctx) {
        for (const c of this.collectibles) {
            if (c.collected) continue;

            const bob = Math.sin(c.bobTimer) * 4;
            const cx = c.x;
            const cy = c.y + bob;

            ctx.save();
            switch (c.type) {
                case 'coin':
                    ctx.fillStyle = '#FFD700';
                    ctx.beginPath();
                    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#FFA000';
                    ctx.beginPath();
                    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case 'health':
                    ctx.fillStyle = '#4CAF50';
                    ctx.fillRect(cx - 5, cy - 2, 10, 4);
                    ctx.fillRect(cx - 2, cy - 5, 4, 10);
                    break;
                case 'intel':
                    ctx.fillStyle = '#00BCD4';
                    ctx.fillRect(cx - 6, cy - 7, 12, 14);
                    ctx.fillStyle = '#004D40';
                    ctx.fillRect(cx - 4, cy - 4, 8, 2);
                    ctx.fillRect(cx - 4, cy, 8, 2);
                    ctx.fillRect(cx - 4, cy + 4, 5, 2);
                    // Glow
                    ctx.shadowColor = '#00BCD4';
                    ctx.shadowBlur = 10;
                    ctx.fillStyle = 'rgba(0,188,212,0.3)';
                    ctx.fillRect(cx - 8, cy - 9, 16, 18);
                    break;
                case 'archive':
                    // Protocol 80 archive - special glowing item
                    ctx.shadowColor = '#9C27B0';
                    ctx.shadowBlur = 15;
                    ctx.fillStyle = '#9C27B0';
                    ctx.fillRect(cx - 7, cy - 8, 14, 16);
                    ctx.fillStyle = '#E1BEE7';
                    ctx.font = 'bold 8px monospace';
                    ctx.textAlign = 'center';
                    ctx.fillText('80', cx, cy + 3);
                    break;
                case 'powerup':
                    const puColor = {
                        speed: '#4CAF50', shield: '#2196F3',
                        doubleDamage: '#F44336', stealth: '#9C27B0'
                    }[c.subtype] || '#FF9800';
                    ctx.shadowColor = puColor;
                    ctx.shadowBlur = 12;
                    ctx.fillStyle = puColor;
                    ctx.beginPath();
                    // Star shape
                    for (let i = 0; i < 5; i++) {
                        const angle = (i * Math.PI * 2 / 5) - Math.PI / 2;
                        const r = i % 2 === 0 ? 8 : 4;
                        const method = i === 0 ? 'moveTo' : 'lineTo';
                        ctx[method](cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
                    }
                    ctx.closePath();
                    ctx.fill();
                    break;
            }
            ctx.restore();
        }
    }

    drawCheckpoints(ctx) {
        const levelData = this.levelSequence[this.currentLevelIdx]?.data;
        if (!levelData?.checkpoints) return;

        for (const cp of levelData.checkpoints) {
            const activated = this.activatedCheckpoints.has(cp.id);
            ctx.save();
            ctx.fillStyle = activated ? '#4CAF50' : '#555';
            // Safehouse door
            ctx.fillRect(cp.x - 12, cp.y - 32, 24, 32);
            ctx.fillStyle = activated ? '#81C784' : '#777';
            ctx.fillRect(cp.x - 10, cp.y - 30, 20, 28);
            // Light on top
            ctx.fillStyle = activated ? '#FFD700' : '#333';
            ctx.beginPath();
            ctx.arc(cp.x, cp.y - 36, 4, 0, Math.PI * 2);
            ctx.fill();
            if (activated) {
                ctx.shadowColor = '#FFD700';
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.arc(cp.x, cp.y - 36, 4, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    drawPauseScreen(ctx, w, h) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 36px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', w / 2, h / 2 - 30);

        ctx.fillStyle = '#aaa';
        ctx.font = '14px monospace';
        ctx.fillText('Press ESC to resume', w / 2, h / 2 + 20);
    }

    drawGameOver(ctx, w, h) {
        const alpha = Math.min(1, this.gameOverTimer / 1.5);
        ctx.fillStyle = `rgba(20,0,0,${alpha * 0.8})`;
        ctx.fillRect(0, 0, w, h);

        if (this.gameOverTimer > 1) {
            ctx.fillStyle = '#E74C3C';
            ctx.font = 'bold 40px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('MISSION FAILED', w / 2, h / 2 - 20);

            ctx.fillStyle = '#aaa';
            ctx.font = '14px monospace';
            ctx.fillText('Press SPACE to retry', w / 2, h / 2 + 30);
        }
    }

    drawLevelComplete(ctx, w, h) {
        const alpha = Math.min(1, this.levelCompleteTimer / 1.0);
        ctx.fillStyle = `rgba(0,0,0,${alpha * 0.6})`;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 32px monospace';
        ctx.textAlign = 'center';
        ctx.globalAlpha = alpha;
        ctx.fillText('MISSION COMPLETE', w / 2, h / 2 - 20);

        ctx.fillStyle = '#fff';
        ctx.font = '16px monospace';
        ctx.fillText(`SCORE: ${this.player.score}`, w / 2, h / 2 + 20);
        ctx.globalAlpha = 1;
    }
}
