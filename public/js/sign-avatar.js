/**
 * InclusiveLearn — Sign Language Avatar System
 * Dynamically updates avatar gestures based on subtitle text
 */

class SignAvatar {
  constructor() {
    this.enabled = true;
    this.currentText = '';
    this.currentGestures = [];
    this.animationQueue = [];
    this.isAnimating = false;

    // Gesture library
    this.gestureMap = {
      'welcome': { left: '🤲', right: '🤲', pose: 'open' },
      'hello': { left: '✋', right: '✋', pose: 'wave' },
      'learn': { left: '📖', right: '🤔', pose: 'think' },
      'education': { left: '🏫', right: '✏️', pose: 'write' },
      'math': { left: '🔢', right: '✍️', pose: 'count' },
      'science': { left: '🔬', right: '💡', pose: 'discover' },
      'language': { left: '🗣️', right: '👄', pose: 'speak' },
      'number': { left: '🔢', right: '☝️', pose: 'point' },
      'understand': { left: '🤔', right: '💭', pose: 'think' },
      'practice': { left: '🔄', right: '✏️', pose: 'write' },
      'thank': { left: '🙏', right: '🙏', pose: 'gratitude' },
      'begin': { left: '▶️', right: '👉', pose: 'point-forward' },
      'concept': { left: '💡', right: '🤔', pose: 'think' },
      'equal': { left: '⚖️', right: '⚖️', pose: 'balance' },
      'translate': { left: '🔄', right: '💬', pose: 'convert' },
      'speech': { left: '🗣️', right: '👂', pose: 'communicate' },
      'student': { left: '🎓', right: '📚', pose: 'study' },
      'pattern': { left: '🔁', right: '👁️', pose: 'observe' },
      'algebra': { left: '✖️', right: '📊', pose: 'calculate' },
      'equation': { left: '➕', right: '➖', pose: 'balance' },
      'explore': { left: '🔍', right: '🗺️', pose: 'search' },
      'universe': { left: '🌌', right: '⭐', pose: 'wonder' },
      'default': { left: '👋', right: '✋', pose: 'neutral' }
    };

    // Avatar states (body poses)
    this.poses = {
      'neutral': { rotation: 0, handHeight: 0, expression: '😊' },
      'think': { rotation: -5, handHeight: -15, expression: '🤔' },
      'point': { rotation: 5, handHeight: -10, expression: '☝️' },
      'write': { rotation: 0, handHeight: 5, expression: '✏️' },
      'wave': { rotation: 10, handHeight: -20, expression: '😄' },
      'open': { rotation: 0, handHeight: -5, expression: '🤗' },
      'gratitude': { rotation: 0, handHeight: -25, expression: '🙏' },
      'calculate': { rotation: -3, handHeight: 0, expression: '🔢' },
      'balance': { rotation: 0, handHeight: 10, expression: '⚖️' },
      'study': { rotation: -5, handHeight: 5, expression: '📚' },
      'wonder': { rotation: 15, handHeight: -20, expression: '✨' }
    };

    this.initElements();
    this.listenForSubtitles();
    this.startIdleAnimation();
  }

  initElements() {
    this.panel = document.getElementById('sign-avatar-panel');
    this.leftHand = document.getElementById('avatar-left-hand');
    this.rightHand = document.getElementById('avatar-right-hand');
    this.captionEl = document.getElementById('avatar-caption');
    this.statusEl = document.getElementById('avatar-status');
    this.gestureBar = document.getElementById('gesture-bar');
    this.avatarBody = document.getElementById('avatar-body');
    this.avatarHead = document.getElementById('avatar-head');
    this.toggleBtn = document.getElementById('sign-avatar-toggle');
    this.signPanel = document.getElementById('sign-panel-wrapper');

    this.toggleBtn?.addEventListener('click', () => this.toggle());
  }

  listenForSubtitles() {
    document.addEventListener('subtitleUpdate', (e) => {
      if (!this.enabled) return;
      const { text, signData } = e.detail;
      this.updateFromSubtitle(text, signData);
    });
  }

