// ============================================================
// SHADOW OF LYARI - Player Controller
// Full movement: run, jump, double-jump, wall-jump, dash,
// slide, crouch, ledge-grab, attack, coyote time, jump buffer
// ============================================================

export class Player {
    constructor(x, y, characterId = 'hamza') {
        // Position & size
        this.x = x;
        this.y = y;
        this.width = 24;
        this.height = 36;
        this.vx = 0;
        this.vy = 0;
        this.facingDir = 1; // 1 = right, -1 = left

        // Character identity
        this.characterId = characterId;
        this.stats = Player.CHARACTER_STATS[characterId] || Player.CHARACTER_STATS.hamza;

        // Health
        this.hp = this.stats.maxHp;
        this.maxHp = this.stats.maxHp;
        this.invincible = false;
        this.invincibleTimer = 0;
        this.dead = false;

        // Movement tuning
        this.maxSpeed = this.stats.speed;
        this.accel = 1200;
        this.decel = 1800;
        this.airAccel = 800;
        this.airDecel = 400;
        this.gravity = 980;
        this.maxFall = 600;
        this.jumpForce = -420;

        // State flags
        this.grounded = false;
        this.wasGrounded = false;
        this.onWall = false;
        this.wallDir = 0;
        this.crouching = false;
        this.sliding = false;
        this.dashing = false;
        this.attacking = false;

        // Coyote time (allows jumping shortly after leaving a ledge)
        this.coyoteTime = 0.1; // seconds
        this.coyoteTimer = 0;

        // Jump buffer (queues a jump if pressed slightly before landing)
        this.jumpBufferTime = 0.12;
        this.jumpBufferTimer = 0;

        // Double jump
        this.maxJumps = this.stats.maxJumps;
        this.jumpsLeft = this.maxJumps;

        // Wall jump
        this.wallSlideSpeed = 80;
        this.wallJumpForceX = 300;
        this.wallJumpForceY = -380;
        this.wallJumpLockTime = 0.15;
        this.wallJumpLockTimer = 0;

        // Dash
        this.dashSpeed = 500;
        this.dashDuration = 0.18;
        this.dashCooldown = 0.5;
        this.dashTimer = 0;
        this.dashCooldownTimer = 0;
        this.dashDirX = 0;
        this.dashDirY = 0;
        this.canDash = true;

        // Slide
        this.slideSpeed = 350;
        this.slideDuration = 0.4;
        this.slideTimer = 0;
        this.slideHeight = 20; // Shorter hitbox while sliding

        // Attack
        this.attackDuration = 0.25;
        this.attackTimer = 0;
        this.attackCooldown = 0.15;
        this.attackCooldownTimer = 0;
        this.attackHitbox = null;
        this.attackDamage = this.stats.attackDamage;
        this.comboCount = 0;
        this.comboResetTimer = 0;
        this.maxCombo = 3;

        // Animation state
        this.animState = 'idle';
        this.animFrame = 0;
        this.animTimer = 0;

        // Hitstop (freeze frames on hit)
        this.hitstopTimer = 0;

        // Power-ups
        this.powerUp = null; // 'shield', 'speed', 'doubleDamage', 'stealth'
        this.powerUpTimer = 0;

        // Collectibles
        this.intelCount = 0;
        this.archiveCount = 0; // Protocol 80 archives
        this.score = 0;
    }

