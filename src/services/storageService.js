import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = (supabaseUrl && supabaseKey)
  ? createClient(supabaseUrl, supabaseKey)
  : null;

const KEYS = {
  THEME: 'mygoals_theme',
  BANK: 'mygoals_bank'
};

export const storageService = {
  isRemoteEnabled() {
    return Boolean(supabase);
  },

  // ==================== AUTENTICACIÓN REAL ====================
  async getCurrentUser() {
    if (!supabase) return null;
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  async registerOrLogin({ nickname, email, password }) {
    if (!supabase) throw new Error('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env');

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (!signInError && signInData.user) {
      return signInData.user;
    }

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { nickname }
      }
    });

    if (signUpError) throw signUpError;
    return signUpData.user;
  },

  async logout() {
    if (supabase) await supabase.auth.signOut();
  },

  // ==================== METAS PRIVADAS POR USUARIO ====================
  async getGoals() {
    const user = await this.getCurrentUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async createGoal(goalData) {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('Debes iniciar sesión para guardar metas');

    const payload = {
      user_id: user.id,
      name: goalData.name,
      category: goalData.category,
      target: goalData.target,
      saved: 0,
      frequency: goalData.frequency,
      reminderTime: goalData.reminderTime
    };

    const { data, error } = await supabase
      .from('goals')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateGoal(id, partialFields) {
    const { data, error } = await supabase
      .from('goals')
      .update({ saved: partialFields.saved })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteGoal(id) {
    const { error } = await supabase
      .from('goals')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },

  // ==================== TEMA Y SIMULADOR BANCARIO LOCAL ====================
  getTheme: () => JSON.parse(localStorage.getItem(KEYS.THEME) || '{"mode":"light","accent":"green"}'),
  saveTheme: (theme) => localStorage.setItem(KEYS.THEME, JSON.stringify(theme)),

  getBankData: () => JSON.parse(localStorage.getItem(KEYS.BANK) || '{"balance": 450000, "movements": [{"title":"Rendimientos Cajita Nu","amount":12400,"date":"Hoy"}]}'),
  saveBankData: (data) => localStorage.setItem(KEYS.BANK, JSON.stringify(data))
};