  updateFromSubtitle(text, signData = null) {
    this.currentText = text;
    if (this.captionEl) this.captionEl.textContent = `"${text}"`;

    // Extract key words
    const words = text.toLowerCase().split(' ').filter(w => w.length > 3);
    const matchedGestures = words
      .filter(w => this.gestureMap[w])
      .slice(0, 3);

    // Fetch animation data from API and animate
    this.fetchSignAnimation(text, signData, matchedGestures);
  }

  async fetchSignAnimation(text, signData = null, localGestures = []) {
    try {
      // Try API first
      const res = await fetch('/api/ai/sign-language', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      const data = await res.json();

      if (data.animations) {
        this.animateFromAPI(data.animations, localGestures, signData);
      }
    } catch(err) {
      // Fallback to local gesture library
      this.animateLocal(localGestures, signData);
    }
  }

  animateFromAPI(animations, localGestures, signData) {
    const wordGestures = animations.map(a => a.word);
    this.displayGestures(wordGestures);

    // Pick gesture based on matched words
    const matched = localGestures.length ? localGestures[0] : 'default';
    const gesture = this.gestureMap[matched] || this.gestureMap.default;
    const pose = this.poses[gesture.pose] || this.poses.neutral;

    this.animateAvatar(gesture, pose);
  }

  animateLocal(localGestures, signData) {
    const matched = localGestures.length ? localGestures[0] : 'default';
    this.displayGestures(localGestures.length ? localGestures : ['neutral']);
    const gesture = this.gestureMap[matched] || this.gestureMap.default;
    const pose = this.poses[gesture.pose] || this.poses.neutral;
    this.animateAvatar(gesture, pose);
  }

  animateAvatar(gesture, pose) {
    // Update hands
    if (this.leftHand) {
      this.leftHand.style.transform = `translateY(${pose.handHeight}px) rotate(${-pose.rotation}deg)`;
      this.leftHand.textContent = gesture.left;
    }
    if (this.rightHand) {
      this.rightHand.style.transform = `translateY(${pose.handHeight}px) rotate(${pose.rotation}deg)`;
      this.rightHand.textContent = gesture.right;
    }

    // Update body tilt
    if (this.avatarBody) {
      this.avatarBody.style.transform = `rotate(${pose.rotation * 0.3}deg)`;
    }

    // Update head expression
    if (this.avatarHead) {
      this.avatarHead.textContent = pose.expression;
    }

    // Activate ring pulse
    const ring = document.querySelector('.avatar-ring');
    if (ring) {
      ring.classList.add('active');
      setTimeout(() => ring.classList.remove('active'), 2000);
    }

    // Update status
    if (this.statusEl) {
      this.statusEl.innerHTML = `<span class="avatar-status-dot"></span> Signing...`;
    }
    setTimeout(() => {
      if (this.statusEl) this.statusEl.innerHTML = `<span class="avatar-status-dot"></span> Ready`;
    }, 2000);
  }

  displayGestures(words) {
    if (!this.gestureBar) return;
    this.gestureBar.innerHTML = words.map(w =>
      `<span class="gesture-chip active">${w}</span>`
    ).join('');
    setTimeout(() => {
      this.gestureBar.querySelectorAll('.gesture-chip').forEach(c => c.classList.remove('active'));
    }, 2000);
  }

  startIdleAnimation() {
    const neutralGesture = this.gestureMap.default;
    const neutralPose = this.poses.neutral;

    setInterval(() => {
      if (!this.isAnimating && this.enabled && !this.currentText) {
        this.animateAvatar(neutralGesture, neutralPose);
      }
    }, 4000);
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.toggleBtn) {
      this.toggleBtn.textContent = this.enabled ? '🤟 Disable Sign Language' : '🤟 Enable Sign Language';
      this.toggleBtn.classList.toggle('disabled', !this.enabled);
    }
    if (this.signPanel) {
      this.signPanel.style.opacity = this.enabled ? '1' : '0.4';
    }
    if (!this.enabled && this.captionEl) {
      this.captionEl.textContent = 'Sign language disabled';
    }
    Toast.show(`Sign Language ${this.enabled ? 'enabled' : 'disabled'}`, 'info');
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('sign-avatar-panel')) {
    window.signAvatar = new SignAvatar();
  }
});

window.SignAvatar = SignAvatar;
