import { storageService } from './storageService.js';

const SAMPLE_EVENTS = [
  { title: 'Transferencia recibida (Nómina)', amount: 250000, type: 'in' },
  { title: 'Pago cafetería / snacks', amount: -18500, type: 'out' },
  { title: 'Rendimientos Cajita Ahorro Nu', amount: 12400, type: 'in' },
  { title: 'Suscripción streaming', amount: -24900, type: 'out' }
];

export const bankService = {
  syncNewMovement() {
    const bank = storageService.getBankData();
    const randomEvent = SAMPLE_EVENTS[Math.floor(Math.random() * SAMPLE_EVENTS.length)];
    bank.balance = Math.max(0, bank.balance + randomEvent.amount);
    bank.movements.unshift({
      ...randomEvent,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    bank.movements = bank.movements.slice(0, 5);
    storageService.saveBankData(bank);
    return { bank, latest: randomEvent };
  }
};