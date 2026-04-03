// ============================================================
// Camera System - Smooth follow with cinematic features
// ============================================================

export class Camera {
    constructor(width, height) {
        this.x = 0;
        this.y = 0;
        this.width = width;
        this.height = height;
        this.targetX = 0;
        this.targetY = 0;
        this.smoothSpeed = 5;
        this.lookAheadX = 100; // Look ahead in movement direction
        this.lookAheadY = 50;
        this.shakeIntensity = 0;
        this.shakeDuration = 0;
        this.shakeTimer = 0;
        this.shakeOffsetX = 0;
        this.shakeOffsetY = 0;
        this.bounds = null; // { minX, minY, maxX, maxY }
        this.deadZone = { x: 50, y: 30 }; // Dead zone before camera moves
    }

    follow(target, facingDir = 1) {
        this.targetX = target.x + target.width / 2 - this.width / 2 + facingDir * this.lookAheadX;
        this.targetY = target.y + target.height / 2 - this.height / 2 + this.lookAheadY;
    }

    shake(intensity, duration) {
        this.shakeIntensity = intensity;
        this.shakeDuration = duration;
        this.shakeTimer = duration;
    }

    update(dt) {
        // Smooth interpolation
        this.x += (this.targetX - this.x) * this.smoothSpeed * dt;
        this.y += (this.targetY - this.y) * this.smoothSpeed * dt;

        // Apply bounds
        if (this.bounds) {
            this.x = Math.max(this.bounds.minX, Math.min(this.x, this.bounds.maxX - this.width));
            this.y = Math.max(this.bounds.minY, Math.min(this.y, this.bounds.maxY - this.height));
        }

        // Screen shake
        if (this.shakeTimer > 0) {
            this.shakeTimer -= dt;
            const ratio = this.shakeTimer / this.shakeDuration;
            const intensity = this.shakeIntensity * ratio;
            this.shakeOffsetX = (Math.random() - 0.5) * intensity * 2;
            this.shakeOffsetY = (Math.random() - 0.5) * intensity * 2;
        } else {
            this.shakeOffsetX = 0;
            this.shakeOffsetY = 0;
        }
    }

    applyTransform(ctx) {
        ctx.save();
        ctx.translate(
            -Math.round(this.x + this.shakeOffsetX),
            -Math.round(this.y + this.shakeOffsetY)
        );
    }

    resetTransform(ctx) {
        ctx.restore();
    }

    // Convert screen coordinates to world coordinates
    screenToWorld(screenX, screenY) {
        return {
            x: screenX + this.x,
            y: screenY + this.y
        };
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }
}
