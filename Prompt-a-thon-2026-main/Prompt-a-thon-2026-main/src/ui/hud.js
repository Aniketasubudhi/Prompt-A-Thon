// ============================================================
// HUD System - Health, score, intel, boss bars, dialogue
// ============================================================

export class HUD {
    constructor() {
        this.visible = true;
        this.bossHP = null; // { name, title, hp, maxHp, phase, color }
        this.notifications = [];
        this.dialogue = null; // { speaker, text, portrait, timer }
        this.fadeAlpha = 0; // Screen fade
        this.comboDisplay = 0;
        this.comboTimer = 0;

        // IEEE 80th Anniversary easter egg counter
        this.archiveCount = 0;
        this.archiveFlash = 0;
    }

    showNotification(text, duration = 3, color = '#FFD700') {
        this.notifications.push({ text, timer: duration, maxTimer: duration, color });
    }

    showDialogue(speaker, text, duration = 4) {
        this.dialogue = { speaker, text, timer: duration, alpha: 0 };
    }

    showBossHP(bossInfo) {
        this.bossHP = bossInfo;
    }

    hideBossHP() {
        this.bossHP = null;
    }

    showCombo(count) {
        this.comboDisplay = count;
        this.comboTimer = 1.5;
    }

    collectArchive() {
        this.archiveCount++;
        this.archiveFlash = 1;
        this.showNotification('PROTOCOL 80 ARCHIVE FOUND', 3, '#00D4FF');
    }

    setFade(alpha) {
        this.fadeAlpha = alpha;
    }

    update(dt) {
        // Notifications
        for (let i = this.notifications.length - 1; i >= 0; i--) {
            this.notifications[i].timer -= dt;
            if (this.notifications[i].timer <= 0) {
                this.notifications.splice(i, 1);
            }
        }

        // Dialogue
        if (this.dialogue) {
            this.dialogue.alpha = Math.min(1, this.dialogue.alpha + dt * 4);
            this.dialogue.timer -= dt;
            if (this.dialogue.timer <= 0) {
                this.dialogue = null;
            }
        }

        // Combo
        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
        }