    // Character-specific stats
    static CHARACTER_STATS = {
        hamza: {
            maxHp: 5,
            speed: 220,
            maxJumps: 2,
            attackDamage: 2,
            attackRange: 30,
            color: '#2C3E50',    // Dark blue-grey
            accentColor: '#E74C3C', // Red accent
            name: 'Hamza'
        },
        rizwan: {
            maxHp: 4,
            speed: 260,
            maxJumps: 2,
            attackDamage: 3,
            attackRange: 22,
            color: '#6C3483',    // Purple
            accentColor: '#F39C12', // Gold
            name: 'Rizwan'
        },
        aalam: {
            maxHp: 6,
            speed: 180,
            maxJumps: 1,
            attackDamage: 1,
            attackRange: 24,
            color: '#27AE60',    // Green
            accentColor: '#F1C40F', // Yellow
            name: 'Aalam Bhai'
        },
        secret: {
            maxHp: 4,
            speed: 200,
            maxJumps: 2,
            attackDamage: 4,
            attackRange: 35,
            color: '#1A1A2E',    // Near-black
            accentColor: '#00D4FF', // Cyan
            name: '???'
        }
    };

    update(dt, input, collision, particles) {
        if (this.dead) return;

        // Hitstop: freeze everything
        if (this.hitstopTimer > 0) {
            this.hitstopTimer -= dt;
            return;
        }

        // Invincibility frames
        if (this.invincible) {
            this.invincibleTimer -= dt;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }

        // Power-up timer
        if (this.powerUp) {
            this.powerUpTimer -= dt;
            if (this.powerUpTimer <= 0) {
                this.powerUp = null;
            }
        }

        this.wasGrounded = this.grounded;

        // ---------- HORIZONTAL MOVEMENT ----------
        const inputX = input.getAxis();
        const isInWallJumpLock = this.wallJumpLockTimer > 0;

        if (!this.dashing && !this.sliding && !isInWallJumpLock) {
            if (inputX !== 0) {
                this.facingDir = inputX;
                const acc = this.grounded ? this.accel : this.airAccel;
                const speed = this.powerUp === 'speed' ? this.maxSpeed * 1.5 : this.maxSpeed;
                this.vx += inputX * acc * dt;
                this.vx = Math.max(-speed, Math.min(this.vx, speed));
            } else {
                // Decelerate
                const dec = this.grounded ? this.decel : this.airDecel;
                if (this.vx > 0) {
                    this.vx = Math.max(0, this.vx - dec * dt);
                } else if (this.vx < 0) {
                    this.vx = Math.min(0, this.vx + dec * dt);
                }
            }
        }

        // Wall jump lock decay
        if (isInWallJumpLock) {
            this.wallJumpLockTimer -= dt;
        }

        // ---------- GRAVITY ----------
        if (!this.dashing) {
            // Variable jump height: lower gravity while holding jump at ascent
            let grav = this.gravity;
            if (this.vy < 0 && input.isAction('jump')) {
                grav *= 0.6; // Floatier jump while holding
            }
            this.vy += grav * dt;
            this.vy = Math.min(this.vy, this.maxFall);
        }

        // ---------- WALL SLIDE ----------
        this.onWall = false;
        if (!this.grounded && !this.dashing) {
            // Check wall contact by attempting a small horizontal move
            if (inputX !== 0) {
                const wallCheck = collision.moveAndCollide(
                    { x: this.x, y: this.y, width: this.width, height: this.height },
                    inputX * 2, 0
                );
                if ((inputX > 0 && wallCheck.hitRight) || (inputX < 0 && wallCheck.hitLeft)) {
                    this.onWall = true;
                    this.wallDir = inputX;
                    if (this.vy > this.wallSlideSpeed) {
                        this.vy = this.wallSlideSpeed;
                    }
                    // Wall slide particles
                    if (particles && this.vy > 0) {
                        particles.emitWallSparks(
                            inputX > 0 ? this.x + this.width : this.x,
                            this.y + this.height * 0.5,
                            -inputX
                        );
                    }
                }
            }
        }

        // ---------- COYOTE TIME ----------
        if (this.grounded) {
            this.coyoteTimer = this.coyoteTime;
        } else {
            this.coyoteTimer -= dt;
        }

        // ---------- JUMP BUFFER ----------
        if (input.isActionJustPressed('jump')) {
            this.jumpBufferTimer = this.jumpBufferTime;
        } else {
            this.jumpBufferTimer -= dt;
        }

        // ---------- JUMP ----------
        if (this.jumpBufferTimer > 0) {
            if (this.coyoteTimer > 0 || this.grounded) {
                // Ground jump
                this.vy = this.jumpForce;
                this.grounded = false;
                this.coyoteTimer = 0;
                this.jumpBufferTimer = 0;
                this.jumpsLeft = this.maxJumps - 1;
                if (particles) particles.emitDust(this.x + this.width / 2, this.y + this.height, 6);
            } else if (this.onWall) {
                // Wall jump
                this.vy = this.wallJumpForceY;
                this.vx = -this.wallDir * this.wallJumpForceX;
                this.facingDir = -this.wallDir;
                this.wallJumpLockTimer = this.wallJumpLockTime;
                this.onWall = false;
                this.jumpBufferTimer = 0;
                this.jumpsLeft = this.maxJumps - 1;
                if (particles) particles.emitDust(
                    this.wallDir > 0 ? this.x + this.width : this.x,
                    this.y + this.height / 2, 4
                );
            } else if (this.jumpsLeft > 0) {
                // Double jump (air jump)
                this.vy = this.jumpForce * 0.85;
                this.jumpsLeft--;
                this.jumpBufferTimer = 0;
                if (particles) particles.emitDust(this.x + this.width / 2, this.y + this.height, 4);
            }
        }

        // ---------- DASH ----------
        this.dashCooldownTimer -= dt;
        if (input.isActionJustPressed('dash') && this.canDash && this.dashCooldownTimer <= 0 && !this.dashing) {
            this.dashing = true;
            this.dashTimer = this.dashDuration;
            this.dashCooldownTimer = this.dashCooldown;
            this.dashDirX = this.facingDir;
            this.dashDirY = 0;
            this.vy = 0;
            this.canDash = false;
        }

        if (this.dashing) {
            this.dashTimer -= dt;
            this.vx = this.dashDirX * this.dashSpeed;
            this.vy = 0;
            if (particles) {
                particles.emitDashTrail(this.x, this.y, this.width, this.height, this.stats.accentColor + '80');
            }
            if (this.dashTimer <= 0) {
                this.dashing = false;
                this.vx *= 0.3;
            }
        }

        // Reset dash on ground
        if (this.grounded) {
            this.canDash = true;
        }

        // ---------- CROUCH / SLIDE ----------
        if (this.grounded && input.isAction('crouch')) {
            if (Math.abs(this.vx) > 150 && !this.sliding && input.isActionJustPressed('crouch')) {
                // Initiate slide
                this.sliding = true;
                this.slideTimer = this.slideDuration;
                this.vx = this.facingDir * this.slideSpeed;
            } else if (!this.sliding) {
                this.crouching = true;
            }
        } else if (!input.isAction('crouch')) {
            this.crouching = false;
        }

        if (this.sliding) {
            this.slideTimer -= dt;
            this.vx *= 0.97; // Slow down during slide
            if (this.slideTimer <= 0 || Math.abs(this.vx) < 50) {
                this.sliding = false;
            }
        }

        // ---------- ATTACK ----------
        this.attackCooldownTimer -= dt;
        if (input.isActionJustPressed('attack') && !this.attacking && this.attackCooldownTimer <= 0) {
            this.attacking = true;
            this.attackTimer = this.attackDuration;
            this.attackCooldownTimer = this.attackCooldown;

            // Combo tracking
            if (this.comboResetTimer > 0) {
                this.comboCount = (this.comboCount + 1) % this.maxCombo;
            } else {
                this.comboCount = 0;
            }
            this.comboResetTimer = 0.6;

            // Create attack hitbox
            const range = this.stats.attackRange;
            this.attackHitbox = {
                x: this.facingDir > 0 ? this.x + this.width : this.x - range,
                y: this.y + 4,
                width: range,
                height: this.height - 8
            };
        }

        if (this.attacking) {
            this.attackTimer -= dt;
            if (this.attackTimer <= 0) {
                this.attacking = false;
                this.attackHitbox = null;
            }
        }

        this.comboResetTimer -= dt;
        if (this.comboResetTimer <= 0) {
            this.comboCount = 0;
        }

        // ---------- APPLY MOVEMENT & COLLISION ----------
        const effectiveHeight = this.sliding ? this.slideHeight : this.height;
        const effectiveY = this.sliding ? this.y + (this.height - this.slideHeight) : this.y;

        const result = collision.moveAndCollide(
            { x: this.x, y: effectiveY, width: this.width, height: effectiveHeight },
            this.vx * dt,
            this.vy * dt
        );

        this.x = result.x;
        this.y = this.sliding ? result.y - (this.height - this.slideHeight) : result.y;

        if (result.hitBottom) {
            if (!this.grounded && this.vy > 100 && particles) {
                particles.emitDust(this.x + this.width / 2, this.y + this.height, 8);
            }
            this.vy = 0;
            this.grounded = true;
            this.jumpsLeft = this.maxJumps;
        } else {
            this.grounded = false;
        }

        if (result.hitTop) {
            this.vy = 0;
        }
        if (result.hitLeft || result.hitRight) {
            this.vx = 0;
        }

        // Run dust
        if (this.grounded && Math.abs(this.vx) > 100 && particles && Math.random() < 0.3) {
            particles.emitRunDust(this.x + this.width / 2, this.y + this.height, this.facingDir);
        }

        // ---------- ANIMATION STATE ----------
        this.updateAnimState();

        // ---------- FALL DEATH ----------
        if (this.y > 2000) {
            this.takeDamage(99);
        }
    }

