// ============================================================
// Save / Checkpoint System - localStorage based
// ============================================================

export class SaveSystem {
    constructor(gameId = 'shadow_of_lyari') {
        this.gameId = gameId;
        this.currentCheckpoint = null;
    }

    save(data) {
        try {
            const saveData = {
                version: 1,
                timestamp: Date.now(),
                world: data.world || 1,
                level: data.level || 1,
                characterId: data.characterId || 'hamza',
                hp: data.hp,
                score: data.score || 0,
                intelCount: data.intelCount || 0,
                archiveCount: data.archiveCount || 0,
                checkpointX: data.checkpointX,
                checkpointY: data.checkpointY,
                unlockedCharacters: data.unlockedCharacters || ['hamza'],
                defeatedBosses: data.defeatedBosses || [],
                collectiblesFound: data.collectiblesFound || [],
                settings: data.settings || {}
            };
            localStorage.setItem(this.gameId + '_save', JSON.stringify(saveData));
            return true;
        } catch (e) {
            console.warn('Save failed:', e);
            return false;
        }
    }

    load() {
        try {
            const raw = localStorage.getItem(this.gameId + '_save');
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (e) {
            console.warn('Load failed:', e);
            return null;
        }
    }

    setCheckpoint(x, y, world, level) {
        this.currentCheckpoint = { x, y, world, level };
    }

    getCheckpoint() {
        return this.currentCheckpoint;
    }

    deleteSave() {
        localStorage.removeItem(this.gameId + '_save');
    }

    hasSave() {
        return localStorage.getItem(this.gameId + '_save') !== null;
    }

    // Settings (separate from game save)
    saveSettings(settings) {
        try {
            localStorage.setItem(this.gameId + '_settings', JSON.stringify(settings));
        } catch (e) {}
    }

    loadSettings() {
        try {
            const raw = localStorage.getItem(this.gameId + '_settings');
            return raw ? JSON.parse(raw) : { musicVolume: 0.7, sfxVolume: 0.8, screenShake: true };
        } catch (e) {
            return { musicVolume: 0.7, sfxVolume: 0.8, screenShake: true };
        }
    }
}