        // Archive flash
        this.archiveFlash = Math.max(0, this.archiveFlash - dt * 2);
    }

    draw(ctx, screenW, screenH, player) {
        if (!this.visible || !player) return;

        ctx.save();

        // ---- HEALTH BAR ----
        const hbX = 20;
        const hbY = 20;
        const hbW = 150;
        const hbH = 14;

        // Character name
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(player.stats.name.toUpperCase(), hbX, hbY - 4);

        // Bar background
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(hbX, hbY, hbW, hbH);

        // HP fill
        const hpRatio = player.hp / player.maxHp;
        const hpColor = hpRatio > 0.5 ? '#4CAF50' : hpRatio > 0.25 ? '#FF9800' : '#F44336';
        ctx.fillStyle = hpColor;
        ctx.fillRect(hbX + 1, hbY + 1, (hbW - 2) * hpRatio, hbH - 2);

        // HP segments
        ctx.strokeStyle = 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 1;
        for (let i = 1; i < player.maxHp; i++) {
            const sx = hbX + (hbW / player.maxHp) * i;
            ctx.beginPath();
            ctx.moveTo(sx, hbY);
            ctx.lineTo(sx, hbY + hbH);
            ctx.stroke();
        }

        // Bar border
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(hbX, hbY, hbW, hbH);

        // ---- POWER-UP INDICATOR ----
        if (player.powerUp) {
            const puColors = {
                shield: '#2196F3',
                speed: '#4CAF50',
                doubleDamage: '#F44336',
                stealth: '#9C27B0'
            };
            ctx.fillStyle = puColors[player.powerUp] || '#fff';
            ctx.fillRect(hbX + hbW + 8, hbY, 30, hbH);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 8px monospace';
            ctx.textAlign = 'center';
            const puLabel = { shield: 'SHD', speed: 'SPD', doubleDamage: 'DMG', stealth: 'STH' };
            ctx.fillText(puLabel[player.powerUp] || '???', hbX + hbW + 23, hbY + 11);

            // Timer bar
            if (player.powerUpTimer > 0) {
                ctx.fillStyle = 'rgba(255,255,255,0.3)';
                ctx.fillRect(hbX + hbW + 8, hbY + hbH + 2, 30, 3);
                ctx.fillStyle = puColors[player.powerUp];
                ctx.fillRect(hbX + hbW + 8, hbY + hbH + 2, 30 * (player.powerUpTimer / 10), 3);
            }
        }

        // ---- SCORE ----
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`SCORE: ${String(player.score).padStart(7, '0')}`, screenW - 20, 30);

        // ---- INTEL COUNT ----
        ctx.fillStyle = '#00BCD4';
        ctx.font = '12px monospace';
        ctx.fillText(`INTEL: ${player.intelCount}`, screenW - 20, 50);

        // ---- PROTOCOL 80 ARCHIVES ----
        if (this.archiveFlash > 0) {
            ctx.fillStyle = `rgba(0,212,255,${this.archiveFlash})`;
        } else {
            ctx.fillStyle = '#9C27B0';
        }
        ctx.fillText(`ARCHIVES: ${player.archiveCount}/80`, screenW - 20, 68);

        // ---- BOSS HP BAR ----
        if (this.bossHP) {
            this.drawBossBar(ctx, screenW, screenH);
        }

        // ---- COMBO COUNTER ----
        if (this.comboTimer > 0 && this.comboDisplay > 1) {
            const scale = 1 + Math.sin(this.comboTimer * 10) * 0.1;
            ctx.save();
            ctx.translate(screenW / 2, screenH * 0.25);
            ctx.scale(scale, scale);
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 28px monospace';
            ctx.textAlign = 'center';
            ctx.globalAlpha = Math.min(1, this.comboTimer);
            ctx.fillText(`${this.comboDisplay}x COMBO`, 0, 0);
            ctx.restore();
        }

        // ---- NOTIFICATIONS ----
        for (let i = 0; i < this.notifications.length; i++) {
            const n = this.notifications[i];
            const alpha = Math.min(1, n.timer / 0.5, (n.maxTimer - n.timer + 0.3) / 0.3);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = 'rgba(0,0,0,0.7)';
            const nY = screenH * 0.3 + i * 35;
            const textW = ctx.measureText(n.text).width + 30;
            ctx.fillRect(screenW / 2 - textW / 2, nY - 12, textW, 28);
            ctx.fillStyle = n.color;
            ctx.font = 'bold 13px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(n.text, screenW / 2, nY + 5);
        }
        ctx.globalAlpha = 1;

        // ---- DIALOGUE BOX ----
        if (this.dialogue) {
            this.drawDialogue(ctx, screenW, screenH);
        }

        // ---- SCREEN FADE ----
        if (this.fadeAlpha > 0) {
            ctx.fillStyle = `rgba(0,0,0,${this.fadeAlpha})`;
            ctx.fillRect(0, 0, screenW, screenH);
        }

        ctx.restore();
    }

    drawBossBar(ctx, screenW, screenH) {
        const boss = this.bossHP;
        const barW = 350;
        const barH = 16;
        const bx = (screenW - barW) / 2;
        const by = screenH - 60;

        // Boss name
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(boss.name.toUpperCase(), screenW / 2, by - 18);

        // Boss title
        ctx.fillStyle = boss.color;
        ctx.font = '10px monospace';
        ctx.fillText(boss.title, screenW / 2, by - 5);

        // Bar background
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(bx - 2, by, barW + 4, barH + 4);

        // HP fill
        const ratio = boss.hp / boss.maxHp;
        ctx.fillStyle = boss.color;
        ctx.fillRect(bx, by + 2, barW * ratio, barH);

        // Phase markers
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.lineWidth = 1;
        // Show a white tick at each phase threshold
        const phases = [0.6, 0.3, 0.15]; // approximate
        for (const p of phases) {
            const px = bx + barW * p;
            ctx.fillRect(px, by, 1, barH + 4);
        }

        // Border
        ctx.strokeStyle = boss.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx - 2, by, barW + 4, barH + 4);
    }

    drawDialogue(ctx, screenW, screenH) {
        const d = this.dialogue;
        const boxH = 80;
        const boxW = screenW * 0.8;
        const bx = (screenW - boxW) / 2;
        const by = screenH - boxH - 20;

        ctx.globalAlpha = d.alpha;

        // Box background
        ctx.fillStyle = 'rgba(10,10,20,0.9)';
        ctx.fillRect(bx, by, boxW, boxH);

        // Border
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxW, boxH);

        // Speaker name
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(d.speaker.toUpperCase(), bx + 15, by + 20);

        // Text
        ctx.fillStyle = '#ddd';
        ctx.font = '12px monospace';
        // Simple word wrap
        const words = d.text.split(' ');
        let line = '';
        let lineY = by + 40;
        const maxW = boxW - 30;
        for (const word of words) {
            const test = line + word + ' ';
            if (ctx.measureText(test).width > maxW) {
                ctx.fillText(line.trim(), bx + 15, lineY);
                line = word + ' ';
                lineY += 16;
            } else {
                line = test;
            }
        }
        ctx.fillText(line.trim(), bx + 15, lineY);

        ctx.globalAlpha = 1;
    }
}
