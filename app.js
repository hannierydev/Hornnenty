/* ============================================================
   CONSISTENCY BEATS MOTIVATION — Application Logic
   app.js
   ============================================================ */

/* ============================================================
   CONSTANTS — localStorage keys
   Hábitos e logs são isolados por usuário: cbm_habits_{userId}
   ============================================================ */
const KEY_USERS   = 'cbm_users';
const KEY_SESSION = 'cbm_session';
// Chaves com escopo por usuário (função abaixo)
function KEY_HABITS(uid) { return 'cbm_habits_' + uid; }
function KEY_LOGS(uid)   { return 'cbm_logs_'   + uid; }

/* ============================================================
   GLOBAL STATE
   ============================================================ */
let state = {
  screen:          'auth',     // 'auth' | 'dashboard'
  authMode:        'signin',   // 'signin' | 'signup'
  currentUser:     null,
  habits:          [],
  logs:            [],
  selectedDate:    todayStr(),
  editingHabit:    null,
  modal:           null,       // 'add' | 'edit' | 'delete'
  deletingHabitId: null,
};

/* ============================================================
   UTILITY — Date
   ============================================================ */

/** Returns today's date as "YYYY-MM-DD" string */
function todayStr() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Diferença em dias entre duas strings "YYYY-MM-DD".
 * Positivo se b > a.
 */