    updateAnimState() {
        let newState = 'idle';

        if (this.dead) {
            newState = 'dead';
        } else if (this.attacking) {
            newState = 'attack' + this.comboCount;
        } else if (this.dashing) {
            newState = 'dash';
        } else if (this.sliding) {
            newState = 'slide';
        } else if (this.onWall) {
            newState = 'wallSlide';
        } else if (!this.grounded) {
            newState = this.vy < 0 ? 'jump' : 'fall';
        } else if (this.crouching) {
            newState = 'crouch';
        } else if (Math.abs(this.vx) > 20) {
            newState = 'run';
        }

        if (newState !== this.animState) {
            this.animState = newState;
            this.animFrame = 0;
            this.animTimer = 0;
        }
    }

    takeDamage(amount, knockbackDir = 0) {
        if (this.invincible || this.dead || this.dashing) return;
        if (this.powerUp === 'shield') {
            this.powerUp = null;
            this.invincible = true;
            this.invincibleTimer = 0.5;
            return;
        }

        this.hp -= amount;
        this.invincible = true;
        this.invincibleTimer = 1.2;
        this.hitstopTimer = 0.08;

        // Knockback
        this.vy = -200;
        this.vx = knockbackDir * 200;

        if (this.hp <= 0) {
            this.hp = 0;
            this.dead = true;
        }
    }

