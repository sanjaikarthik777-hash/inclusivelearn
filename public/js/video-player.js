/**
 * InclusiveLearn — Custom Video Player
 * Features: Play/Pause, Seek, Volume, Speed, Fullscreen, Subtitle Sync
 */

class VideoPlayer {
  constructor(options = {}) {
    this.videoEl = options.videoEl || document.getElementById('main-video');
    this.subtitles = options.subtitles || [];
    this.onSubtitleChange = options.onSubtitleChange || null;

    if (!this.videoEl) return;

    this.currentSubtitle = null;
    this.subtitlesEnabled = true;
    this.autoplayNextLesson = false;

    this.initElements();
    this.bindEvents();
    this.loadSubtitles();
  }

  initElements() {
    this.container     = document.querySelector('.video-main-container');
    this.progressFill  = document.getElementById('video-progress-fill');
    this.bufferedFill  = document.getElementById('video-buffered');
    this.progressBar   = document.getElementById('video-progress-bar');
    this.progressCont  = document.getElementById('video-progress-container');
    this.playBtn       = document.getElementById('play-btn');
    this.muteBtn       = document.getElementById('mute-btn');
    this.volSlider     = document.getElementById('volume-slider');
    this.timeDisplay   = document.getElementById('time-display');
    this.speedSelect   = document.getElementById('speed-select');
    this.fullScreenBtn = document.getElementById('fullscreen-btn');
    this.subtitleBtn   = document.getElementById('subtitle-toggle');
    this.subtitleText  = document.getElementById('subtitle-text');
    this.subtitleOverlay = document.querySelector('.subtitle-overlay');
  }