function diffDays(a, b) {
  return Math.round(
    (new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / (1000 * 60 * 60 * 24)
  );
}

/**
 * Retorna uma data "YYYY-MM-DD" deslocada por `n` dias a partir de `dateStr`.
 * Ex: offsetDate("2025-03-17", -1) → "2025-03-16"
 */
function offsetDate(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

/* ============================================================
   UTILITÁRIOS COMPARTILHADOS — usados no app.js e notion.js
   Definidos aqui para garantir disponibilidade antes do notion.js
   ============================================================ */

/** Formata "YYYY-MM-DD" ou ISO para "19 mar. 2026" */
function nFmtDate(s) {
  if (!s) return '';
  try {
    const d = new Date(s.length > 10 ? s : s + 'T12:00:00');
    const m = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
    return d.getDate() + ' ' + m[d.getMonth()] + '. ' + d.getFullYear();
  } catch { return s; }
}

/** Retorna chave CSS para status de tarefa */
function nStatusKey(s) {
  if (!s) return 'pendente';
  if (s.includes('Urgente'))   return 'urgente';
  if (s.includes('Andamento')) return 'andamento';
  if (s.includes('Concluída')) return 'concluida';
  return 'pendente';
}

/** Retorna chave CSS para status de meta */
function nMetaStatusKey(s) {
  if (!s) return 'pendente';
  if (s.includes('Andamento')) return 'andamento';
  if (s.includes('Concluída') || s.includes('✅')) return 'concluida';
  if (s.includes('Pausada'))   return 'pausada';
  if (s.includes('Cancelada')) return 'cancelada';
  return 'pendente';
}

/** Retorna chave CSS para prioridade */
function nPrioKey(p) {
  if (!p) return 'baixa';
  if (p.includes('Alta'))  return 'alta';
  if (p.includes('Média')) return 'media';
  return 'baixa';
}

/* ============================================================
   STORAGE — localStorage read/write helpers
   ============================================================ */

function getUsers()    { return JSON.parse(localStorage.getItem(KEY_USERS) || '[]'); }
function saveUsers(u)  { localStorage.setItem(KEY_USERS, JSON.stringify(u)); }
function getSession()  { return localStorage.getItem(KEY_SESSION); }
function setSession(id){ localStorage.setItem(KEY_SESSION, id); }
function clearSession(){ localStorage.removeItem(KEY_SESSION); }

/* ============================================================
   STORAGE — Hábitos e logs isolados 100% por userId.
   
   Regra de ouro: cada conta só acessa SEUS dados.
   A chave legada global (cbm_habits / cbm_logs) só é migrada
   para a conta original que a criou — nunca para contas novas.
   ============================================================ */

/** E-mail da conta original que possuía hábitos na chave global legada */
const HABITS_SEED_OWNER_EMAIL = 'hannierydev@gmail.com';

function getHabits() {
  const uid = state.currentUser?.id;
  if (!uid) return [];
  const key = KEY_HABITS(uid);
  const raw = localStorage.getItem(key);

  // Já tem dados próprios → retorna diretamente
  if (raw !== null) {
    try { return JSON.parse(raw); } catch { return []; }
  }

  // Conta nova sem dados ainda → verifica se é o dono da chave legada
  const me = getUsers().find(u => u.id === uid);
  const isOwner = me && me.email === HABITS_SEED_OWNER_EMAIL;

  if (isOwner) {
    // Migra a chave legada global para a chave isolada deste usuário
    const legacy = localStorage.getItem('cbm_habits');
    if (legacy) {
      try {
        const all  = JSON.parse(legacy);
        const mine = all.filter(h => !h.userId || h.userId === uid);
        localStorage.setItem(key, JSON.stringify(mine));
        return mine;
      } catch {}
    }
  }

  // Conta nova → começa do zero, sem herdar dados de ninguém
  localStorage.setItem(key, JSON.stringify([]));
  return [];
}

function saveHabits(h) {
  const uid = state.currentUser?.id;
  if (!uid) return;
  localStorage.setItem(KEY_HABITS(uid), JSON.stringify(h));
}

function getLogs() {
  const uid = state.currentUser?.id;
  if (!uid) return [];
  const key = KEY_LOGS(uid);
  const raw = localStorage.getItem(key);

  if (raw !== null) {
    try { return JSON.parse(raw); } catch { return []; }
  }

  // Só migra a chave legada para o dono original
  const me = getUsers().find(u => u.id === uid);
  const isOwner = me && me.email === HABITS_SEED_OWNER_EMAIL;

  if (isOwner) {
    const legacy = localStorage.getItem('cbm_logs');
    if (legacy) {
      try {
        const all = JSON.parse(legacy);
        localStorage.setItem(key, JSON.stringify(all));
        return all;
      } catch {}
    }
  }

  localStorage.setItem(key, JSON.stringify([]));
  return [];
}

function saveLogs(l) {
  const uid = state.currentUser?.id;
  if (!uid) return;
  localStorage.setItem(KEY_LOGS(uid), JSON.stringify(l));
}

/* ============================================================
   AUTH — Sign Up / Sign In / Current User
   ============================================================ */

/* ============================================================
   VALIDADORES
   ============================================================ */

/** Verifica se o e-mail tem formato válido */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/** Verifica se a senha atende os requisitos mínimos */
function validatePassword(pass) {
  if (pass.length < 6)  return 'A senha deve ter pelo menos 6 caracteres.';
  if (pass.length > 72) return 'A senha deve ter no máximo 72 caracteres.';
  return null; // válida
}

/**
 * Hash simples com salt — suficiente para localStorage.
 * Em produção substituir por bcrypt no backend.
 */
function hashPassword(password) {
  return btoa(unescape(encodeURIComponent(password + '_cbm_v2_salt')));
}

/* ============================================================
   AUTH — Cadastro / Login / Usuário Atual
   ============================================================ */

/**
 * Cria uma nova conta de usuário.
 * Retorna { ok, user } ou { ok: false, msg, field }
 * field = 'name' | 'email' | 'password' para destacar o campo com erro.
 */
function signUp(name, email, password) {
  // Validações
  const nameTrim  = (name  || '').trim();
  const emailTrim = (email || '').trim().toLowerCase();
  const passTrim  = (password || '');

  if (!nameTrim)
    return { ok: false, msg: 'Por favor, informe seu nome.', field: 'name' };

  if (nameTrim.length < 2)
    return { ok: false, msg: 'O nome deve ter pelo menos 2 caracteres.', field: 'name' };

  if (!emailTrim)
    return { ok: false, msg: 'Por favor, informe seu e-mail.', field: 'email' };

  if (!isValidEmail(emailTrim))
    return { ok: false, msg: 'E-mail inválido. Use o formato: nome@dominio.com', field: 'email' };

  const passErr = validatePassword(passTrim);
  if (passErr)
    return { ok: false, msg: passErr, field: 'password' };

  const users = getUsers();

  // E-mail já cadastrado (case-insensitive)
  if (users.find(u => u.email === emailTrim))
    return { ok: false, msg: 'Este e-mail já possui uma conta. Faça login.', field: 'email' };

  // Cria o usuário
  const hash = hashPassword(passTrim);
  const user = {
    id:        'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
    name:      nameTrim,
    email:     emailTrim,
    hash,
    createdAt: Date.now(),
  };
  users.push(user);
  saveUsers(users);
  setSession(user.id);
  return { ok: true, user };
}

/**
 * Autentica um usuário existente.
 * Mensagens de erro diferenciadas para e-mail não encontrado vs. senha errada.
 * Retorna { ok, user } ou { ok: false, msg, field }
 */
function signIn(email, password) {
  const emailTrim = (email    || '').trim().toLowerCase();
  const passTrim  = (password || '');

  // Validação de formato antes de buscar
  if (!emailTrim)
    return { ok: false, msg: 'Informe seu e-mail.', field: 'email' };

  if (!isValidEmail(emailTrim))
    return { ok: false, msg: 'E-mail inválido. Use o formato: nome@dominio.com', field: 'email' };

  if (!passTrim)
    return { ok: false, msg: 'Informe sua senha.', field: 'password' };

  const users = getUsers();

  // Verifica se o e-mail existe
  const userByEmail = users.find(u => u.email === emailTrim);
  if (!userByEmail)
    return { ok: false, msg: 'Nenhuma conta encontrada com este e-mail.', field: 'email' };

  // Verifica a senha (tenta o hash novo e o legado para retrocompatibilidade)
  const hashNovo   = hashPassword(passTrim);
  const hashLegado = btoa(passTrim + '_cbm_salt');
  if (userByEmail.hash !== hashNovo && userByEmail.hash !== hashLegado)
    return { ok: false, msg: 'Senha incorreta. Tente novamente.', field: 'password' };

  // Se estava usando hash legado, atualiza para o novo
  if (userByEmail.hash === hashLegado) {
    userByEmail.hash = hashNovo;
    saveUsers(users);
  }

  setSession(userByEmail.id);
  return { ok: true, user: userByEmail };
}

/**
 * Retorna o usuário atualmente logado, ou null.
 */
function getCurrentUser() {
  const sid = getSession();
  if (!sid) return null;
  return getUsers().find(u => u.id === sid) || null;
}

/* ============================================================
   HABITS — CRUD operations
   ============================================================ */

/**
 * Retorna todos os hábitos do usuário atual.
 * Como getHabits() já é isolada por userId, basta retornar tudo.
 * O parâmetro userId mantém retrocompatibilidade com chamadas existentes.
 */
function getUserHabits(userId) {
  return getHabits(); // já filtrado pela chave do usuário
}

/** Creates a new habit */
function addHabit(userId, name, icon, startDate) {
  const habits = getHabits();
  // startDate vem como "YYYY-MM-DD"; se não informado, usa hoje
  const start  = startDate || todayStr();
  const h = {
    id:        'h_' + Date.now(),
    userId,
    name,
    icon,
    startDate: start,
    createdAt: new Date(start + 'T12:00:00').getTime(),
  };
  habits.push(h);
  saveHabits(habits);
  return h;
}

/** Updates name, icon and startDate of an existing habit */
function updateHabit(id, name, icon, startDate) {
  const habits = getHabits();
  const idx    = habits.findIndex(h => h.id === id);
  if (idx < 0) return;
  const start = startDate || habits[idx].startDate || todayStr();
  habits[idx]  = {
    ...habits[idx],
    name,
    icon,
    startDate: start,
    createdAt: new Date(start + 'T12:00:00').getTime(),
  };
  saveHabits(habits);
}

/**
 * Formata uma data "YYYY-MM-DD" para exibição legível.
 * Ex: "2025-03-17" → "17 de mar. de 2025, terça-feira"
 */
function formatStartDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T12:00:00');
  const days   = ['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
  const months = ['jan.','fev.','mar.','abr.','mai.','jun.','jul.','ago.','set.','out.','nov.','dez.'];
  return `${d.getDate()} de ${months[d.getMonth()]} de ${d.getFullYear()}, ${days[d.getDay()]}`;
}

/** Retorna há quantos dias um hábito foi iniciado */
function daysSinceStart(dateStr) {
  if (!dateStr) return 0;
  const start = new Date(dateStr + 'T12:00:00');
  const today = new Date(todayStr() + 'T12:00:00');
  return Math.max(0, Math.round((today - start) / (1000 * 60 * 60 * 24)));
}

/** Deletes a habit and all its completion logs */
function deleteHabit(id) {
  saveHabits(getHabits().filter(h => h.id !== id));
  saveLogs(getLogs().filter(l => l.habitId !== id));
}

/* ============================================================
   LOGS — Completion records
   ============================================================ */

/**
 * Toggles a habit's completion status for a given date.
 * If a log entry already exists → removes it (unmark).
 * If no entry exists → creates one (mark as done).
 */
function toggleLog(habitId, dateStr) {
  const logs = getLogs();
  const idx  = logs.findIndex(l => l.habitId === habitId && l.date === dateStr);
  if (idx >= 0) {
    logs.splice(idx, 1);
  } else {
    logs.push({ id: 'l_' + Date.now(), habitId, date: dateStr, done: true });
  }
  saveLogs(logs);
}

/** Returns true if a habit was completed on the given date */
function isLogged(habitId, dateStr) {
  return getLogs().some(l => l.habitId === habitId && l.date === dateStr && l.done);
}

/* ============================================================
   STREAK CALCULATION
   ============================================================ */

/**
 * Gera uma lista de todas as datas ("YYYY-MM-DD") desde startDate até hoje.
 * Usado para saber quantos dias o hábito "deveria" ter sido feito.
 */
function dateRangeFrom(startDate) {
  const dates = [];
  const start = new Date(startDate + 'T12:00:00');
  const end   = new Date(todayStr()  + 'T12:00:00');
  const cur   = new Date(start);
  while (cur <= end) {
    dates.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

/**
 * Calcula sequência atual e melhor sequência de UM hábito.
 * Só considera datas a partir de startDate.
 * A sequência é calculada sobre logs consecutivos reais (não sobre dias esperados).
 */
function getHabitStreak(habitId) {
  const habit = getHabits().find(h => h.id === habitId);
  const startDate = habit?.startDate;

  const logs = getLogs()
    .filter(l => {
      if (l.habitId !== habitId || !l.done) return false;
      // Ignora logs anteriores à data de início do hábito
      if (startDate && l.date < startDate) return false;
      return true;
    })
    .map(l => l.date)
    .sort();

  if (!logs.length) return { current: 0, best: 0, totalDone: 0, totalDays: 0, consistency: 0 };

  // Melhor sequência
  let best = 1, streak = 1;
  for (let i = 1; i < logs.length; i++) {
    const diff = diffDays(logs[i - 1], logs[i]);
    if (diff === 1) streak++;
    else streak = 1;
    if (streak > best) best = streak;
  }

  // Sequência atual (precisa incluir hoje ou ontem)
  let current = 0;
  const today    = todayStr();
  const yesterday = offsetDate(today, -1);
  const lastLog  = logs[logs.length - 1];

  if (lastLog === today || lastLog === yesterday) {
    streak = 1;
    for (let i = logs.length - 2; i >= 0; i--) {
      if (diffDays(logs[i], logs[i + 1]) === 1) streak++;
      else break;
    }
    current = streak;
  }

  // Consistência individual: dias feitos / dias desde início
  const totalDays = startDate ? dateRangeFrom(startDate).length : logs.length;
  const totalDone = logs.length;
  const consistency = Math.min(100, Math.round((totalDone / totalDays) * 100));

  return { current, best, totalDone, totalDays, consistency };
}

/**
 * Calcula estatísticas gerais considerando TODOS os hábitos.
 * Sequência geral = dias em que PELO MENOS UM hábito foi concluído, consecutivos.
 * Consistência geral = média das consistências individuais de cada hábito.
 */
function getOverallStreak(habits) {
  if (!habits.length) return { current: 0, best: 0, consistency: 0, activeDays: 0 };

  const logs = getLogs();

  // Datas únicas com pelo menos 1 hábito concluído (respeitando startDate de cada um)
  const validDates = new Set();
  habits.forEach(habit => {
    logs
      .filter(l => l.habitId === habit.id && l.done && (!habit.startDate || l.date >= habit.startDate))
      .forEach(l => validDates.add(l.date));
  });

  const allDates = [...validDates].sort();

  if (!allDates.length) return { current: 0, best: 0, consistency: 0, activeDays: 0 };

  // Melhor sequência geral
  let best = 1, streak = 1;
  for (let i = 1; i < allDates.length; i++) {
    if (diffDays(allDates[i - 1], allDates[i]) === 1) streak++;
    else streak = 1;
    if (streak > best) best = streak;
  }

  // Sequência atual geral
  let current = 0;
  const today     = todayStr();
  const yesterday = offsetDate(today, -1);
  const lastDate  = allDates[allDates.length - 1];

  if (lastDate === today || lastDate === yesterday) {
    streak = 1;
    for (let i = allDates.length - 2; i >= 0; i--) {
      if (diffDays(allDates[i], allDates[i + 1]) === 1) streak++;
      else break;
    }
    current = streak;
  }

  // Consistência geral = média das consistências individuais
  const consistencies = habits.map(habit => {
    const startDate = habit.startDate || todayStr();
    const allDaysForHabit = dateRangeFrom(startDate).length;
    const doneDays = logs.filter(l =>
      l.habitId === habit.id && l.done && l.date >= startDate
    ).length;
    return Math.min(100, Math.round((doneDays / allDaysForHabit) * 100));
  });

  const consistency = Math.round(consistencies.reduce((a, b) => a + b, 0) / consistencies.length);
  const activeDays  = allDates.length;

  return { current, best, consistency, activeDays };
}

/* ============================================================
   HEATMAP DATA
   ============================================================ */

/**
 * Builds a { "YYYY-MM-DD": count } map of completions per day.
 * Só conta logs que sejam >= startDate do respectivo hábito.
 */
function buildHeatmapData(habits) {
  const logs = getLogs().filter(l => {
    const habit = habits.find(h => h.id === l.habitId);
    if (!habit || !l.done) return false;
    if (habit.startDate && l.date < habit.startDate) return false;
    return true;
  });
  const countByDate = {};
  logs.forEach(l => {
    countByDate[l.date] = (countByDate[l.date] || 0) + 1;
  });
  return countByDate;
}

/* ============================================================
   DOM UTILITIES
   ============================================================ */

/**
 * Minimal virtual-DOM helper — creates and configures a DOM element.
 * @param {string}   tag      - HTML tag name
 * @param {object}   attrs    - className, event handlers (onClick etc.), and HTML attributes
 * @param {Array}    children - child nodes (strings, numbers, or Elements)
 */
function h(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);

  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'className')       el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else                         el.setAttribute(k, v);
  });

  children.forEach(c => {
    if (c == null || c === false) return;
    if (typeof c === 'string' || typeof c === 'number')
      el.appendChild(document.createTextNode(c));
    else if (c instanceof Node)
      el.appendChild(c);
  });

  return el;
}

