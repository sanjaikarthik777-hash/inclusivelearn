/**
 * InclusiveLearn — AI Tutor Chat Interface
 */

class AITutor {
  constructor() {
    this.messages = [];
    this.isTyping = false;
    this.tts = window.speechSynthesis;
    this.voiceEnabled = false;
    this.initElements();
    this.bindEvents();
    this.sendWelcome();
  }

  initElements() {
    this.chatContainer = document.getElementById('chat-messages');
    this.inputEl = document.getElementById('chat-input');
    this.sendBtn = document.getElementById('chat-send-btn');
    this.voiceBtn = document.getElementById('chat-voice-btn');
    this.clearBtn = document.getElementById('chat-clear-btn');
    this.ttsBtn = document.getElementById('chat-tts-btn');
    this.quickReplies = document.getElementById('quick-replies');
  }

  bindEvents() {
    this.sendBtn?.addEventListener('click', () => this.sendMessage());
    this.inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.sendMessage(); }
    });
    this.clearBtn?.addEventListener('click', () => this.clearChat());
    this.ttsBtn?.addEventListener('click', () => this.toggleTTS());
    this.voiceBtn?.addEventListener('click', () => this.startVoiceInput());

    // Quick reply buttons
    document.querySelectorAll('.quick-reply').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.inputEl) this.inputEl.value = btn.dataset.msg;
        this.sendMessage();
      });
    });
  }

  sendWelcome() {
    const welcomeMsg = "👋 Hello! I'm your AI Learning Assistant. I can help you with Math, Science, English, History, and more! What would you like to learn today?";
    setTimeout(() => this.appendMessage('assistant', welcomeMsg), 800);
  }

  async sendMessage() {
    const msg = this.inputEl?.value?.trim();
    if (!msg || this.isTyping) return;

    this.inputEl.value = '';
    this.appendMessage('user', msg);
    this.showTypingIndicator();

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg })
      });
      const data = await res.json();

      this.hideTypingIndicator();
      this.appendMessage('assistant', data.response);

      if (data.summary) {
        this.appendSummaryCard(data.summary);
      }

      if (this.voiceEnabled && this.tts) {
        this.speakText(data.response);
      }
    } catch(err) {
      this.hideTypingIndicator();
      this.appendMessage('assistant', '❌ Connection error. Please try again.');
    }
  }

  appendMessage(role, content) {
    if (!this.chatContainer) return;
    const isUser = role === 'user';
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const msgEl = document.createElement('div');
    msgEl.className = `chat-message ${isUser ? 'user-msg' : 'ai-msg'} fade-in-up`;
    msgEl.innerHTML = `
      <div class="msg-avatar">${isUser ? '👤' : '🤖'}</div>
      <div class="msg-body">
        <div class="msg-bubble">${this.formatMessage(content)}</div>
        <span class="msg-time">${time}</span>
      </div>
    `;
    this.chatContainer.appendChild(msgEl);
    this.scrollToBottom();
    this.messages.push({ role, content, time });
  }

  appendSummaryCard(summary) {
    if (!this.chatContainer) return;
    const card = document.createElement('div');
    card.className = 'summary-card fade-in-up';
    card.innerHTML = `
      <div class="summary-header">💡 Key Takeaway</div>
      <p class="summary-text">${summary}</p>
    `;
    this.chatContainer.appendChild(card);
    this.scrollToBottom();
  }

  showTypingIndicator() {
    this.isTyping = true;
    if (!this.chatContainer) return;
    const indicator = document.createElement('div');
    indicator.id = 'typing-indicator';
    indicator.className = 'chat-message ai-msg';
    indicator.innerHTML = `
      <div class="msg-avatar">🤖</div>
      <div class="msg-body">
        <div class="msg-bubble typing-bubble">
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
        </div>
      </div>
    `;
    this.chatContainer.appendChild(indicator);
    this.scrollToBottom();
  }

  hideTypingIndicator() {
    this.isTyping = false;
    document.getElementById('typing-indicator')?.remove();
  }

  formatMessage(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.chatContainer) {
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
      }
    }, 50);
  }

  clearChat() {
    if (this.chatContainer) this.chatContainer.innerHTML = '';
    this.messages = [];
    this.sendWelcome();
  }

  toggleTTS() {
    this.voiceEnabled = !this.voiceEnabled;
    if (this.ttsBtn) {
      this.ttsBtn.classList.toggle('active', this.voiceEnabled);
      this.ttsBtn.title = this.voiceEnabled ? 'Disable TTS' : 'Enable TTS';
    }
    Toast.show(`Text-to-Speech ${this.voiceEnabled ? 'enabled' : 'disabled'}`, 'info');
  }

  speakText(text) {
    if (!this.tts) return;
    this.tts.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/<[^>]*>/g, ''));
    utterance.rate = 0.95;
    this.tts.speak(utterance);
  }

  startVoiceInput() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { Toast.show('Voice input not supported', 'warning'); return; }

    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;

    this.voiceBtn?.classList.add('active');
    rec.start();

    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      if (this.inputEl) this.inputEl.value = transcript;
      this.voiceBtn?.classList.remove('active');
      this.sendMessage();
    };

    rec.onerror = () => {
      this.voiceBtn?.classList.remove('active');
      Toast.show('Voice input failed', 'error');
    };

    rec.onend = () => this.voiceBtn?.classList.remove('active');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('chat-messages')) {
    window.aiTutor = new AITutor();
  }
});
