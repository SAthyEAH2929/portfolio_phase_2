/**
 * HUD Module
 * Manages minimal on-screen heads-up display, current zone compass indicator,
 * fast-travel warp buttons, audio toggle, and proximity interaction prompts.
 */

import { portfolioData } from '../data/portfolioData.js';
import { soundManager } from '../audio/SoundManager.js';

export class HUD {
  constructor(options = {}) {
    this.onWarp = options.onWarp;
    this.onToggleAudio = options.onToggleAudio;
    this.onToggleDayNight = options.onToggleDayNight;
    this.onToggleReader = options.onToggleReader;
    this.onOpenModal = options.onOpenModal;

    this.currentZoneId = 'home';
    this.nearbyInteractive = null;

    // DOM Elements
    this.zoneLabel = document.getElementById('hud-current-zone');
    this.zoneIcon = document.getElementById('hud-zone-icon');
    this.promptBanner = document.getElementById('hud-interaction-prompt');
    this.promptText = document.getElementById('prompt-text');
    this.audioBtn = document.getElementById('btn-audio-toggle');
    this.dayNightBtn = document.getElementById('btn-daynight-toggle');
    this.readerBtn = document.getElementById('btn-reader-toggle');
    this.warpNav = document.getElementById('hud-warp-nav');

    this.initEventListeners();
  }

  initEventListeners() {
    // Audio mute toggle
    if (this.audioBtn) {
      this.audioBtn.addEventListener('click', () => {
        const isPlaying = soundManager.toggleMute();
        this.updateAudioUI(isPlaying);
      });
    }

    // Day/Night toggle
    if (this.dayNightBtn) {
      this.dayNightBtn.addEventListener('click', () => {
        if (this.onToggleDayNight) {
          const isNight = this.onToggleDayNight();
          this.dayNightBtn.innerHTML = isNight ? '🌙 Night' : '☀️ Day';
          soundManager.playClick();
        }
      });
    }

    // 2D Reader mode toggle
    if (this.readerBtn) {
      this.readerBtn.addEventListener('click', () => {
        if (this.onToggleReader) this.onToggleReader();
        soundManager.playClick();
      });
    }

    // Fast-travel nav buttons
    if (this.warpNav) {
      const buttons = this.warpNav.querySelectorAll('.warp-btn');
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          const zoneId = btn.getAttribute('data-zone');
          if (this.onWarp) this.onWarp(zoneId);
        });
      });
    }

    // Proximity interaction button click
    if (this.promptBanner) {
      this.promptBanner.addEventListener('click', () => {
        if (this.nearbyInteractive && this.onOpenModal) {
          const meta = this.nearbyInteractive.meta;
          this.onOpenModal(meta.type, meta);
        }
      });
    }

    // Keyboard [E] shortcut for interaction
    window.addEventListener('keydown', (e) => {
      if ((e.key === 'e' || e.key === 'E') && this.nearbyInteractive && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        const meta = this.nearbyInteractive.meta;
        if (this.onOpenModal) this.onOpenModal(meta.type, meta);
      }
    });
  }

  updateAudioUI(isPlaying) {
    if (!this.audioBtn) return;
    if (isPlaying) {
      this.audioBtn.innerHTML = '<span class="wave-icon">🔊</span> Music ON';
      this.audioBtn.classList.add('active');
    } else {
      this.audioBtn.innerHTML = '🔇 Muted';
      this.audioBtn.classList.remove('active');
    }
  }

  setCurrentZone(zoneId) {
    if (this.currentZoneId === zoneId) return;
    this.currentZoneId = zoneId;

    const zone = portfolioData.zones.find(z => z.id === zoneId) || portfolioData.zones[0];
    if (this.zoneLabel) this.zoneLabel.innerText = zone.name;
    if (this.zoneIcon) this.zoneIcon.innerText = zone.icon;

    // Update active state on top nav bar
    if (this.warpNav) {
      const buttons = this.warpNav.querySelectorAll('.warp-btn');
      buttons.forEach(btn => {
        if (btn.getAttribute('data-zone') === zoneId) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    }
  }

  showInteractionPrompt(meta) {
    this.nearbyInteractive = { meta };
    if (!this.promptBanner || !this.promptText) return;

    let text = `Press [E] or Click to Inspect ${meta.title || 'Zone'}`;
    this.promptText.innerText = text;
    this.promptBanner.classList.remove('hidden');
    this.promptBanner.classList.add('visible');
  }

  hideInteractionPrompt() {
    this.nearbyInteractive = null;
    if (!this.promptBanner) return;
    this.promptBanner.classList.remove('visible');
    this.promptBanner.classList.add('hidden');
  }
}