/**
 * Displays a temporary toast notification.
 * @param {string} msg  - Message to display
 * @param {string} type - 'success' | 'error' | 'info'
 */
function toast(msg, type = 'success') {
  const icons  = { success: '✓', error: '✗', info: '◆' };
  const el     = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type] || '•'}</span><span>${msg}</span>`;

  const container = document.getElementById('toastContainer');
  container.appendChild(el);

  // Auto-remove after 2.8 seconds
  setTimeout(() => {
    el.style.animation = 'slideInRight 0.3s ease reverse';
    setTimeout(() => el.remove(), 300);
  }, 2800);
}

/* ============================================================
   RENDER — Auth Screen
   ============================================================ */

function renderAuth() {
  const isSignIn = state.authMode === 'signin';

  /* Referências aos elementos de erro por campo */
  let errName, errEmail, errPass, errGlobal;

  /* Limpa todos os erros e destaques */
  function clearErrors() {
    [errName, errEmail, errPass, errGlobal].forEach(el => {
      if (el) { el.textContent = ''; el.style.display = 'none'; }
    });
    ['authName','authEmail','authPass'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('input-error', 'input-ok');
    });
  }

  /* Mostra erro em um campo específico */
  function showFieldError(field, msg) {
    const errMap = { name: errName, email: errEmail, password: errPass };
    const idMap  = { name: 'authName', email: 'authEmail', password: 'authPass' };
    const errEl  = errMap[field];
    if (errEl) { errEl.textContent = msg; errEl.style.display = 'flex'; }
    const inputEl = document.getElementById(idMap[field]);
    if (inputEl) { inputEl.classList.add('input-error'); inputEl.focus(); }
  }

  /* Marca campo como ok visualmente */
  function markOk(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.remove('input-error'); el.classList.add('input-ok'); }
  }

  /* Valida e-mail ao sair do campo */
  function onEmailBlur() {
    const val = document.getElementById('authEmail')?.value?.trim() || '';
    if (!val) return;
    if (!isValidEmail(val)) {
      if (errEmail) { errEmail.textContent = 'E-mail inválido. Ex: nome@dominio.com'; errEmail.style.display = 'flex'; }
      document.getElementById('authEmail')?.classList.add('input-error');
    } else {
      if (errEmail) { errEmail.textContent = ''; errEmail.style.display = 'none'; }
      markOk('authEmail');
      // Verifica se e-mail já existe (apenas no cadastro)
      if (!isSignIn) {
        const users = getUsers();
        if (users.find(u => u.email === val.toLowerCase())) {
          if (errEmail) { errEmail.textContent = 'Este e-mail já tem uma conta. Faça login.'; errEmail.style.display = 'flex'; }
          document.getElementById('authEmail')?.classList.add('input-error');
          document.getElementById('authEmail')?.classList.remove('input-ok');
        }
      }
    }
  }

  /* Valida senha ao sair do campo */
  function onPassBlur() {
    const val = document.getElementById('authPass')?.value || '';
    if (!val || isSignIn) return;
    const err = validatePassword(val);
    if (err) {
      if (errPass) { errPass.textContent = err; errPass.style.display = 'flex'; }
      document.getElementById('authPass')?.classList.add('input-error');
    } else {
      if (errPass) { errPass.textContent = ''; errPass.style.display = 'none'; }
      markOk('authPass');
    }
  }

  /* Monta os campos do formulário */
  const nameGroup = !isSignIn ? h('div', { className: 'form-group' }, [
    h('label', {}, ['Nome']),
    h('input', { type: 'text', id: 'authName', placeholder: 'Seu nome completo', autocomplete: 'name',
      onInput: () => { clearErrors(); } }, []),
    errName = h('div', { className: 'field-error', style: 'display:none' }, []),
  ]) : null;

  const emailGroup = h('div', { className: 'form-group' }, [
    h('label', {}, ['E-mail']),
    h('input', { type: 'email', id: 'authEmail', placeholder: 'voce@exemplo.com',
      autocomplete: 'email',
      onInput: () => { clearErrors(); },
      onBlur:  onEmailBlur }, []),
    errEmail = h('div', { className: 'field-error', style: 'display:none' }, []),
  ]);

  const passGroup = h('div', { className: 'form-group' }, [
    h('label', {}, [
      'Senha',
      !isSignIn ? h('span', { className: 'pass-hint' }, [' (mínimo 6 caracteres)']) : null,
    ]),
    h('div', { className: 'pass-wrap' }, [
      h('input', { type: 'password', id: 'authPass', placeholder: '••••••••',
        autocomplete: isSignIn ? 'current-password' : 'new-password',
        onInput: () => { clearErrors(); },
        onBlur:  onPassBlur }, []),
      h('button', { className: 'pass-toggle', type: 'button', onClick: () => {
        const inp = document.getElementById('authPass');
        if (!inp) return;
        inp.type = inp.type === 'password' ? 'text' : 'password';
      }}, ['👁']),
    ]),
    errPass = h('div', { className: 'field-error', style: 'display:none' }, []),
  ]);

  const submitBtn = h('button', { className: 'btn btn-primary auth-full-btn', onClick: () => {
    clearErrors();
    const email = document.getElementById('authEmail')?.value || '';
    const pass  = document.getElementById('authPass')?.value  || '';
    const name  = document.getElementById('authName')?.value  || '';

    const result = isSignIn ? signIn(email, pass) : signUp(name, email, pass);

    if (!result.ok) {
      if (result.field) {
        showFieldError(result.field, result.msg);
      } else {
        errGlobal.textContent   = result.msg;
        errGlobal.style.display = 'flex';
      }
      return;
    }

    // Sucesso — carrega dados isolados do usuário
    state.currentUser  = result.user;
    state.screen       = 'dashboard';
    state.selectedDate = todayStr();
    state.habits       = getUserHabits(result.user.id);
    // Define o userId para o módulo Notion (dados separados por conta)
    if (typeof notionSetUser === 'function') notionSetUser(result.user.id);

    toast(
      isSignIn
        ? 'Bem-vindo de volta, ' + result.user.name + '!'
        : 'Conta criada! Bem-vindo, ' + result.user.name + '! 🎉',
      'success'
    );
    render();
  }}, [ isSignIn ? 'Entrar →' : 'Criar Conta →' ]);

  const form = h('div', { className: 'auth-card slide-up' }, [
    h('h2', {}, [ isSignIn ? 'Bem-vindo de volta' : 'Criar conta' ]),
    h('p',  {}, [ isSignIn
      ? 'Entre na sua conta para continuar.'
      : 'Cadastre-se e comece a construir consistência.' ]),

    // Erro global (para erros que não são de campo específico)
    errGlobal = h('div', { className: 'error-msg', style: 'display:none' }, []),

    nameGroup,
    emailGroup,
    passGroup,
    submitBtn,

    h('div', { className: 'auth-switch' }, [
      isSignIn ? 'Não tem conta? ' : 'Já tem uma conta? ',
      h('a', { onClick: () => {
        state.authMode = isSignIn ? 'signup' : 'signin';
        renderAuthScreen();
      }}, [ isSignIn ? 'Cadastre-se' : 'Entrar' ])
    ]),
  ]);

  const screen = h('div', { className: 'auth-screen' }, [form]);
  document.getElementById('root').innerHTML = '';
  document.getElementById('root').appendChild(screen);

  // Auto-focus no primeiro campo vazio
  setTimeout(() => {
    if (!isSignIn) document.getElementById('authName')?.focus();
    else           document.getElementById('authEmail')?.focus();
  }, 80);
}

function renderAuthScreen() {
  renderAuth();
  renderHeader();
  // Esconde o painel Notion na tela de auth
  const wrapper = document.getElementById('notionPanelWrapper');
  if (wrapper) wrapper.style.display = 'none';
}

/* ============================================================
   RENDER — Dashboard
   ============================================================ */

function renderDashboard() {
  const user = state.currentUser;

  // Segurança: se por algum motivo não tiver usuário, volta para auth
  if (!user) {
    state.screen = 'auth';
    renderAuth();
    return;
  }

  const habits       = getUserHabits(user.id);
  state.habits       = habits;

  const streak       = getOverallStreak(habits);
  const heatmapData  = buildHeatmapData(habits);
  const date         = state.selectedDate;

  // Hábitos com status de conclusão para a data selecionada
  const todayHabits  = habits.map(h => ({ ...h, done: isLogged(h.id, date) }));

  // Para o progresso, só conta hábitos que já tinham começado nesta data
  const activeHabits    = todayHabits.filter(h => !h.startDate || h.startDate <= date);
  const completedActive = activeHabits.filter(h => h.done).length;
  const progressPct     = activeHabits.length ? Math.round((completedActive / activeHabits.length) * 100) : 0;

  const root = document.getElementById('root');
  root.innerHTML = '';

  const dashboard = h('div', { className: 'dashboard fade-in' }, [

    // ---- Barra de boas-vindas ----
    h('div', { className: 'welcome-bar' }, [
      h('div', { className: 'welcome-text' }, [
        h('h1', {}, [
          'Boa ' + getGreeting() + ', ',
          h('span', {}, [ user.name.split(' ')[0] ]),
          '.'
        ]),
        h('p', {}, [
          activeHabits.length
            ? `${completedActive} de ${activeHabits.length} hábito${activeHabits.length !== 1 ? 's' : ''} concluído${completedActive !== 1 ? 's' : ''} hoje`
            : habits.length
              ? 'Nenhum hábito ativo nesta data.'
              : 'Adicione seu primeiro hábito para começar.'
        ]),
      ]),
      h('button', { className: 'btn btn-primary', onClick: () => openModal('add') },
        ['+ Novo Hábito']
      ),
    ]),

    // ---- Navegador de Data ----
    renderDateNav(),

    // ---- Cards de Estatísticas ----
    h('div', { className: 'stats-row' }, [

      h('div', { className: 'stat-card streak-card' }, [
        h('span', { className: 'streak-fire' }, ['🔥']),
        h('div',  { className: 'stat-label' },  ['Sequência Atual']),
        h('div',  { className: 'stat-value orange' }, [streak.current + '']),
        h('div',  { className: 'stat-sub' },    [streak.current === 1 ? 'dia' : 'dias']),
      ]),

      h('div', { className: 'stat-card' }, [
        h('div', { className: 'stat-label' }, ['Consistência Média']),
        h('div', { className: 'stat-value green' }, [streak.consistency + '%']),
        h('div', { className: 'stat-sub' },   ['desde o início']),
      ]),

      h('div', { className: 'stat-card' }, [
        h('div', { className: 'stat-label' }, ['Melhor Sequência']),
        h('div', { className: 'stat-value' }, [streak.best + '']),
        h('div', { className: 'stat-sub' },   [streak.best === 1 ? 'dia de recorde' : 'dias de recorde']),
      ]),

    ]),

    // ---- Progresso de Hoje (só aparece se houver hábitos ativos na data) ----
    activeHabits.length ? h('div', { className: 'section-card' }, [
      h('div', { className: 'section-header' }, [
        h('div', { className: 'section-title' }, ['Progresso de Hoje']),
        h('span', { className: 'tag tag-' + (progressPct === 100 ? 'green' : 'orange') }, [progressPct + '% concluído']),
      ]),
      h('div', { className: 'progress-bar' }, [
        h('div', {
          className: 'progress-fill' + (progressPct === 100 ? ' green-fill' : ''),
          style: `width:${progressPct}%`
        }, [])
      ]),
    ]) : null,

    // ---- Lista de Hábitos ----
    h('div', { className: 'section-card' }, [
      h('div', { className: 'section-header' }, [
        h('div', { className: 'section-title' }, ['Hábitos']),
        h('span', { className: 'section-badge' }, [habits.length + ' no total']),
      ]),
      habits.length === 0
        ? h('div', { className: 'empty-state' }, [
            h('span', { className: 'empty-icon' }, ['🌱']),
            h('div',  { className: 'empty-title' }, ['Nenhum hábito ainda']),
            h('div',  { className: 'empty-sub' },   ['Clique em "Novo Hábito" para começar sua jornada']),
          ])
        : h('div', { className: 'habits-list' },
            todayHabits.map(habit => renderHabitItem(habit, date))
          )
    ]),

    // ---- Mapa de Atividade ----
    h('div', { className: 'section-card' }, [
      h('div', { className: 'section-header' }, [
        h('div', { className: 'section-title' }, ['Atividade']),
        h('span', { className: 'section-badge' }, ['últimas 52 semanas']),
      ]),
      renderHeatmap(heatmapData),
      h('div', { className: 'heatmap-legend' }, [
        'Menos',
        ...[0, 1, 2, 3, 4].map(l =>
          h('div', { className: `legend-cell heatmap-cell ${l > 0 ? 'l' + l : ''}`, style: '' }, [])
        ),
        'Mais'
      ]),
    ]),

    // ---- Frase do Dia ----
    typeof renderFraseDoDia === 'function' ? renderFraseDoDia() : null,

    // ---- Divisor ----
    h('div', { className: 'notion-divider' }, [h('span', {}, ['◈  Meu Diário & Planos'])]),

    // ---- Diário (filtrado pela data selecionada) ----
    typeof renderDiarioSection === 'function' ? renderDiarioSection(date) : null,

    // ---- Tarefas + Metas lado a lado ----
    h('div', { className: 'notion-two-col' }, [
      typeof renderTarefasSection === 'function' ? renderTarefasSection(date) : h('div',{},[]),
      typeof renderMetasSection   === 'function' ? renderMetasSection(date)   : h('div',{},[]),
    ]),

    // ---- Revisão Semanal ----
    typeof renderRevisaoSection === 'function' ? renderRevisaoSection() : null,

  ].filter(Boolean));

  root.appendChild(dashboard);
}




/* ============================================================
   RENDER — Individual Components
   ============================================================ */

/** Returns a greeting based on the current hour */
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'manhã';
  if (hour < 17) return 'tarde';
  return 'noite';
}

/** Renders a single habit row with check, icon, name, streak, start date and actions */
function renderHabitItem(habit, date) {
  const { current: streakDays, best, totalDone, totalDays, consistency } = getHabitStreak(habit.id);
  const dias = daysSinceStart(habit.startDate);
  const startLabel = habit.startDate ? formatStartDate(habit.startDate) : null;

  // Hábito ainda não "começou" nesta data de exibição
  const notStartedYet = habit.startDate && date < habit.startDate;

  return h('div', {
    className: 'habit-item' + (habit.done ? ' done' : '') + (notStartedYet ? ' not-started' : ''),
    'data-id': habit.id
  }, [
    // Botão de marcação circular (desabilitado se ainda não começou)
    h('div', {
      className: 'habit-check' + (notStartedYet ? ' disabled' : ''),
      onClick: () => {
        if (notStartedYet) { toast('Este hábito ainda não havia começado nesta data.', 'error'); return; }
        toggleLog(habit.id, date);
        if (!habit.done) toast(`"${habit.name}" marcado como feito! 🎯`, 'success');
        renderDashboard();
      }
    }, [ habit.done ? '✓' : '' ]),

    // Ícone emoji
    h('div', { className: 'habit-icon' }, [ habit.icon || '⭐' ]),

    // Nome, sequência, consistência e data de início
    h('div', { className: 'habit-info' }, [
      h('div', { className: 'habit-name' }, [ habit.name ]),

      notStartedYet
        ? h('div', { className: 'habit-streak' }, ['⏳ Começa em ' + formatStartDate(habit.startDate)])
        : h('div', { className: 'habit-streak' }, [
            streakDays > 0 ? '🔥 ' : '',
            streakDays > 0
              ? h('span', {}, [ streakDays + (streakDays === 1 ? ' dia de sequência' : ' dias de sequência') ])
              : 'Sem sequência ainda',
            // Separador + melhor sequência (só mostra se tiver histórico)
            best > 0 ? h('span', { className: 'habit-streak-best' }, [
              '  ·  melhor: ' + best + ' dia' + (best !== 1 ? 's' : '')
            ]) : null,
          ]),

      // Linha de consistência individual
      !notStartedYet && totalDays > 0 ? h('div', { className: 'habit-consistency-row' }, [
        h('div', { className: 'habit-consistency-bar-wrap' }, [
          h('div', {
            className: 'habit-consistency-bar',
            style: `width:${consistency}%`
          }, []),
        ]),
        h('span', { className: 'habit-consistency-label' }, [
          totalDone + '/' + totalDays + ' dias  ·  ' + consistency + '%'
        ]),
      ]) : null,

      // Data de início
      startLabel ? h('div', { className: 'habit-start-date' }, [
        '📅 Início: ' + startLabel + (dias > 0 ? ` · há ${dias} dia${dias !== 1 ? 's' : ''}` : ' · hoje'),
      ]) : null,
    ]),

    // Ações: Editar / Excluir
    h('div', { className: 'habit-actions' }, [
      h('div', { className: 'btn-icon', title: 'Editar',  onClick: () => openModal('edit',   habit) }, ['✎']),
      h('div', { className: 'btn-icon', title: 'Excluir', onClick: () => openModal('delete', habit) }, ['×']),
    ]),
  ]);
}

/** Renders the date navigation bar */
function renderDateNav() {
  const date    = new Date(state.selectedDate + 'T12:00:00');
  const today   = todayStr();
  const isToday = state.selectedDate === today;

  // Data mais antiga permitida = startDate do hábito mais antigo do usuário
  const habits     = getUserHabits(state.currentUser.id);
  const minDate    = habits.length
    ? habits.reduce((min, h) => (h.startDate && h.startDate < min ? h.startDate : min), today)
    : null;
  const isMinDate  = minDate && state.selectedDate <= minDate;

  const months = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  const days   = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];

  return h('div', { className: 'date-nav' }, [

    // Dia anterior (bloqueado se já estiver na data mais antiga)
    h('button', {
      className: 'btn-icon',
      style:     isMinDate ? 'opacity:0.3;cursor:not-allowed' : '',
      onClick: () => {
        if (isMinDate) return;
        state.selectedDate = offsetDate(state.selectedDate, -1);
        renderDashboard();
      }
    }, ['‹']),

    // Data atual + botão "Hoje" se não estiver em hoje
    h('div', { className: 'date-display' }, [
      h('div', { className: 'date-day' }, [
        days[date.getDay()] + ', ' + months[date.getMonth()] + ' ' + date.getDate()
      ]),
      isToday
        ? h('div', { className: 'date-is-today' }, ['HOJE'])
        : h('div', { className: 'date-month-row' }, [
            h('span', { className: 'date-month' }, [date.getFullYear() + '']),
            h('span', {
              className: 'date-goto-today',
              onClick: () => { state.selectedDate = today; renderDashboard(); }
            }, ['ir para hoje →']),
          ]),
    ]),

    // Próximo dia (bloqueado se já estiver em hoje)
    h('button', {
      className: 'btn-icon',
      style:     isToday ? 'opacity:0.3;cursor:not-allowed' : '',
      onClick: () => {
        if (isToday) return;
        state.selectedDate = offsetDate(state.selectedDate, +1);
        renderDashboard();
      }
    }, ['›']),

  ]);
}

/**
 * Renders a GitHub-style activity heatmap.
 * Builds 52 week-columns, each with 7 day-cells.
 * Cell color intensity is determined by the number of habits completed that day.
 */
function renderHeatmap(data) {
  const today  = new Date();
  const cols   = [];
  const maxVal = Math.max(1, ...Object.values(data));

  // Start 52 weeks ago, aligned to Sunday
  const start = new Date(today);
  start.setDate(start.getDate() - 52 * 7);
  start.setDate(start.getDate() - start.getDay());

  let cur = new Date(start);

  while (cur <= today) {
    const cells = [];

    for (let d = 0; d < 7; d++) {
      if (cur > today) {
        cells.push(h('div', { className: 'heatmap-cell' }));
        cur.setDate(cur.getDate() + 1);
        continue;
      }

      const ds    = cur.toISOString().split('T')[0];
      const count = data[ds] || 0;
      let   level = 0;

      if (count > 0) level = Math.ceil((count / maxVal) * 4);

      const title = ds + (count ? ` — ${count} hábito${count > 1 ? 's' : ''} concluído${count > 1 ? 's' : ''}` : '');
      cells.push(h('div', { className: `heatmap-cell${level > 0 ? ' l' + level : ''}`, title }, []));

      cur.setDate(cur.getDate() + 1);
    }

    cols.push(h('div', { className: 'heatmap-col' }, cells));
  }

  return h('div', { className: 'heatmap' }, cols);
}

/* ============================================================
   MODAL — Add / Edit / Delete Habit
   ============================================================ */

const EMOJIS = [
  '💪','🏃','📚','💧','🧘','🍎','😴','🚴','✍️','🎯',
  '🎵','🧠','💊','☕','🌿','🏋️','🤸','🧹','🌞','🚶',
  '📝','🎨','🎮','🛁','🦷','🥗','🧴','🧘','⚽','🏊'
];

/** Opens the specified modal type */
function openModal(type, habit = null) {
  state.modal           = type;
  state.editingHabit    = habit;
  if (type === 'delete') state.deletingHabitId = habit?.id;
  renderModal();
}

/** Closes the active modal */
function closeModal() {
  state.modal        = null;
  state.editingHabit = null;
  document.getElementById('modalOverlay')?.remove();
}

/** Renders the appropriate modal based on state.modal */
function renderModal() {
  document.getElementById('modalOverlay')?.remove();
  if (!state.modal) return;

  const emojiDisplay = { current: state.editingHabit?.icon || '⭐' };
  let emojiContainer;

  // ---- Shared overlay ----
  const overlay = h('div', {
    className: 'modal-overlay',
    id:        'modalOverlay',
    onClick:   (e) => { if (e.target === overlay) closeModal(); }
  }, []);

  // ---- Delete confirmation modal ----
  if (state.modal === 'delete') {
    const modal = h('div', { className: 'modal' }, [
      h('h3', {}, ['Excluir Hábito']),
      h('p',  {}, [ `Tem certeza que deseja excluir "${state.editingHabit?.name}"? Esta ação não pode ser desfeita.` ]),
      h('div', { className: 'modal-footer' }, [
        h('button', { className: 'btn btn-ghost',  onClick: closeModal }, ['Cancelar']),
        h('button', { className: 'btn btn-danger', onClick: () => {
          deleteHabit(state.deletingHabitId);
          toast('Hábito excluído.', 'info');
          closeModal();
          renderDashboard();
        }}, ['Excluir']),
      ])
    ]);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    return;
  }

  // ---- Add / Edit modal ----
  const isEdit = state.modal === 'edit';

  /** Re-renders emoji buttons reflecting current selection */
  const refreshEmojis = () => {
    if (!emojiContainer) return;
    emojiContainer.innerHTML = '';
    EMOJIS.forEach(em => {
      const btn       = document.createElement('button');
      btn.className   = 'emoji-btn' + (emojiDisplay.current === em ? ' selected' : '');
      btn.textContent = em;
      btn.onclick     = () => { emojiDisplay.current = em; refreshEmojis(); };
      emojiContainer.appendChild(btn);
    });
  };

  const modal = h('div', { className: 'modal' }, [
    h('h3', {}, [ isEdit ? 'Editar Hábito' : 'Novo Hábito' ]),
    h('p',  {}, [ isEdit ? 'Atualize os detalhes do hábito.' : 'Dê um nome ao seu hábito e escolha um ícone.' ]),

    // Campo de nome
    h('div', { className: 'form-group' }, [
      h('label', {}, ['Nome do Hábito']),
      h('input', {
        type:        'text',
        placeholder: 'Ex: Correr, Ler 20 min...',
        value:       state.editingHabit?.name || '',
        id:          'habitNameInput'
      }, []),
    ]),

    // Campo de data de início
    h('div', { className: 'form-group' }, [
      h('label', {}, ['Data de início']),
      h('input', {
        type:  'date',
        id:    'habitStartDate',
        value: state.editingHabit?.startDate || todayStr(),
        max:   todayStr(),
      }, []),
      h('div', { className: 'form-hint' }, ['Quando você começou (ou vai começar) este hábito?']),
    ]),

    // Seletor de emoji
    h('div', { className: 'form-group' }, [
      h('label', {}, ['Ícone']),
      emojiContainer = h('div', { className: 'emoji-grid' }),
    ]),

    // Rodapé: Cancelar + Salvar
    h('div', { className: 'modal-footer' }, [
      h('button', { className: 'btn btn-ghost',   onClick: closeModal }, ['Cancelar']),
      h('button', { className: 'btn btn-primary', onClick: () => {
        const name      = document.getElementById('habitNameInput')?.value?.trim();
        const startDate = document.getElementById('habitStartDate')?.value;
        if (!name) { toast('Por favor, insira um nome para o hábito.', 'error'); return; }

        if (isEdit) {
          updateHabit(state.editingHabit.id, name, emojiDisplay.current, startDate);
          toast('Hábito atualizado!', 'success');
        } else {
          addHabit(state.currentUser.id, name, emojiDisplay.current, startDate);
          toast(`"${name}" adicionado! Vamos construir essa sequência 🔥`, 'success');
        }

        closeModal();
        renderDashboard();
      }}, [ isEdit ? 'Salvar Alterações' : 'Adicionar Hábito' ]),
    ])
  ]);

  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  refreshEmojis();
  setTimeout(() => document.getElementById('habitNameInput')?.focus(), 100);
}

/* ============================================================
   RENDER — Header (User Info + Logout)
   ============================================================ */

function renderHeader() {
  const container = document.getElementById('headerActions');
  container.innerHTML = '';

  // No user → auth screen → header stays empty
  if (!state.currentUser) return;

  const user = state.currentUser;

  const info = h('div', { className: 'user-info' }, [
    h('div', { className: 'avatar' }, [ user.name[0].toUpperCase() ]),
    h('div', {}, [
      h('div', { className: 'user-name' },  [ user.name ]),
      h('div', { className: 'user-email' }, [ user.email ]),
    ]),
  ]);

  const logoutBtn = h('button', { className: 'btn btn-ghost btn-sm', onClick: () => {
    clearSession();
    state.currentUser = null;
    state.screen      = 'auth';
    state.authMode    = 'signin';
    state.selectedDate = todayStr();
    // Limpa o userId do módulo Notion
    if (typeof notionClearUser === 'function') notionClearUser();
    toast('Você saiu da conta.', 'info');
    render();
  }}, ['Sair']);

  container.appendChild(info);
  container.appendChild(logoutBtn);
}

/* ============================================================
   MAIN RENDER — Entry point dispatcher
   ============================================================ */

function render() {
  try {
    renderHeader();
    if (state.screen === 'auth') {
      renderAuth();
    } else {
      renderDashboard();
    }
  } catch (err) {
    // Nunca deixa a tela preta — mostra erro amigável
    console.error('Render error:', err);
    const root = document.getElementById('root');
    if (root) root.innerHTML = '';
    const errDiv = document.createElement('div');
    errDiv.style.cssText = 'padding:40px;text-align:center;color:#888;font-family:monospace;font-size:.8rem;';
    errDiv.innerHTML = '<div style="font-size:2rem;margin-bottom:12px">⚠️</div><div style="color:#f0ece4;font-weight:700;margin-bottom:8px">Algo deu errado ao renderizar.</div><div style="color:#555;margin-bottom:20px">' + err.message + '</div><button onclick="location.reload()" style="background:#ff6b2b;border:none;color:#000;padding:10px 20px;border-radius:8px;cursor:pointer;font-weight:700">↺ Recarregar</button>';
    if (root) root.appendChild(errDiv);
  }
}

/* ============================================================
   MIGRAÇÃO — dados legados para chaves isoladas por usuário
   ============================================================ */

/**
 * Migra hábitos e logs das chaves globais legadas para chaves isoladas por userId.
 * IMPORTANTE: só executa para a conta original (dono dos dados legados).
 * Contas novas nunca herdam dados desta migração.
 * Executa apenas uma vez por usuário.
 */
function migrateDataIfNeeded(userId) {
  const migrationKey = 'cbm_migrated_' + userId;
  if (localStorage.getItem(migrationKey)) return; // já migrado

  // Sempre marca como migrado — impede reexecução mesmo para contas novas
  localStorage.setItem(migrationKey, '1');

  // Verifica se este é o dono dos dados legados
  const me = getUsers().find(u => u.id === userId);
  if (!me || me.email !== HABITS_SEED_OWNER_EMAIL) return;

  // Só o dono faz a migração real
  const oldHabits = localStorage.getItem('cbm_habits');
  const oldLogs   = localStorage.getItem('cbm_logs');

  if (oldHabits && !localStorage.getItem(KEY_HABITS(userId))) {
    try {
      const habits = JSON.parse(oldHabits);
      const mine   = habits.filter(h => !h.userId || h.userId === userId);
      if (mine.length > 0) {
        localStorage.setItem(KEY_HABITS(userId), JSON.stringify(
          mine.map(h => ({ ...h, userId }))
        ));
      }
    } catch {}
  }

  if (oldLogs && !localStorage.getItem(KEY_LOGS(userId))) {
    try {
      const logs = JSON.parse(oldLogs);
      if (logs.length > 0) {
        localStorage.setItem(KEY_LOGS(userId), JSON.stringify(logs));
      }
    } catch {}
  }
}

/* ============================================================
   INIT — Bootstrap the application
   ============================================================ */

function init() {
  try {
    const user = getCurrentUser();

    if (user) {
      // Migra dados antigos das chaves globais para as chaves isoladas
      migrateDataIfNeeded(user.id);

      state.currentUser = user;
      state.screen      = 'dashboard';
      state.habits      = getUserHabits(user.id);

      // Define o userId para o módulo Notion
      if (typeof notionSetUser === 'function') notionSetUser(user.id);
    } else {
      state.screen = 'auth';
    }

    render();
  } catch (err) {
    console.error('Init error:', err);
    // Fallback seguro — vai para a tela de auth
    state.screen = 'auth';
    state.currentUser = null;
    try { renderHeader(); renderAuth(); } catch(e) {}
  }
}

// init() é chamado pelo index.html após todos os scripts carregarem
