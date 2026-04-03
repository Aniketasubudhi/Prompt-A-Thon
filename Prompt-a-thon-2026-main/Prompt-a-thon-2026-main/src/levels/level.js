// ============================================================
// Level System - Tile-based levels with parallax backgrounds
// ============================================================

export class Level {
    constructor(levelData) {
        this.tileSize = levelData.tileSize || 32;
        this.tiles = levelData.tiles || [];
        this.rows = this.tiles.length;
        this.cols = this.tiles[0]?.length || 0;
        this.widthPx = this.cols * this.tileSize;
        this.heightPx = this.rows * this.tileSize;

        this.name = levelData.name || 'Unknown';
        this.world = levelData.world || 1;
        this.theme = levelData.theme || 'streets';

        // Spawn points
        this.playerSpawn = levelData.playerSpawn || { x: 64, y: 200 };
        this.enemySpawns = levelData.enemySpawns || [];
        this.bossSpawn = levelData.bossSpawn || null;
        this.collectibles = levelData.collectibles || [];
        this.checkpoints = levelData.checkpoints || [];
        this.triggers = levelData.triggers || [];

        // Parallax background layers (drawn back to front)
        this.bgLayers = levelData.bgLayers || this.getDefaultBgLayers();

        // Theme colors
        this.themeColors = Level.THEMES[this.theme] || Level.THEMES.streets;

        // Tile color map
        this.tileColors = {
            1: this.themeColors.solid,       // Solid ground
            2: this.themeColors.platform,    // One-way platform
            3: this.themeColors.decoration,  // Decoration (non-solid)
            4: this.themeColors.hazard,      // Hazard/spikes
            5: this.themeColors.climbable,   // Climbable wall
        };
    }

    static THEMES = {
        streets: {
            sky1: '#0a0a1a',
            sky2: '#1a1a3a',
            solid: '#3D3D3D',
            solidLight: '#555',
            platform: '#5C4033',
            decoration: '#2a2a2a',
            hazard: '#FF3333',
            climbable: '#4a4a4a',
            accent: '#D4A574',
            fog: 'rgba(100,100,120,0.1)'
        },
        rooftops: {
            sky1: '#0d1117',
            sky2: '#1a1a40',
            solid: '#4A4A5A',
            solidLight: '#666',
            platform: '#6B5B4B',
            decoration: '#333',
            hazard: '#FF4444',
            climbable: '#555',
            accent: '#87CEEB',
            fog: 'rgba(50,50,80,0.15)'
        },
        docks: {
            sky1: '#0a1628',
            sky2: '#162d50',
            solid: '#2C3E50',
            solidLight: '#3D5A73',
            platform: '#5D4E37',
            decoration: '#1a2a3a',
            hazard: '#FF5555',
            climbable: '#3a4a5a',
            accent: '#F39C12',
            fog: 'rgba(30,60,90,0.2)'
        },
        compound: {
            sky1: '#111111',
            sky2: '#222222',
            solid: '#444444',
            solidLight: '#5a5a5a',
            platform: '#554433',
            decoration: '#2a2a2a',
            hazard: '#FF2222',
            climbable: '#4a4a4a',
            accent: '#E74C3C',
            fog: 'rgba(80,30,30,0.1)'
        },
        bunker: {
            sky1: '#050510',
            sky2: '#0a0a20',
            solid: '#2a2a3a',
            solidLight: '#3a3a4a',
            platform: '#3D3D4D',
            decoration: '#1a1a2a',
            hazard: '#FF0000',
            climbable: '#333344',
            accent: '#9C27B0',
            fog: 'rgba(60,20,80,0.15)'
        }
    };

    getDefaultBgLayers() {
        return [
            { type: 'sky', speed: 0 },
            { type: 'buildings_far', speed: 0.1 },
            { type: 'buildings_mid', speed: 0.3 },
            { type: 'buildings_near', speed: 0.5 },
            { type: 'fog', speed: 0.7 }
        ];
    }

