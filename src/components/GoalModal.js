class GoalModal extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <dialog id="goal-dialog" class="glass-modal">
        <div class="modal-box">
          <div class="modal-header">
            <h3>Nueva Meta de Ahorro</h3>
            <button type="button" id="close-goal-modal" class="btn-icon">✕</button>
          </div>
          <form id="new-goal-form">
            <div class="form-group">
              <label>Nombre de la meta</label>
              <input type="text" name="name" placeholder="Ej. Viaje a Cartagena / PC Gamer" required />
            </div>
            <div class="form-group">
              <label>¿Qué es o para qué ahorrarás?</label>
              <input type="text" name="category" placeholder="Ej. Tecnología, Viajes, Emergencia" required />
            </div>
            <div class="form-group">
              <label>Monto total objetivo ($ COP)</label>
              <input type="number" name="target" min="1000" step="1000" placeholder="500000" required />
            </div>
            <div class="form-group">
              <label>Frecuencia y cuota sugerida</label>
              <select name="frequency">
                <option value="Diaria">Cuota Diaria</option>
                <option value="Semanal">Cuota Semanal</option>
                <option value="Mensual" selected>Cuota Mensual</option>
              </select>
            </div>
            <div class="form-group">
              <label>Hora de recordatorio</label>
              <input type="time" name="reminderTime" value="09:00" required />
            </div>
            <button type="submit" class="btn-primary w-100">Crear Meta</button>
          </form>
        </div>
      </dialog>
    `;

    const dialog = this.querySelector('#goal-dialog');
    this.querySelector('#close-goal-modal').addEventListener('click', () => dialog.close());

    this.querySelector('#new-goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const goal = {
        id: crypto.randomUUID(),
        name: fd.get('name').trim(),
        category: fd.get('category').trim(),
        target: Number(fd.get('target')),
        saved: 0,
        frequency: fd.get('frequency'),
        reminderTime: fd.get('reminderTime')
      };
      this.dispatchEvent(new CustomEvent('goal-created', { bubbles: true, detail: goal }));
      e.target.reset();
      dialog.close();
    });
  }

  open() {
    this.querySelector('#goal-dialog').showModal();
  }
}
customElements.define('goal-modal', GoalModal);