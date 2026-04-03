// ============================================================
// SHADOW OF LYARI - Main Entry Point
// ============================================================

import { Engine } from './core/engine.js';
import { InputManager } from './core/input.js';
import { TitleScreen } from './ui/titlescreen.js';
import { GameplayScene } from './scenes/gameplay.js';

// Initialize engine
const engine = new Engine('gameCanvas');
const input = new InputManager();
engine.input = input;

// Create scenes
const titleScreen = new TitleScreen();
const gameplayScene = new GameplayScene();

// Register scenes
engine.addScene('title', titleScreen);
engine.addScene('gameplay', gameplayScene);

// Start
engine.start('title');
