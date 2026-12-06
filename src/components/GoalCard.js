class GoalCard extends HTMLElement {
  set goal(data) {
    this._data = data;
    this.render();
  }

  render() {
    const { id, name, category, target, saved, frequency, reminderTime } = this._data;
    const remaining = Math.max(0, Number(target) - Number(saved));
    const pct = Math.min(100, Math.round((Number(saved) / Number(target)) * 100));
    const isCompleted = pct >= 100;

    this.innerHTML = `
      <article class="card ${isCompleted ? 'goal-completed-glow' : ''}">
        <div class="card-header-row">
          <span class="badge-pill">${category}</span>
          <small class="muted-text">⏰ ${frequency} (${reminderTime})</small>
        </div>
        <h3 style="margin: 0.75rem 0 0.25rem;">${name}</h3>
        <p class="muted-text">$ ${Number(saved).toLocaleString('es-CO')} / $ ${Number(target).toLocaleString('es-CO')} COP</p>

        <div style="background: var(--bg-input); border: 1px solid var(--border-color); height: 12px; border-radius: 99px; margin: 0.9rem 0; overflow: hidden;">
          <div style="width: ${pct}%; height: 100%; background: var(--accent-strong); transition: width 0.35s ease;"></div>
        </div>

        <div class="card-header-row" style="margin-bottom: ${!isCompleted ? '0.75rem' : '0'};">
          <strong>${pct}% completado</strong>
          <div style="display:flex; align-items:center; gap:0.4rem;">
            ${isCompleted ? `<span>🎉 ¡Lograda!</span>` : `<small class="muted-text">Faltan $ ${remaining.toLocaleString('es-CO')}</small>`}
            <button class="btn-outline btn-sm" data-delete="${id}" title="Eliminar">🗑️</button>
          </div>
        </div>

        ${!isCompleted ? `
          <div style="display: flex; flex-direction: column; gap: 0.5rem; padding-top: 0.65rem; border-top: 1px solid var(--border-color);">
            <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
              <button type="button" class="btn-outline btn-sm" data-preset="5000">+$5k</button>
              <button type="button" class="btn-outline btn-sm" data-preset="10000">+$10k</button>
              <button type="button" class="btn-outline btn-sm" data-preset="20000">+$20k</button>
              <button type="button" class="btn-outline btn-sm" data-preset="${remaining}">Completar</button>
            </div>
            <div style="display: flex; gap: 0.4rem;">
              <input
                type="number"
                min="500"
                step="500"
                placeholder="Monto en COP (ej: 15000)"
                data-amount-input
                style="flex: 1; min-width: 0; padding: 0.45rem 0.65rem; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-input); color: inherit; font-size: 0.9rem;"
              />
              <button type="button" class="btn-primary btn-sm" data-deposit="${id}">+ Abonar</button>
            </div>
          </div>
        ` : ''}
      </article>
    `;

    const amountInput = this.querySelector('[data-amount-input]');
    const depositBtn = this.querySelector('[data-deposit]');

    this.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!amountInput) return;
        amountInput.value = btn.dataset.preset;
        amountInput.focus();
      });
    });

    const submitDeposit = () => {
      const amount = Number(amountInput?.value);
      this.dispatchEvent(new CustomEvent('deposit-goal', {
        bubbles: true,
        detail: { id, amount }
      }));
    };

    if (depositBtn && amountInput) {
      depositBtn.addEventListener('click', submitDeposit);
      amountInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitDeposit();
        }
      });
    }

    this.querySelector('[data-delete]').addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('delete-goal', {
        bubbles: true,
        detail: { id }
      }));
    });
  }
}
customElements.define('goal-card', GoalCard);