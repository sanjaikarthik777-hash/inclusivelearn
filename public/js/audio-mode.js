/**
 * InclusiveLearn — Audio Mode (Text-to-Speech + Voice Navigation)
 * For Blind Students: reads subtitles & content; voice commands for navigation
 */

class AudioMode {
  constructor() {
    this.enabled = false;
    this.synth = window.speechSynthesis;
    this.recognition = null;
    this.isListening = false;
    this.lastSpoken = '';
    this.voices = [];
    this.preferredVoice = null;

    this.initSpeech();
    this.initVoiceCommands();
    this.bindControls();
    this.listenForSubtitles();
  }

  initSpeech() {
    if (!this.synth) return;
    const loadVoices = () => {
      this.voices = this.synth.getVoices();
      this.preferredVoice = this.voices.find(v =>
        v.lang === 'en-US' && v.name.includes('Female')
      ) || this.voices.find(v => v.lang === 'en-US') || this.voices[0];
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  initVoiceCommands() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-US';

    this.recognition.onresult = (e) => {
      const command = e.results[e.results.length - 1][0].transcript.toLowerCase().trim();
      this.handleVoiceCommand(command);
    };

    this.recognition.onerror = (e) => {
      console.warn('Voice recognition error:', e.error);
      this.updateMicUI(false);
    };

    this.recognition.onend = () => {
      if (this.isListening) this.recognition.start(); // auto-restart
    };
  }

  handleVoiceCommand(command) {
    const video = document.getElementById('main-video');
    const feedbackEl = document.getElementById('voice-command-feedback');

    console.log('Voice command:', command);
    this.showVoiceFeedback(command);

    if (command.includes('play') || command.includes('start')) {
      video?.play();
      this.speak('Playing video');
    } else if (command.includes('pause') || command.includes('stop')) {
      video?.pause();
      this.speak('Video paused');
    } else if (command.includes('next lesson') || command.includes('next')) {
      document.getElementById('next-lesson-btn')?.click();
      this.speak('Going to next lesson');
    } else if (command.includes('previous') || command.includes('back') || command.includes('prev')) {
      document.getElementById('prev-lesson-btn')?.click();
      this.speak('Going to previous lesson');
    } else if (command.includes('subtitle') || command.includes('caption')) {
      document.getElementById('subtitle-toggle')?.click();
      this.speak('Subtitles toggled');
    } else if (command.includes('full screen') || command.includes('fullscreen')) {
      document.getElementById('fullscreen-btn')?.click();
      this.speak('Full screen toggled');
    } else if (command.includes('faster') || command.includes('speed up')) {
      const sel = document.getElementById('speed-select');
      if (sel) { sel.value = '1.5'; sel.dispatchEvent(new Event('change')); }
      this.speak('Playback speed increased');
    } else if (command.includes('slower') || command.includes('slow down')) {
      const sel = document.getElementById('speed-select');
      if (sel) { sel.value = '0.75'; sel.dispatchEvent(new Event('change')); }
      this.speak('Playback speed decreased');
    } else if (command.includes('volume up')) {
      if (video) video.volume = Math.min(1, video.volume + 0.2);
      this.speak('Volume increased');
    } else if (command.includes('volume down')) {
      if (video) video.volume = Math.max(0, video.volume - 0.2);
      this.speak('Volume decreased');
    } else if (command.includes('repeat') || command.includes('again')) {
      this.speak(this.lastSpoken || 'Nothing to repeat');
    } else if (command.includes('help')) {
      this.speak('Available commands: play, pause, next, previous, subtitle, fullscreen, faster, slower, volume up, volume down, repeat');
    }
  }

  speak(text, interrupt = true) {
    if (!this.synth || !text) return;
    if (interrupt) this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = this.preferredVoice;
    utterance.rate = 0.95;
    utterance.pitch = 1.05;
    utterance.volume = 1;

    this.lastSpoken = text;
    this.synth.speak(utterance);

    // Update waveform UI
    this.updateWaveform(true);
    utterance.onend = () => this.updateWaveform(false);
  }

  listenForSubtitles() {
    document.addEventListener('subtitleUpdate', (e) => {
      if (!this.enabled) return;
      const { text } = e.detail;
      if (text && text !== this.lastSpoken) {
        this.speak(text);
      }
    });
  }

  updateWaveform(isPlaying) {
    const waveform = document.querySelector('.audio-waveform');
    if (waveform) waveform.classList.toggle('playing', isPlaying);
  }

  showVoiceFeedback(command) {
    const el = document.getElementById('voice-command-feedback');
    if (el) {
      el.textContent = `🎤 "${command}"`;
      el.style.opacity = '1';
      setTimeout(() => { el.style.opacity = '0'; }, 3000);
    }
  }

  startListening() {
    if (!this.recognition) {
      Toast.show('Voice recognition not supported in this browser', 'warning');
      return;
    }
    this.isListening = true;
    this.recognition.start();
    this.updateMicUI(true);
    this.speak('Voice commands activated. Say help for available commands.');
  }

  stopListening() {
    this.isListening = false;
    this.recognition?.stop();
    this.updateMicUI(false);
  }

  updateMicUI(active) {
    const micBtn = document.getElementById('voice-cmd-btn');
    if (micBtn) {
      micBtn.classList.toggle('active', active);
      micBtn.title = active ? 'Stop Voice Commands' : 'Start Voice Commands';
      micBtn.innerHTML = active
        ? '<i class="bi bi-mic-fill"></i> Listening...'
        : '<i class="bi bi-mic"></i> Voice Commands';
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    const btn = document.getElementById('audio-mode-btn');
    if (btn) {
      btn.classList.toggle('active', this.enabled);
      btn.classList.toggle('blind-active', this.enabled);
    }

    if (this.enabled) {
      this.speak('Audio mode enabled. All subtitles will be read aloud.');
      Toast.show('Audio Mode ON — subtitles will be read aloud', 'success');
    } else {
      this.synth.cancel();
      Toast.show('Audio Mode OFF', 'info');
    }
  }

  readPageContent() {
    const lessonTitle = document.getElementById('lesson-title')?.textContent || '';
    const lessonDesc = document.getElementById('lesson-description')?.textContent || '';
    const text = `${lessonTitle}. ${lessonDesc}`;
    this.speak(text);
  }

  bindControls() {
    document.getElementById('audio-mode-btn')?.addEventListener('click', () => this.toggle());
    document.getElementById('voice-cmd-btn')?.addEventListener('click', () => {
      this.isListening ? this.stopListening() : this.startListening();
    });
    document.getElementById('read-content-btn')?.addEventListener('click', () => this.readPageContent());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('audio-mode-btn')) {
    window.audioMode = new AudioMode();
  }
});

window.AudioMode = AudioMode;
