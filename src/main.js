import './styles/themes.css';
import './styles/animations.css';
import './styles/main.css';

import './components/AppNavbar.js';
import './components/GoalModal.js';
import './components/GoalCard.js';
import { storageService } from './services/storageService.js';
import { bankService } from './services/bankService.js';
import { containsProfanity } from './utils/profanityFilter.js';
import { launchConfetti } from './utils/confetti.js';

let cachedGoals = [];
let currentUser = null;

function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function navigateTo(route) {
  document.querySelectorAll('.view-section').forEach((sec) => sec.classList.remove('active'));
  const target = document.getElementById(`view-${route}`);
  if (target) target.classList.add('active');
}

function applyTheme(theme) {
  document.documentElement.dataset.mode = theme.mode;
  document.documentElement.dataset.accent = theme.accent;
  storageService.saveTheme(theme);
}

function renderBankUI() {
  const bank = storageService.getBankData();
  document.getElementById('total-balance-display').textContent = `$ ${bank.balance.toLocaleString('es-CO')} COP`;
  const list = document.getElementById('movements-list');
  list.innerHTML = bank.movements.length
    ? bank.movements.map((m) => `
        <li>
          <span>${m.title} <small class="muted-text">(${m.date})</small></span>
          <strong style="color: ${m.amount >= 0 ? '#16a34a' : '#dc2626'}">
            ${m.amount >= 0 ? '+' : ''}$ ${m.amount.toLocaleString('es-CO')}
          </strong>
        </li>
      `).join('')
    : '<li class="muted-text">Presiona "Sincronizar Banco" para simular actividad.</li>';
}