  bindEvents() {
    const v = this.videoEl;

    // Play / Pause
    this.playBtn?.addEventListener('click', () => this.togglePlay());
    this.videoEl.addEventListener('click', () => this.togglePlay());
    this.videoEl.addEventListener('dblclick', () => this.toggleFullscreen());

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      switch(e.key) {
        case ' ': case 'k': e.preventDefault(); this.togglePlay(); break;
        case 'ArrowRight': this.videoEl.currentTime = Math.min(v.currentTime + 10, v.duration); break;
        case 'ArrowLeft': this.videoEl.currentTime = Math.max(v.currentTime - 10, 0); break;
        case 'ArrowUp': this.videoEl.volume = Math.min(v.volume + 0.1, 1); this.updateVolumeUI(); break;
        case 'ArrowDown': this.videoEl.volume = Math.max(v.volume - 0.1, 0); this.updateVolumeUI(); break;
        case 'm': this.toggleMute(); break;
        case 'f': this.toggleFullscreen(); break;
      }
    });

    // Progress bar
    this.progressCont?.addEventListener('click', (e) => {
      const rect = this.progressBar.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      this.videoEl.currentTime = percent * this.videoEl.duration;
    });

    let isDragging = false;
    this.progressCont?.addEventListener('mousedown', () => { isDragging = true; });
    document.addEventListener('mousemove', (e) => {
      if (!isDragging || !this.progressBar) return;
      const rect = this.progressBar.getBoundingClientRect();
      const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      this.progressFill.style.width = (percent * 100) + '%';
    });
    document.addEventListener('mouseup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      const rect = this.progressBar.getBoundingClientRect();
      const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      this.videoEl.currentTime = percent * this.videoEl.duration;
    });

    // Time update (main loop)
    this.videoEl.addEventListener('timeupdate', () => this.onTimeUpdate());
    this.videoEl.addEventListener('progress', () => this.updateBuffered());
    this.videoEl.addEventListener('play', () => this.updatePlayBtn());
    this.videoEl.addEventListener('pause', () => this.updatePlayBtn());
    this.videoEl.addEventListener('ended', () => this.onEnded());
    this.videoEl.addEventListener('loadedmetadata', () => this.updateTimeDisplay());

    // Volume
    this.volSlider?.addEventListener('input', () => {
      this.videoEl.volume = this.volSlider.value;
      this.videoEl.muted = this.volSlider.value == 0;
      this.updateVolumeUI();
    });

    this.muteBtn?.addEventListener('click', () => this.toggleMute());

    // Playback speed
    this.speedSelect?.addEventListener('change', () => {
      this.videoEl.playbackRate = parseFloat(this.speedSelect.value);
    });

    // Fullscreen
    this.fullScreenBtn?.addEventListener('click', () => this.toggleFullscreen());
    document.addEventListener('fullscreenchange', () => {
      const icon = document.fullscreenElement ? 'bi-fullscreen-exit' : 'bi-fullscreen';
      this.fullScreenBtn.innerHTML = `<i class="bi ${icon}"></i>`;
    });

    // Subtitle toggle
    this.subtitleBtn?.addEventListener('click', () => this.toggleSubtitles());

    // Auto-hide controls
    let hideTimer;
    this.container?.addEventListener('mousemove', () => {
      this.container.classList.remove('controls-hidden');
      clearTimeout(hideTimer);
      if (!this.videoEl.paused) {
        hideTimer = setTimeout(() => this.container.classList.add('controls-hidden'), 3000);
      }
    });
  }

  togglePlay() {
    if (this.videoEl.paused) {
      this.videoEl.play();
    } else {
      this.videoEl.pause();
    }
  }

  updatePlayBtn() {
    if (!this.playBtn) return;
    this.playBtn.innerHTML = this.videoEl.paused
      ? '<i class="bi bi-play-fill"></i>'
      : '<i class="bi bi-pause-fill"></i>';
  }

  toggleMute() {
    this.videoEl.muted = !this.videoEl.muted;
    this.updateVolumeUI();
  }

  updateVolumeUI() {
    if (this.muteBtn) {
      this.muteBtn.innerHTML = (this.videoEl.muted || this.videoEl.volume === 0)
        ? '<i class="bi bi-volume-mute-fill"></i>'
        : '<i class="bi bi-volume-up-fill"></i>';
    }
    if (this.volSlider) {
      this.volSlider.value = this.videoEl.muted ? 0 : this.videoEl.volume;
    }
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      this.container?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }

  onTimeUpdate() {
    const { currentTime, duration } = this.videoEl;
    if (isNaN(duration)) return;

    const pct = (currentTime / duration) * 100;
    if (this.progressFill) this.progressFill.style.width = pct + '%';
    this.updateTimeDisplay();
    this.syncSubtitles(currentTime);
  }

  updateBuffered() {
    if (!this.bufferedFill || this.videoEl.buffered.length === 0) return;
    const pct = (this.videoEl.buffered.end(0) / this.videoEl.duration) * 100;
    this.bufferedFill.style.width = pct + '%';
  }

  updateTimeDisplay() {
    if (!this.timeDisplay) return;
    const cur = this.formatTime(this.videoEl.currentTime);
    const total = this.formatTime(this.videoEl.duration || 0);
    this.timeDisplay.textContent = `${cur} / ${total}`;
  }

  formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  onEnded() {
    this.updatePlayBtn();
    if (this.autoplayNextLesson) {
      document.getElementById('next-lesson-btn')?.click();
    }
  }

  // ---- SUBTITLE SYSTEM ----
  loadSubtitles(subtitles = null) {
    if (subtitles) this.subtitles = subtitles;
  }

  syncSubtitles(currentTime) {
    if (!this.subtitlesEnabled || !this.subtitles.length) {
      if (this.subtitleText) this.subtitleText.classList.add('hidden');
      return;
    }

    const active = this.subtitles.find(s =>
      currentTime >= s.startTime && currentTime <= s.endTime
    );

    if (active && active !== this.currentSubtitle) {
      this.currentSubtitle = active;
      if (this.subtitleText) {
        this.subtitleText.textContent = active.text;
        this.subtitleText.classList.remove('hidden');
        this.subtitleText.classList.add('visible');
      }
      // Notify sign avatar & audio systems
      if (this.onSubtitleChange) this.onSubtitleChange(active);
      document.dispatchEvent(new CustomEvent('subtitleUpdate', { detail: active }));
    } else if (!active && this.currentSubtitle) {
      this.currentSubtitle = null;
      if (this.subtitleText) {
        this.subtitleText.classList.remove('visible');
        this.subtitleText.classList.add('hidden');
      }
    }
  }

  toggleSubtitles() {
    this.subtitlesEnabled = !this.subtitlesEnabled;
    if (this.subtitleBtn) {
      this.subtitleBtn.classList.toggle('active', this.subtitlesEnabled);
      this.subtitleBtn.title = this.subtitlesEnabled ? 'Disable Subtitles' : 'Enable Subtitles';
    }
    if (!this.subtitlesEnabled && this.subtitleText) {
      this.subtitleText.classList.add('hidden');
    }
    Toast.show(`Subtitles ${this.subtitlesEnabled ? 'enabled' : 'disabled'}`, 'info');
  }
}

window.VideoPlayer = VideoPlayer;
