class AppNavbar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <style>
        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 2rem;
          background: var(--bg-surface);
          border-bottom: 1px solid var(--border-color);
          position: sticky;
          top: 0;
          z-index: 100;
          backdrop-filter: blur(10px);
          transition: background var(--transition), border-color var(--transition);
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          font-family: var(--font-title);
          font-size: 1.45rem;
          font-weight: 700;
          color: var(--text-main);
        }
        .nav-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .nav-btn {
          background: transparent;
          color: var(--text-main);
          padding: 0.5rem 0.9rem;
          border-radius: 10px;
          font-size: 0.92rem;
        }
        .nav-btn:hover, .nav-btn.active {
          background: var(--bg-input);
        }
        .gear-btn {
          font-size: 1.2rem;
          padding: 0.45rem 0.65rem;
        }
        @media (max-width: 600px) {
          .navbar {
            flex-direction: column;
            gap: 0.75rem;
            padding: 0.85rem 1rem;
          }
          .nav-actions {
            justify-content: center;
          }
        }
      </style>
      <nav class="navbar">
        <div class="brand">
          <svg width="38" height="30" viewBox="0 0 64 48" fill="none" aria-hidden="true">
            <rect x="2" y="6" width="60" height="36" rx="6" fill="var(--accent-strong)" />
            <rect x="7" y="11" width="50" height="26" rx="3" stroke="var(--accent-text)" stroke-width="2" stroke-dasharray="4 3"/>
            <path d="M29 29V21L33 15C34 14 35.5 14.5 35.5 16V19H40C41.2 19 42 20.1 41.7 21.2L39.8 28.2C39.5 29.3 38.6 30 37.5 30H29ZM25 20H28V30H25V20Z" fill="var(--accent-text)"/>
          </svg>
          <span>My Goals</span>
        </div>

        <div class="nav-actions">
          <button class="nav-btn active" data-route="inicio">Inicio</button>
          <button class="nav-btn" data-route="metas">Mis Ahorros</button>
          <button class="nav-btn" data-route="consejos">Consejos</button>
          <button class="nav-btn gear-btn" id="open-settings-btn" title="Ajustes">⚙️</button>
        </div>
      </nav>
    `;

    this.querySelectorAll('[data-route]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.dispatchEvent(new CustomEvent('navigate', {
          bubbles: true,
          detail: { route: btn.dataset.route }
        }));
      });
    });

    this.querySelector('#open-settings-btn').addEventListener('click', () => {
      document.getElementById('settings-dialog').showModal();
    });
  }
}
customElements.define('app-navbar', AppNavbar);