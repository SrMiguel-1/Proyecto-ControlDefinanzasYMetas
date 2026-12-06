class GoalCard extends HTMLElement {
  set goal(data) {
    this._data = data;
    this.render();
  }

  render() {
    const { id, name, category, target, saved, frequency, reminderTime } = this._data;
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

        <div class="card-header-row">
          <strong>${pct}% completado</strong>
          <div style="display:flex; gap:0.4rem;">
            ${!isCompleted ? `<button class="btn-primary btn-sm" data-deposit="${id}">+ Abonar $40k</button>` : `<span>🎉 ¡Lograda!</span>`}
            <button class="btn-outline btn-sm" data-delete="${id}" title="Eliminar">🗑️</button>
          </div>
        </div>
      </article>
    `;

    const depositBtn = this.querySelector('[data-deposit]');
    if (depositBtn) {
      depositBtn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('deposit-goal', {
          bubbles: true,
          detail: { id, amount: 40000 }
        }));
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