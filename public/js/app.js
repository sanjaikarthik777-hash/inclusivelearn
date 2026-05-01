/**
 * InclusiveLearn - Global App JavaScript
 * Handles: theme toggle, auth state, accessibility modes, toast notifications
 */

// ============================================================
// THEME MANAGEMENT
// ============================================================
const ThemeManager = {
  init() {
    const saved = localStorage.getItem('il-theme') || 'dark';
    this.apply(saved);
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.addEventListener('click', () => this.toggle());
    });
  },
  apply(theme) {
    document.body.classList.toggle('light-mode', theme === 'light');
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.innerHTML = theme === 'light' ? '🌙' : '☀️';
    });
    localStorage.setItem('il-theme', theme);
  },
  toggle() {
    const current = localStorage.getItem('il-theme') || 'dark';
    this.apply(current === 'dark' ? 'light' : 'dark');
  }
};

// ============================================================
// AUTH MANAGER
// ============================================================
const AuthManager = {
  getToken() { return localStorage.getItem('il-token'); },
  getUser() {
    const u = localStorage.getItem('il-user');
    try { return u ? JSON.parse(u) : null; } catch(e) { return null; }
  },
  isLoggedIn() { return !!this.getToken(); },
  logout() {
    localStorage.removeItem('il-token');
    localStorage.removeItem('il-user');
    window.location.href = '/login';
  },
  updateNavbar() {
    const user = this.getUser();
    const authLinks = document.querySelectorAll('.auth-link');
    const userLinks = document.querySelectorAll('.user-link');
    const adminLinks = document.querySelectorAll('.admin-link');

    if (user) {
      authLinks.forEach(el => el.style.display = 'none');
      userLinks.forEach(el => el.style.display = 'flex');
      if (user.role === 'admin') {
        adminLinks.forEach(el => el.style.display = 'flex');
      }
      document.querySelectorAll('.user-name-display').forEach(el => {
        el.textContent = user.name || user.email;
      });
    } else {
      authLinks.forEach(el => el.style.display = 'flex');
      userLinks.forEach(el => el.style.display = 'none');
      adminLinks.forEach(el => el.style.display = 'none');
    }

    document.querySelectorAll('.logout-btn').forEach(btn => {
      btn.addEventListener('click', () => AuthManager.logout());
    });
  }
};

// ============================================================
// ACCESSIBILITY MANAGER
// ============================================================
const AccessibilityManager = {
  state: {
    deafMode: false,
    blindMode: false,
    highContrast: false,
    largeFont: false
  },
  init() {
    const saved = localStorage.getItem('il-access');
    if (saved) {
      try { this.state = { ...this.state, ...JSON.parse(saved) }; } catch(e) {}
    }
    this.apply();
    this.bindButtons();
  },
  apply() {
    document.body.classList.toggle('high-contrast', this.state.highContrast);
    document.body.classList.toggle('large-font', this.state.largeFont);
    document.body.classList.toggle('deaf-mode', this.state.deafMode);
    document.body.classList.toggle('blind-mode', this.state.blindMode);
    localStorage.setItem('il-access', JSON.stringify(this.state));

    document.querySelectorAll('[data-access]').forEach(btn => {
      const mode = btn.dataset.access;
      btn.classList.toggle('active', !!this.state[mode]);
    });
  },
  toggle(mode) {
    this.state[mode] = !this.state[mode];
    this.apply();
    Toast.show(`${mode.replace(/([A-Z])/g, ' $1').replace('Mode', ' Mode')} ${this.state[mode] ? 'enabled' : 'disabled'}`, 'info');
    document.dispatchEvent(new CustomEvent('accessibilityChange', { detail: { ...this.state } }));
  },
  bindButtons() {
    document.querySelectorAll('[data-access]').forEach(btn => {
      btn.addEventListener('click', () => this.toggle(btn.dataset.access));
    });
  }
};

// ============================================================
// TOAST NOTIFICATIONS
// ============================================================
const Toast = {
  container: null,
  init() {
    if (!document.querySelector('.toast-container-main')) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container-main';
      document.body.appendChild(this.container);
    } else {
      this.container = document.querySelector('.toast-container-main');
    }
  },
  show(message, type = 'info', duration = 3500) {
    if (!this.container) this.init();
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = `toast-main ${type}`;
    toast.innerHTML = `
      <span style="font-size:1.1rem">${icons[type] || icons.info}</span>
      <span style="flex:1;font-size:0.9rem;color:var(--text-primary)">${message}</span>
      <button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:1rem">✕</button>
    `;
    this.container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; toast.style.transition = 'all 0.3s ease'; setTimeout(() => toast.remove(), 300); }, duration);
  }
};

// ============================================================
// API HELPER
// ============================================================
const API = {
  baseUrl: '',
  async request(method, endpoint, data = null) {
    const headers = { 'Content-Type': 'application/json' };
    const token = AuthManager.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const config = { method, headers };
    if (data) config.body = JSON.stringify(data);

    const res = await fetch(`${this.baseUrl}/api${endpoint}`, config);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Request failed');
    return json;
  },
  get(endpoint) { return this.request('GET', endpoint); },
  post(endpoint, data) { return this.request('POST', endpoint, data); },
  put(endpoint, data) { return this.request('PUT', endpoint, data); },
  delete(endpoint) { return this.request('DELETE', endpoint); }
};

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  Toast.init();
  AccessibilityManager.init();
  AuthManager.updateNavbar();

  // Animate elements on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

  // Star ratings
  document.querySelectorAll('.star-rating').forEach(el => {
    const val = parseFloat(el.dataset.rating || 0);
    let stars = '';
    for (let i = 1; i <= 5; i++) {
      stars += `<span style="color:${i <= val ? '#FFBE42' : 'var(--border)'}">★</span>`;
    }
    el.innerHTML = stars;
  });
});

// Expose globals
window.AuthManager = AuthManager;
window.AccessibilityManager = AccessibilityManager;
window.Toast = Toast;
window.API = API;
window.ThemeManager = ThemeManager;