async function loadAndRenderGoals() {
  const grid = document.getElementById('goals-grid');

  if (!currentUser) {
    grid.innerHTML = `
      <div class="card" style="grid-column: 1 / -1; text-align: center;">
        <h3>Inicia sesión para ver tus metas privadas</h3>
        <p class="muted-text" style="margin: 0.5rem 0 1rem;">Cada cuenta tiene su propio espacio protegido en la nube.</p>
        <button id="btn-inline-login" class="btn-primary">Crear cuenta / Iniciar sesión</button>
      </div>
    `;
    document.getElementById('btn-inline-login')?.addEventListener('click', () => navigateTo('auth'));
    return;
  }

  grid.innerHTML = '<p class="muted-text">Cargando tus metas...</p>';

  try {
    cachedGoals = await storageService.getGoals();
    grid.innerHTML = '';

    if (!cachedGoals.length) {
      grid.innerHTML = '<p class="muted-text">Aún no tienes metas creadas. ¡Crea la primera con "+ Nueva Meta"!</p>';
      return;
    }

    cachedGoals.forEach((g) => {
      const card = document.createElement('goal-card');
      card.goal = g;
      grid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<p class="error-text">Error al cargar tus metas desde Supabase.</p>';
  }
}

async function refreshSessionState() {
  currentUser = await storageService.getCurrentUser();
  const label = document.getElementById('current-user-label');
  if (currentUser) {
    const nick = currentUser.user_metadata?.nickname || currentUser.email.split('@')[0];
    label.textContent = `👤 ${nick} (${currentUser.email})`;
  } else {
    label.textContent = 'Sesión: Invitado (Inicia sesión para guardar metas)';
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  applyTheme(storageService.getTheme());
  renderBankUI();
  await refreshSessionState();
  await loadAndRenderGoals();

  document.addEventListener('navigate', (e) => navigateTo(e.detail.route));

  document.querySelectorAll('[data-footer-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.footerRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  const goalModal = document.querySelector('goal-modal');
  const openGoalIfAuth = () => {
    if (!currentUser) {
      showToast('Inicia sesión primero para crear tu meta privada.');
      navigateTo('auth');
      return;
    }
    goalModal.open();
  };

  document.getElementById('btn-open-goal-modal').addEventListener('click', openGoalIfAuth);
  document.getElementById('btn-open-goal-modal-2').addEventListener('click', openGoalIfAuth);

  document.addEventListener('goal-created', async (e) => {
    try {
      await storageService.createGoal(e.detail);
      await loadAndRenderGoals();
      navigateTo('metas');
      showToast(`Meta "${e.detail.name}" guardada en tu cuenta.`);
    } catch (err) {
      showToast(err.message || 'Error al guardar la meta.');
    }
  });

  document.addEventListener('deposit-goal', async (e) => {
    const amount = Number(e.detail.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast('Ingresa un monto válido mayor a $0 COP.');
      return;
    }

    const goal = cachedGoals.find((g) => String(g.id) === String(e.detail.id));
    if (!goal) return;

    const wasCompleted = Number(goal.saved) >= Number(goal.target);
    const newSaved = Math.min(Number(goal.target), Number(goal.saved) + amount);
    const actualDeposited = newSaved - Number(goal.saved);

    try {
      await storageService.updateGoal(goal.id, { saved: newSaved });
      await loadAndRenderGoals();

      if (!wasCompleted && newSaved >= Number(goal.target)) {
        launchConfetti();
        showToast(`🎉 ¡Felicidades! Cumpliste tu meta: ${goal.name}`);
      } else {
        showToast(`Abonaste $ ${actualDeposited.toLocaleString('es-CO')} a "${goal.name}"`);
      }
    } catch (err) {
      showToast('Error al registrar el abono.');
    }
  });

  document.addEventListener('delete-goal', async (e) => {
    try {
      await storageService.deleteGoal(e.detail.id);
      await loadAndRenderGoals();
      showToast('Meta eliminada.');
    } catch (err) {
      showToast('No se pudo eliminar la meta.');
    }
  });

  document.getElementById('btn-sync-bank').addEventListener('click', () => {
    const { latest } = bankService.syncNewMovement();
    renderBankUI();
    const prefix = latest.amount >= 0 ? 'Ingreso detectado' : 'Gasto registrado';
    showToast(`🏦 ${prefix}: ${latest.title}`);
  });

  const settingsDialog = document.getElementById('settings-dialog');
  document.getElementById('btn-close-settings').addEventListener('click', () => settingsDialog.close());

  document.querySelectorAll('[data-set-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = storageService.getTheme();
      applyTheme({ ...current, mode: btn.dataset.setMode });
    });
  });

  document.querySelectorAll('[data-set-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = storageService.getTheme();
      applyTheme({ ...current, accent: btn.dataset.setAccent });
    });
  });

  document.getElementById('btn-go-auth').addEventListener('click', () => {
    settingsDialog.close();
    navigateTo('auth');
  });

  document.getElementById('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nickname = document.getElementById('auth-nickname').value.trim();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    const errorEl = document.getElementById('nickname-error');

    if (containsProfanity(nickname)) {
      errorEl.textContent = 'Ese apodo contiene lenguaje ofensivo. Por favor elige otro.';
      return;
    }
    errorEl.textContent = '';

    try {
      await storageService.registerOrLogin({ nickname, email, password });
      await refreshSessionState();
      await loadAndRenderGoals();
      showToast(`¡Bienvenido, ${nickname}!`);
      navigateTo('metas');
    } catch (err) {
      showToast(err.message || 'Error al iniciar sesión.');
    }
  });

  document.getElementById('btn-logout').addEventListener('click', async () => {
    await storageService.logout();
    cachedGoals = [];
    await refreshSessionState();
    await loadAndRenderGoals();
    settingsDialog.close();
    showToast('Sesión cerrada.');
  });

  document.getElementById('btn-delete-account').addEventListener('click', async () => {
    await storageService.logout();
    localStorage.clear();
    cachedGoals = [];
    await refreshSessionState();
    await loadAndRenderGoals();
    renderBankUI();
    settingsDialog.close();
    showToast('Sesión cerrada y caché local limpiada.');
  });
});