    drawBackground(ctx, cameraX, cameraY, screenW, screenH) {
        const theme = this.themeColors;

        // Sky gradient
        const grad = ctx.createLinearGradient(0, 0, 0, screenH);
        grad.addColorStop(0, theme.sky1);
        grad.addColorStop(1, theme.sky2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, screenW, screenH);

        // Stars (for dark themes)
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        for (let i = 0; i < 40; i++) {
            const sx = ((i * 137 + 50) % screenW + cameraX * 0.02) % screenW;
            const sy = ((i * 97 + 30) % (screenH * 0.5));
            const size = (i % 3 === 0) ? 2 : 1;
            ctx.fillRect(sx, sy, size, size);
        }

        // Moon
        ctx.fillStyle = 'rgba(255,240,200,0.9)';
        ctx.beginPath();
        ctx.arc(screenW * 0.8, screenH * 0.15, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.sky1;
        ctx.beginPath();
        ctx.arc(screenW * 0.8 + 8, screenH * 0.15 - 5, 22, 0, Math.PI * 2);
        ctx.fill();

        // Parallax building layers
        this.drawBuildingLayer(ctx, cameraX, screenW, screenH, 0.1, 0.3, theme.sky2, 4);
        this.drawBuildingLayer(ctx, cameraX, screenW, screenH, 0.25, 0.5, '#1a1a2e', 6);
        this.drawBuildingLayer(ctx, cameraX, screenW, screenH, 0.4, 0.65, '#252535', 8);

        // Atmospheric fog
        ctx.fillStyle = theme.fog;
        ctx.fillRect(0, screenH * 0.4, screenW, screenH * 0.6);
    }

    drawBuildingLayer(ctx, cameraX, screenW, screenH, parallax, heightRatio, color, count) {
        ctx.fillStyle = color;
        const offsetX = -(cameraX * parallax) % (screenW / count);

        for (let i = -1; i < count + 1; i++) {
            const bx = i * (screenW / count) + offsetX;
            const seed = Math.abs(Math.sin(i * 12345.6789)) * 1000;
            const bw = 40 + (seed % 60);
            const bh = screenH * (heightRatio * 0.5 + (seed % 30) / 100);
            const by = screenH - bh;

            ctx.fillRect(bx, by, bw, bh);

            // Windows
            ctx.fillStyle = Math.random() > 0.7 ? '#FFE082' : '#1a1a1a';
            for (let wy = by + 8; wy < screenH - 20; wy += 14) {
                for (let wx = bx + 5; wx < bx + bw - 5; wx += 12) {
                    const lit = Math.sin(wx * 0.1 + wy * 0.2 + seed) > 0.3;
                    ctx.fillStyle = lit ? 'rgba(255,224,130,0.6)' : 'rgba(10,10,20,0.8)';
                    ctx.fillRect(wx, wy, 5, 7);
                }
            }
            ctx.fillStyle = color;
        }
    }

    drawTiles(ctx, cameraX, cameraY, screenW, screenH) {
        const ts = this.tileSize;
        const startCol = Math.max(0, Math.floor(cameraX / ts));
        const endCol = Math.min(this.cols, Math.ceil((cameraX + screenW) / ts) + 1);
        const startRow = Math.max(0, Math.floor(cameraY / ts));
        const endRow = Math.min(this.rows, Math.ceil((cameraY + screenH) / ts) + 1);

        for (let r = startRow; r < endRow; r++) {
            for (let c = startCol; c < endCol; c++) {
                const tile = this.tiles[r]?.[c];
                if (!tile) continue;

                const x = c * ts;
                const y = r * ts;

                if (tile === 1) {
                    // Solid tile with depth
                    ctx.fillStyle = this.tileColors[1];
                    ctx.fillRect(x, y, ts, ts);
                    // Top highlight
                    ctx.fillStyle = this.themeColors.solidLight;
                    ctx.fillRect(x, y, ts, 3);
                    // Edge shadows
                    ctx.fillStyle = 'rgba(0,0,0,0.3)';
                    ctx.fillRect(x, y + ts - 2, ts, 2);

                    // Surface detail
                    if (r > 0 && !this.tiles[r - 1]?.[c]) {
                        // Top surface - add grit texture
                        ctx.fillStyle = this.themeColors.accent + '30';
                        ctx.fillRect(x + 2, y, ts - 4, 2);
                    }
                } else if (tile === 2) {
                    // One-way platform
                    ctx.fillStyle = this.tileColors[2];
                    ctx.fillRect(x, y, ts, ts / 4);
                    // Support beams
                    ctx.fillStyle = this.tileColors[2] + 'AA';
                    ctx.fillRect(x + 4, y + ts / 4, 3, ts * 0.75);
                    ctx.fillRect(x + ts - 7, y + ts / 4, 3, ts * 0.75);
                } else if (tile === 3) {
                    // Decoration
                    ctx.fillStyle = this.tileColors[3];
                    ctx.fillRect(x + 2, y + 2, ts - 4, ts - 4);
                } else if (tile === 4) {
                    // Hazard (spikes)
                    ctx.fillStyle = this.tileColors[4];
                    for (let s = 0; s < 4; s++) {
                        ctx.beginPath();
                        ctx.moveTo(x + s * (ts / 4), y + ts);
                        ctx.lineTo(x + s * (ts / 4) + ts / 8, y + 4);
                        ctx.lineTo(x + (s + 1) * (ts / 4), y + ts);
                        ctx.fill();
                    }
                }
            }
        }
    }

    drawForeground(ctx, cameraX, cameraY, screenW, screenH) {
        // Vignette overlay
        const grad = ctx.createRadialGradient(
            screenW / 2, screenH / 2, screenH * 0.3,
            screenW / 2, screenH / 2, screenH * 0.9
        );
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.4)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, screenW, screenH);
    }

    // Get ground Y at a given X position (for spawning)
    getGroundY(x) {
        const col = Math.floor(x / this.tileSize);
        for (let r = 0; r < this.rows; r++) {
            if (this.tiles[r]?.[col] === 1) {
                return r * this.tileSize;
            }
        }
        return this.heightPx;
    }
}