    heal(amount) {
        this.hp = Math.min(this.hp + amount, this.maxHp);
    }

    applyPowerUp(type, duration = 10) {
        this.powerUp = type;
        this.powerUpTimer = duration;
    }

    // ---------- RENDERING ----------
    draw(ctx) {
        if (this.dead) return;

        // Invincibility flash
        if (this.invincible && Math.floor(this.invincibleTimer * 10) % 2 === 0) {
            return; // Skip drawing for flash effect
        }

        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.scale(this.facingDir, 1);
        ctx.translate(-this.width / 2, -this.height / 2);

        // Stealth power-up: semi-transparent
        if (this.powerUp === 'stealth') {
            ctx.globalAlpha = 0.4;
        }

        this.drawCharacter(ctx);

        ctx.restore();
    }

    drawCharacter(ctx) {
        const w = this.width;
        const h = this.height;
        const stats = this.stats;
        const frame = Math.floor(this.animTimer * 8) % 4;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(w / 2, h + 2, w * 0.4, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        const drawBody = () => {
            // Legs with animation
            ctx.fillStyle = '#1a1a2e';
            let legOffset = 0;
            if (this.animState === 'run') {
                legOffset = Math.sin(this.animTimer * 12) * 4;
            }

            // Left leg
            ctx.fillRect(4, h - 14 + legOffset, 6, 10);
            // Right leg
            ctx.fillRect(w - 10, h - 14 - legOffset, 6, 10);

            // Shoes
            ctx.fillStyle = '#333';
            ctx.fillRect(2, h - 5 + legOffset, 8, 5);
            ctx.fillRect(w - 12, h - 5 - legOffset, 8, 5);

            // Body
            ctx.fillStyle = stats.color;
            const bodyY = this.crouching ? 10 : 6;
            const bodyH = this.crouching ? h - 24 : h - 18;
            ctx.fillRect(3, bodyY, w - 6, bodyH);

            // Accent stripe
            ctx.fillStyle = stats.accentColor;
            ctx.fillRect(3, bodyY + 2, w - 6, 3);

            // Arms
            ctx.fillStyle = stats.color;
            let armAngle = 0;
            if (this.animState === 'run') {
                armAngle = Math.sin(this.animTimer * 12) * 0.4;
            }
            if (this.attacking) {
                // Punching arm forward
                ctx.fillRect(w - 2, 10, 10, 5);
            } else {
                ctx.save();
                ctx.translate(w - 4, 10);
                ctx.rotate(armAngle);
                ctx.fillRect(0, 0, 4, 12);
                ctx.restore();

                ctx.save();
                ctx.translate(4, 10);
                ctx.rotate(-armAngle);
                ctx.fillRect(-4, 0, 4, 12);
                ctx.restore();
            }

            // Head
            ctx.fillStyle = '#D4A574'; // Skin tone
            ctx.fillRect(4, 0, w - 8, 10);

            // Hair/headgear
            ctx.fillStyle = '#111';
            ctx.fillRect(4, 0, w - 8, 4);

            // Eyes
            ctx.fillStyle = '#fff';
            ctx.fillRect(w - 10, 4, 3, 3);
            ctx.fillStyle = '#111';
            ctx.fillRect(w - 9, 5, 2, 2);

            // Character-specific detail
            if (this.characterId === 'hamza') {
                // Keffiyeh/scarf
                ctx.fillStyle = stats.accentColor;
                ctx.fillRect(3, 8, w - 6, 3);
            } else if (this.characterId === 'rizwan') {
                // Bandana
                ctx.fillStyle = stats.accentColor;
                ctx.fillRect(4, 0, w - 8, 3);
            } else if (this.characterId === 'aalam') {
                // Cap
                ctx.fillStyle = '#fff';
                ctx.fillRect(2, -2, w - 4, 4);
            } else if (this.characterId === 'secret') {
                // Mask/shadow face
                ctx.fillStyle = '#000';
                ctx.fillRect(4, 3, w - 8, 7);
                ctx.fillStyle = stats.accentColor;
                ctx.fillRect(w - 10, 5, 4, 2); // Glowing eyes
            }
        };

        // Dash effect
        if (this.dashing) {
            ctx.globalAlpha = 0.5;
            ctx.save();
            ctx.translate(-this.facingDir * 8, 0);
            drawBody();
            ctx.restore();
            ctx.globalAlpha = 1;
        }

        drawBody();

        // Attack visual
        if (this.attacking) {
            ctx.fillStyle = stats.accentColor + '60';
            ctx.fillRect(w, 4, this.stats.attackRange, h - 8);
        }

        // Advance animation
        this.animTimer += 1 / 60;
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.sliding ? this.slideHeight : this.height
        };
    }
}
