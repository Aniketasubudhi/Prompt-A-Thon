// ============================================================
// Collision Detection System - AABB + Tile-based
// ============================================================

export class AABB {
    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
    }

    overlaps(other) {
        return this.x < other.x + other.w &&
               this.x + this.w > other.x &&
               this.y < other.y + other.h &&
               this.y + this.h > other.y;
    }

    contains(px, py) {
        return px >= this.x && px <= this.x + this.w &&
               py >= this.y && py <= this.y + this.h;
    }

    center() {
        return { x: this.x + this.w / 2, y: this.y + this.h / 2 };
    }
}

export class CollisionSystem {
    constructor(tileSize = 32) {
        this.tileSize = tileSize;
        this.solids = [];    // Static solid rectangles
        this.platforms = [];  // One-way platforms (pass through from below)
        this.triggers = [];   // Trigger zones (collectibles, checkpoints, etc.)
    }

    setLevel(levelData) {
        this.solids = [];
        this.platforms = [];
        this.triggers = [];

        if (!levelData || !levelData.tiles) return;

        const ts = this.tileSize;
        for (let row = 0; row < levelData.tiles.length; row++) {
            for (let col = 0; col < levelData.tiles[row].length; col++) {
                const tile = levelData.tiles[row][col];
                if (tile === 1) {
                    // Solid tile
                    this.solids.push(new AABB(col * ts, row * ts, ts, ts));
                } else if (tile === 2) {
                    // One-way platform
                    this.platforms.push(new AABB(col * ts, row * ts, ts, ts / 4));
                }
            }
        }
    }

    addTrigger(x, y, w, h, type, data = {}) {
        this.triggers.push({ box: new AABB(x, y, w, h), type, data, active: true });
    }

    // Resolve entity movement against solid tiles
    // Returns resolved position + collision flags
    moveAndCollide(entity, vx, vy) {
        const result = {
            x: entity.x,
            y: entity.y,
            hitLeft: false,
            hitRight: false,
            hitTop: false,
            hitBottom: false,
            onPlatform: false
        };

        // Move X first
        result.x += vx;
        const hBox = new AABB(result.x, entity.y, entity.width, entity.height);

        for (const solid of this.solids) {
            if (hBox.overlaps(solid)) {
                if (vx > 0) {
                    result.x = solid.x - entity.width;
                    result.hitRight = true;
                } else if (vx < 0) {
                    result.x = solid.x + solid.w;
                    result.hitLeft = true;
                }
            }
        }

        // Move Y
        result.y += vy;
        const vBox = new AABB(result.x, result.y, entity.width, entity.height);

        for (const solid of this.solids) {
            if (vBox.overlaps(solid)) {
                if (vy > 0) {
                    result.y = solid.y - entity.height;
                    result.hitBottom = true;
                } else if (vy < 0) {
                    result.y = solid.y + solid.h;
                    result.hitTop = true;
                }
            }
        }

        // One-way platforms (only collide when falling)
        if (vy >= 0) {
            const pBox = new AABB(result.x, result.y, entity.width, entity.height);
            for (const plat of this.platforms) {
                if (pBox.overlaps(plat)) {
                    const entityBottom = entity.y + entity.height;
                    // Only collide if entity was above the platform
                    if (entityBottom <= plat.y + 4) {
                        result.y = plat.y - entity.height;
                        result.hitBottom = true;
                        result.onPlatform = true;
                    }
                }
            }
        }

        return result;
    }

    // Check entity against triggers
    checkTriggers(entity) {
        const eBox = new AABB(entity.x, entity.y, entity.width, entity.height);
        const hits = [];
        for (const trigger of this.triggers) {
            if (trigger.active && eBox.overlaps(trigger.box)) {
                hits.push(trigger);
            }
        }
        return hits;
    }

    // Simple AABB overlap between two entities
    checkEntityCollision(a, b) {
        const aBox = new AABB(a.x, a.y, a.width, a.height);
        const bBox = new AABB(b.x, b.y, b.width, b.height);
        return aBox.overlaps(bBox);
    }
}
