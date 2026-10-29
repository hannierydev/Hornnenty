/* ============================================================
   NOTION — Meu Diário & Planos  v2.0
   Diário · Tarefas · Metas · Revisão Semanal · Frase do Dia
   Funciona 100% local (localStorage), isolado por usuário.
   ============================================================ */

/* ---- Chaves de storage isoladas por usuário ---- */
function NK_DIARIO()   { return 'notion_diario_'   + (window._cbmUserId || 'guest'); }
function NK_TAREFAS()  { return 'notion_tarefas_'  + (window._cbmUserId || 'guest'); }
function NK_METAS()    { return 'notion_metas_'    + (window._cbmUserId || 'guest'); }
function NK_REVISOES() { return 'notion_revisoes_' + (window._cbmUserId || 'guest'); }

/* ---- Opções dos selects ---- */
const N_OPCOES = {
  humor:     ['😄 Ótimo','🙂 Bom','😐 Neutro','😔 Difícil','😤 Estressado'],
  energia:   ['⚡ Alta','🔋 Média','🪫 Baixa'],
  nota:      ['⭐ 10','⭐ 9','⭐ 8','⭐ 7','⭐ 6','⭐ 5','⭐ 4','⭐ 3','⭐ 2','⭐ 1'],
  statusT:   ['⚪ Pendente','🟡 Em Andamento','🔴 Urgente','🟢 Concluída'],
  prioT:     ['🔥 Alta','⚡ Média','🌱 Baixa'],
  catT:      ['Pessoal','Trabalho','Saúde','Estudos','Finanças'],
  statusM:   ['💡 Ideia','🚀 Em Andamento','✅ Concluída','⏸️ Pausada','❌ Cancelada'],
  progressoM:['0%','10%','20%','30%','40%','50%','60%','70%','80%','90%','100% ✅'],
  catM:      ['💼 Trabalho','🧠 Estudos','💰 Finanças','💪 Saúde','👤 Pessoal','❤️ Relacionamentos'],
  prazoM:    ['🔥 Curto (até 3 meses)','⚡ Médio (3-12 meses)','🌟 Longo (1-5 anos)'],
  prioM:     ['🔥 Alta','⚡ Média','🌱 Baixa'],
  notaS:     ['⭐ Excelente','👍 Boa','😐 Regular','😔 Difícil'],
  checklistS:['✅ Completa','🔄 Parcial','❌ Não feita'],
};

/* ---- Frases motivacionais ---- */
const FRASES = [
  { texto: 'A disciplina é a ponte entre metas e realizações.', autor: 'Jim Rohn' },
  { texto: 'Consistência é o que transforma a média em excelência.', autor: 'Desconhecido' },
  { texto: 'Não espere por condições ideais. Comece agora.', autor: 'Napoleon Hill' },
  { texto: 'O segredo é começar. O resto vem com o trabalho.', autor: 'Mark Twain' },
  { texto: 'Pequenas ações diárias criam grandes resultados.', autor: 'Desconhecido' },
  { texto: 'O sucesso é a soma de pequenos esforços repetidos dia após dia.', autor: 'Robert Collier' },
  { texto: 'Você não precisa ser ótimo para começar, mas precisa começar para ser ótimo.', autor: 'Zig Ziglar' },
  { texto: 'Cada dia é uma nova oportunidade de mudar sua vida.', autor: 'Desconhecido' },
  { texto: 'A motivação te inicia. O hábito te mantém em movimento.', autor: 'Jim Ryun' },
  { texto: 'Foco, consistência e paciência — a fórmula de tudo que funciona.', autor: 'Desconhecido' },
];

/* ---- Seed com dados reais do Notion ---- */
const NOTION_SEED = {
  diario: [
    {
      id: 'n_d_1', titulo: '19 de Março de 2026', data: '2026-03-19',
      humor: '😐 Neutro', energia: '⚡ Alta', nota: '⭐ 9',
      intencao: 'estudar react', reflexoes: 'aprender e praticar', aprendizado: '',
      checklistManha: [
        { texto: 'Acordei no horário planejado', feito: true },
        { texto: 'Bebi água ao acordar', feito: true },
        { texto: 'Tive um momento de silêncio ou meditação', feito: true },
        { texto: 'Revisei minhas tarefas do dia', feito: true },
        { texto: 'Tomei café da manhã', feito: true },
      ],
      checklistNoite: [
        { texto: 'Concluí minhas tarefas principais do dia', feito: true },
        { texto: 'Preparei a lista de tarefas para amanhã', feito: true },
        { texto: 'Aprendi algo novo hoje', feito: true },
        { texto: 'Pratiquei gratidão', feito: true },
        { texto: 'Dormi no horário planejado', feito: true },
      ],
      gratidao: ['Sou grato por estar vivo','Sou grato por não passar nenhum sufoco','Sou grato por ter harmonia em casa'],
      bonfoi: 'conhecimento', melhorar: 'energia',
      intencaoCompleta: 'buscar conhecimento sobre react',
      notaCompleta: 'aprimorar meus conhecimentos com react',
    },
    {
      id: 'n_d_2', titulo: '18 de Março de 2026 — Meu Primeiro Dia', data: '2026-03-18',
      humor: '😄 Ótimo', energia: '⚡ Alta', nota: '⭐ 7',
      intencao: 'busca mais conhecimentos sobre ferramentas e ia',
      reflexoes: 'aprendi que repetir os mesmo erros te levar a lugar nenhum', aprendizado: '',
      checklistManha: [
        { texto: 'Acordei no horário planejado', feito: true },
        { texto: 'Bebi água ao acordar', feito: true },
        { texto: 'Tive um momento de silêncio ou meditação', feito: true },
        { texto: 'Revisei minhas tarefas do dia', feito: true },
        { texto: 'Tomei café da manhã', feito: true },
      ],
      checklistNoite: [
        { texto: 'Concluí minhas tarefas principais do dia', feito: true },
        { texto: 'Preparei a lista de tarefas para amanhã', feito: true },
        { texto: 'Aprendi algo novo hoje', feito: true },
        { texto: 'Pratiquei gratidão', feito: true },
        { texto: 'Dormi no horário planejado', feito: true },
      ],
      gratidao: ['Sou grato por estar vivo','Sou grato por não passar nenhum sufoco','Sou grato por ter harmonia em casa'],
      bonfoi: 'conhecimento', melhorar: 'falta de atitude',
      intencaoCompleta: 'buscar conhecimento sobre tals ferramentas e ias',
      notaCompleta: 'tive a ideia de aprimorar meus conhecimentos',
    },
  ],
  tarefas: [],
  metas: [
    {
      id: 'n_m_1', titulo: 'Curso React', status: '🚀 Em Andamento',
      progresso: '30%', categoria: '🧠 Estudos',
      prazoTipo: '🔥 Curto (até 3 meses)', prioridade: '🔥 Alta', dataLimite: '',
    },
  ],
  revisoes: [],
};

/* ---- Estado ---- */
let nState = { tab: 'diario', modal: null, editing: null, expandedId: null };

/* ============================================================
   STORAGE
   ============================================================ */
/**
 * ID da conta que possui os dados originais do Notion.
 * Somente esse usuário recebe o seed inicial.
 * Novas contas começam com dados completamente vazios.
 * Para descobrir seu ID: abra o console do navegador e
 * digite: JSON.parse(localStorage.cbm_users)[0].id
 */
const NOTION_SEED_OWNER_EMAIL = 'hannierydev@gmail.com';

function nGet(keyFn, seed) {
  const key = typeof keyFn === 'function' ? keyFn() : keyFn;

  // 1. Já tem dados salvos → usa eles (qualquer conta)
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw);
  } catch {}

  // 2. Não tem dados ainda → decide o que preencher
  // Verifica se este usuário é o dono do seed original
  const uid     = window._cbmUserId || 'guest';
  const users   = JSON.parse(localStorage.getItem('cbm_users') || '[]');
  const me      = users.find(u => u.id === uid);
  const isSeedOwner = me && me.email === NOTION_SEED_OWNER_EMAIL;

  // Dono do seed → popula com dados reais do Notion
  // Conta nova → começa vazia
  const initial = isSeedOwner ? seed : [];
  localStorage.setItem(key, JSON.stringify(initial));
  return initial;
}

function nSave(keyFn, data) {
  const key = typeof keyFn === 'function' ? keyFn() : keyFn;
  localStorage.setItem(key, JSON.stringify(data));
}

function getDiario()   { return nGet(NK_DIARIO,   NOTION_SEED.diario); }
function getTarefas()  { return nGet(NK_TAREFAS,  NOTION_SEED.tarefas); }
function getMetas()    { return nGet(NK_METAS,     NOTION_SEED.metas); }
function getRevisoes() { return nGet(NK_REVISOES,  NOTION_SEED.revisoes); }

function notionSetUser(uid)  { window._cbmUserId = uid; }
function notionClearUser()   { window._cbmUserId = null; }

/* ============================================================
   FRASE DO DIA
   ============================================================ */
function getFraseDoDia() {
  const idx = new Date().getDate() % FRASES.length;
  return FRASES[idx];
}

/* ============================================================
   RENDER SEÇÕES INLINE (chamadas pelo app.js no dashboard)
   ============================================================ */

/* ---- Diário ---- */
function renderDiarioSection(date) {
  const hoje   = date || todayStr();
  const isHoje = hoje === todayStr();
  const diario = getDiario();
  const entrada = diario.find(e => e.data === hoje);
  const recentes = diario.filter(e => e.data !== hoje && e.data <= hoje)
    .sort((a,b) => b.data.localeCompare(a.data)).slice(0,4);

  const header = h('div', { className: 'section-header' }, [
    h('div', { className: 'section-title' }, ['📅 Diário']),
    h('div', { className: 'section-header-right' }, [
      entrada ? h('span', { className: 'n-badge n-badge-nota' }, [entrada.nota || '']) : null,
      h('button', {
        className: 'btn btn-primary btn-sm',
        onClick: () => openNModal('diario', entrada ? { ...entrada } : { data: hoje }),
      }, [ entrada ? '✎ Editar dia' : '+ Registrar dia' ]),
    ]),
  ]);

  const card = h('div', { className: 'section-card' }, [ header ]);

  if (entrada) {
    const notaNum = entrada.nota ? parseInt(entrada.nota.replace(/[^0-9]/g,'')) : 0;
    const manha  = (entrada.checklistManha || []);
    const noite  = (entrada.checklistNoite || []);
    const feitos = [...manha,...noite].filter(c=>c.feito).length;
    const total  = manha.length + noite.length;
    const pct    = total ? Math.round((feitos/total)*100) : 0;

    card.appendChild(h('div', { className: 'n-diary-entry-card' }, [
      // Topo: humor + título + badges
      h('div', { className: 'n-diary-entry-top' }, [
        h('span', { className: 'n-inline-humor' }, [entrada.humor ? entrada.humor.split(' ')[0] : '📝']),
        h('div', { className: 'n-diary-entry-info' }, [
          h('div', { className: 'habit-name' }, [entrada.titulo || nFmtDate(hoje)]),
          h('div', { className: 'n-inline-meta' }, [
            entrada.energia ? h('span', { className: 'n-badge n-badge-energia' }, [entrada.energia]) : null,
            entrada.humor   ? h('span', { className: 'n-diary-humor-label' }, [entrada.humor]) : null,
          ]),
        ]),
        h('div', { className: 'n-diary-entry-actions' }, [
          h('div', { className: 'btn-icon', title: 'Ver completo', onClick: () => openNModal('ver', entrada) }, ['↗']),
          h('div', { className: 'btn-icon btn-icon-del', onClick: () => { nDelete('diario', entrada.id); renderDashboard(); } }, ['×']),
        ]),
      ]),

      // Nota do dia em barra
      notaNum > 0 ? h('div', { className: 'n-nota-row' }, [
        h('span', { className: 'n-field-label' }, ['Nota do dia']),
        h('div', { className: 'n-nota-bar-wrap' }, [
          h('div', { className: 'progress-bar', style: 'flex:1;margin:0' }, [
            h('div', {
              className: 'progress-fill' + (notaNum >= 8 ? ' green-fill' : ''),
              style: `width:${notaNum*10}%`,
            }, []),
          ]),
          h('span', { className: 'n-nota-num' }, [entrada.nota]),
        ]),
      ]) : null,

      // Checklist resumido
      total > 0 ? h('div', { className: 'n-diary-checklist-row' }, [
        h('span', { className: 'n-field-label' }, ['Checklist']),
        h('span', { className: 'n-check-count' }, [feitos + '/' + total]),
        h('div', { className: 'n-check-bar' }, [
          h('div', {
            className: 'progress-fill' + (pct===100?' green-fill':''),
            style: `width:${pct}%;height:100%;border-radius:2px`
          }, []),
        ]),
        h('span', { className: 'n-check-pct' }, [pct + '%']),
      ]) : null,

      // Campos de texto
      entrada.intencao    ? h('div', { className: 'n-diary-field' }, [ h('span', { className: 'n-field-label' }, ['🎯 ']), entrada.intencao    ]) : null,
      entrada.reflexoes   ? h('div', { className: 'n-diary-field' }, [ h('span', { className: 'n-field-label' }, ['💭 ']), entrada.reflexoes   ]) : null,
      entrada.aprendizado ? h('div', { className: 'n-diary-field' }, [ h('span', { className: 'n-field-label' }, ['💡 ']), entrada.aprendizado ]) : null,
    ]));
  } else {
    card.appendChild(h('div', { className: 'n-diary-empty-day' }, [
      h('div', { className: 'n-diary-empty-icon' }, [isHoje ? '✍️' : '📭']),
      h('div', { className: 'n-diary-empty-title' }, [
        isHoje ? 'Você ainda não registrou hoje' : 'Nenhuma entrada em ' + nFmtDate(hoje),
      ]),
      isHoje ? h('button', {
        className: 'btn btn-primary btn-sm', style: 'margin-top:12px',
        onClick: () => openNModal('diario', { data: hoje }),
      }, ['✍️ Registrar agora']) : null,
    ]));
  }

  // Entradas recentes
  if (recentes.length) {
    card.appendChild(h('div', { className: 'n-recent-entries' }, [
      h('div', { className: 'n-recent-label' }, ['Entradas recentes']),
      ...recentes.map(e => h('div', {
        className: 'n-recent-item',
        onClick: () => openNModal('ver', e),
      }, [
        h('span', { className: 'n-recent-humor' }, [ e.humor ? e.humor.split(' ')[0] : '📝' ]),
        h('span', { className: 'n-recent-titulo' }, [ e.titulo || nFmtDate(e.data) ]),
        h('span', { className: 'n-recent-data' },   [ nFmtDate(e.data) ]),
        e.nota ? h('span', { className: 'n-badge n-badge-nota' }, [e.nota]) : null,
      ])),
    ]));
  }

  return card;
}

/* ---- Tarefas ---- */
function renderTarefasSection(date) {
  const hoje = date || todayStr();
  const tarefas = getTarefas();
  const concluidas = tarefas.filter(t => t.status === '🟢 Concluída');
  const pct = tarefas.length ? Math.round((concluidas.length/tarefas.length)*100) : 0;

  const vencidas = tarefas.filter(t => t.prazo && t.prazo < hoje && t.status !== '🟢 Concluída');
  const doDia    = tarefas.filter(t => !t.prazo || t.prazo === hoje);
  const futuras  = tarefas.filter(t => t.prazo && t.prazo > hoje && t.status !== '🟢 Concluída');
  const visiveis = [...vencidas, ...doDia, ...futuras.slice(0,2), ...concluidas.slice(0,2)];

  const header = h('div', { className: 'section-header' }, [
    h('div', { className: 'section-title' }, ['✅ Tarefas']),
    h('div', { className: 'section-header-right' }, [
      tarefas.length ? h('span', { className: 'tag tag-' + (pct===100?'green':'orange') }, [pct + '%']) : null,
      h('button', { className: 'btn btn-primary btn-sm', onClick: () => openNModal('tarefa', { prazo: hoje }) }, ['+ Nova']),
    ]),
  ]);

  const card = h('div', { className: 'section-card' }, [ header ]);

  if (tarefas.length) {
    card.appendChild(h('div', { className: 'progress-bar', style: 'margin-bottom:12px' }, [
      h('div', { className: 'progress-fill'+(pct===100?' green-fill':''), style:`width:${pct}%` }, []),
    ]));
  }

  if (!visiveis.length) {
    card.appendChild(h('div', { className: 'empty-state', style: 'padding:20px' }, [
      h('span', { className: 'empty-icon' }, ['📋']),
      h('div',  { className: 'empty-title' }, ['Nenhuma tarefa para este dia']),
    ]));
    return card;
  }

  const ordem = ['🔴 Urgente','🟡 Em Andamento','⚪ Pendente','🟢 Concluída'];
  const sorted = [...visiveis].sort((a,b) => ordem.indexOf(a.status) - ordem.indexOf(b.status));
  const lista = h('div', { className: 'habits-list' }, []);

  sorted.forEach(t => {
    const done    = t.status === '🟢 Concluída';
    const vencida = t.prazo && t.prazo < hoje && !done;
    const futura  = t.prazo && t.prazo > hoje;
    const item = h('div', {
      className: 'habit-item' + (done?' done':'') + (vencida?' n-vencida':'') + (futura?' not-started':''),
    }, [
      h('div', { className: 'habit-check', onClick: () => {
        const arr = getTarefas();
        const idx = arr.findIndex(x => x.id === t.id);
        if (idx < 0) return;
        arr[idx].status = done ? '⚪ Pendente' : '🟢 Concluída';
        nSave(NK_TAREFAS, arr);
        toast(done ? 'Tarefa reaberta.' : '"' + t.titulo + '" concluída! ✓', done?'info':'success');
        renderDashboard();
      }}, [done ? '✓' : '']),
      h('div', { className: 'habit-info' }, [
        h('div', { className: 'habit-name' }, [
          t.titulo || '—',
          vencida ? h('span', { className: 'n-vencida-badge' }, [' ⚠ vencida']) : null,
          futura  ? h('span', { className: 'habit-start-date', style:'margin-left:6px' }, ['(futuro)']) : null,
        ]),
        h('div', { className: 'habit-streak' }, [
          t.status    ? h('span', { className: 'n-status-badge n-s-'+nStatusKey(t.status) }, [t.status]) : null,
          t.categoria ? h('span', { className: 'tag tag-orange', style:'margin-left:4px' }, [t.categoria]) : null,
          t.prazo     ? h('span', { className: 'habit-start-date'+(vencida?' n-prazo-vencido':''), style:'margin-left:4px' }, ['📅 '+nFmtDate(t.prazo)]) : null,
        ]),
      ]),
      h('div', { className: 'habit-actions', style:'opacity:1' }, [
        t.prioridade ? h('span', { className: 'n-prio-badge n-p-'+nPrioKey(t.prioridade) }, [t.prioridade]) : null,
        h('div', { className: 'btn-icon', onClick: () => openNModal('tarefa', t) }, ['✎']),
        h('div', { className: 'btn-icon btn-icon-del', onClick: () => { nDelete('tarefas', t.id); renderDashboard(); } }, ['×']),
      ]),
    ]);
    lista.appendChild(item);
  });
  card.appendChild(lista);
  return card;
}

/* ---- Metas ---- */
function renderMetasSection(date) {
  const hoje  = date || todayStr();
  const metas = getMetas();
  const avgPct = metas.length
    ? Math.round(metas.reduce((s,m)=>s+(parseInt((m.progresso||'0').replace(/[^0-9]/g,''))||0),0)/metas.length)
    : 0;

  const header = h('div', { className: 'section-header' }, [
    h('div', { className: 'section-title' }, ['🎯 Metas']),
    h('div', { className: 'section-header-right' }, [
      metas.length ? h('span', { className: 'section-badge' }, [avgPct+'% médio']) : null,
      h('button', { className: 'btn btn-primary btn-sm', onClick: () => openNModal('meta') }, ['+ Nova']),
    ]),
  ]);

  if (!metas.length) {
    return h('div', { className: 'section-card' }, [ header,
      h('div', { className: 'empty-state', style:'padding:20px' }, [
        h('span', { className: 'empty-icon' }, ['🎯']),
        h('div',  { className: 'empty-title' }, ['Sem metas ainda']),
      ]),
    ]);
  }

  const ativas   = metas.filter(m => m.status === '🚀 Em Andamento');
  const vencidas = metas.filter(m => m.dataLimite && m.dataLimite < hoje && m.status !== '✅ Concluída' && m.status !== '🚀 Em Andamento');
  const outras   = metas.filter(m => !ativas.includes(m) && !vencidas.includes(m));
  const ordenadas = [...vencidas, ...ativas, ...outras];

  const lista = h('div', { className: 'habits-list' }, []);
  ordenadas.forEach(m => {
    const pct      = parseInt((m.progresso||'0').replace(/[^0-9]/g,'')) || 0;
    const vencida  = m.dataLimite && m.dataLimite < hoje && m.status !== '✅ Concluída';
    const concluida = m.status === '✅ Concluída';
    const item = h('div', { className:'habit-item'+(concluida?' done':'')+(vencida?' n-vencida':'') }, [
      h('div', { className: 'habit-icon' }, [ m.categoria ? m.categoria.split(' ')[0] : '🎯' ]),
      h('div', { className: 'habit-info' }, [
        h('div', { className: 'habit-name' }, [
          m.titulo || '—',
          vencida ? h('span', { className: 'n-vencida-badge' }, [' ⚠ prazo']) : null,
        ]),
        h('div', { className: 'habit-streak' }, [
          m.status    ? h('span', { className: 'n-status-badge n-s-'+nMetaStatusKey(m.status) }, [m.status]) : null,
          m.prazoTipo ? h('span', { className: 'habit-start-date', style:'margin-left:6px' }, [m.prazoTipo]) : null,
        ]),
        h('div', { className: 'habit-consistency-row' }, [
          h('div', { className: 'habit-consistency-bar-wrap' }, [
            h('div', { className: 'habit-consistency-bar', style:`width:${pct}%` }, []),
          ]),
          h('span', { className: 'habit-consistency-label' }, [ pct+'%' ]),
        ]),
      ]),
      h('div', { className: 'habit-actions', style:'opacity:1' }, [
        m.prioridade ? h('span', { className: 'n-prio-badge n-p-'+nPrioKey(m.prioridade) }, [m.prioridade]) : null,
        h('div', { className: 'btn-icon', onClick: () => openNModal('meta', m) }, ['✎']),
        h('div', { className: 'btn-icon btn-icon-del', onClick: () => { nDelete('metas', m.id); renderDashboard(); } }, ['×']),
      ]),
    ]);
    lista.appendChild(item);
  });
  return h('div', { className: 'section-card' }, [ header, lista ]);
}

/* ---- Revisão Semanal ---- */
function renderRevisaoSection() {
  const revisoes  = getRevisoes();
  const semanaAtual = getSemanaAtual();
  const revisaoHoje = revisoes.find(r => r.semanaId === semanaAtual.id);
  const ultima      = revisoes.sort((a,b) => b.semanaId.localeCompare(a.semanaId))[0];

  const header = h('div', { className: 'section-header' }, [
    h('div', { className: 'section-title' }, ['📊 Revisão Semanal']),
    h('div', { className: 'section-header-right' }, [
      revisaoHoje
        ? h('span', { className: 'n-status-badge n-s-'+nRevStatusKey(revisaoHoje.checklist) }, [revisaoHoje.checklist || ''])
        : h('span', { className: 'section-badge' }, ['Semana ' + semanaAtual.label]),
      h('button', {
        className: 'btn btn-primary btn-sm',
        onClick: () => openNModal('revisao', revisaoHoje || { semanaId: semanaAtual.id, semana: 'Semana ' + semanaAtual.label }),
      }, [ revisaoHoje ? '✎ Editar' : '+ Revisar semana' ]),
    ]),
  ]);

  const card = h('div', { className: 'section-card' }, [ header ]);

  if (revisaoHoje) {
    card.appendChild(h('div', { className: 'n-revisao-card' }, [
      h('div', { className: 'n-revisao-row' }, [
        h('span', { className: 'n-field-label' }, ['Nota da Semana']),
        h('span', { className: 'n-badge n-badge-nota' }, [revisaoHoje.nota || '—']),
      ]),
      h('div', { className: 'n-revisao-row' }, [
        h('span', { className: 'n-field-label' }, ['Palavra da Semana']),
        h('span', { className: 'n-revisao-palavra' }, [revisaoHoje.palavraSemana || '—']),
      ]),
      revisaoHoje.conquistas ? h('div', { className: 'n-diary-field' }, [
        h('span', { className: 'n-field-label' }, ['🏆 Conquistas: ']),
        revisaoHoje.conquistas,
      ]) : null,
      revisaoHoje.aprendizados ? h('div', { className: 'n-diary-field' }, [
        h('span', { className: 'n-field-label' }, ['💡 Aprendizados: ']),
        revisaoHoje.aprendizados,
      ]) : null,
      revisaoHoje.prioridades ? h('div', { className: 'n-diary-field' }, [
        h('span', { className: 'n-field-label' }, ['🚀 Top 3 da próxima semana: ']),
        revisaoHoje.prioridades,
      ]) : null,
    ]));
  } else {
    card.appendChild(h('div', { className: 'n-diary-empty-day' }, [
      h('div', { className: 'n-diary-empty-icon' }, ['📊']),
      h('div', { className: 'n-diary-empty-title' }, ['Revisão da semana pendente']),
      h('div', { className: 'n-diary-empty-sub' }, ['Registre suas conquistas e aprendizados da semana']),
    ]));
  }

  // Histórico de revisões anteriores
  const anteriores = revisoes.filter(r => r.semanaId !== semanaAtual.id)
    .sort((a,b) => b.semanaId.localeCompare(a.semanaId)).slice(0,3);

  if (anteriores.length) {
    card.appendChild(h('div', { className: 'n-recent-entries' }, [
      h('div', { className: 'n-recent-label' }, ['Revisões anteriores']),
      ...anteriores.map(r => h('div', { className: 'n-recent-item', onClick: () => openNModal('revisao', r) }, [
        h('span', { className: 'n-recent-humor' }, ['📊']),
        h('span', { className: 'n-recent-titulo' }, [r.semana || r.semanaId]),
        r.nota ? h('span', { className: 'n-badge n-badge-nota' }, [r.nota]) : null,
        h('span', { className: 'btn-icon', style:'margin-left:auto', title:'Editar', onClick: e => { e.stopPropagation(); openNModal('revisao', r); } }, ['✎']),
      ])),
    ]));
  }

  return card;
}

/* ---- Frase do Dia (banner motivacional) ---- */
function renderFraseDoDia() {
  const frase = getFraseDoDia();
  return h('div', { className: 'n-frase-banner' }, [
    h('span', { className: 'n-frase-icon' }, ['💬']),
    h('div', { className: 'n-frase-content' }, [
      h('div', { className: 'n-frase-texto' }, ['"' + frase.texto + '"']),
      h('div', { className: 'n-frase-autor' }, ['— ' + frase.autor]),
    ]),
  ]);
}

/* ============================================================
   SEMANA ATUAL
   ============================================================ */
function getSemanaAtual() {
  const hoje = new Date(todayStr() + 'T12:00:00');
  const day  = hoje.getDay();
  const monday = new Date(hoje);
  monday.setDate(hoje.getDate() - (day === 0 ? 6 : day - 1));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = d => String(d.getDate()).padStart(2,'0') + '/' + String(d.getMonth()+1).padStart(2,'0');
  const id  = monday.toISOString().split('T')[0];
  return { id, label: fmt(monday) + ' – ' + fmt(sunday) };
}

/* ============================================================
   DELETE
   ============================================================ */
function nDelete(tipo, id) {
  const key  = tipo==='diario' ? NK_DIARIO : tipo==='tarefas' ? NK_TAREFAS : tipo==='metas' ? NK_METAS : NK_REVISOES;
  const arr  = JSON.parse(localStorage.getItem(typeof key==='function'?key():key) || '[]');
  nSave(key, arr.filter(x => x.id !== id));
  const nomes = { diario:'Entrada', tarefas:'Tarefa', metas:'Meta', revisoes:'Revisão' };
  toast((nomes[tipo]||'Item') + ' excluído(a).', 'info');
  renderDashboard();
}

/* ============================================================
   MODAL
   ============================================================ */
function openNModal(tipo, dados) {
  nState.modal   = tipo;
  nState.editing = dados ? { ...dados } : {};
  renderNModal();
}
function closeNModal() {
  nState.modal   = null;
  nState.editing = null;
  document.getElementById('nModalOverlay')?.remove();
}

function renderNModal() {
  document.getElementById('nModalOverlay')?.remove();
  const tipo   = nState.modal;
  const dados  = nState.editing || {};
  const isEdit = !!dados.id;

  if (!tipo) return;

  const overlay = h('div', { className:'modal-overlay', id:'nModalOverlay', onClick: e => { if(e.target===overlay) closeNModal(); } }, []);

  /* ---- Modal VER diário ---- */
  if (tipo === 'ver') {
    const entry = dados;
    const modal = h('div', { className:'modal n-view-modal' }, [
      h('div', { className:'n-view-header' }, [
        h('span', { className:'n-view-humor' }, [entry.humor ? entry.humor.split(' ')[0] : '📝']),
        h('div', {}, [
          h('h3', {}, [entry.titulo || '—']),
          h('div', { className:'n-inline-meta', style:'margin-top:4px' }, [
            entry.data    ? h('span', { className:'habit-start-date' }, [nFmtDate(entry.data)]) : null,
            entry.energia ? h('span', { className:'n-badge n-badge-energia' }, [entry.energia]) : null,
            entry.nota    ? h('span', { className:'n-badge n-badge-nota' }, [entry.nota]) : null,
          ]),
        ]),
      ]),
      nViewSection('☀️ Checklist da Manhã', (entry.checklistManha||[]).map(c =>
        h('div', { className:'n-check-item'+(c.feito?' feito':'') }, [
          h('span', { className:'n-check-icon' }, [c.feito?'☑':'☐']), c.texto,
        ])
      )),
      entry.intencaoCompleta ? nViewSection('🎯 Intenção de Hoje', [h('div', { className:'n-view-quote' }, [entry.intencaoCompleta])]) : null,
      entry.notaCompleta     ? nViewSection('📝 Notas & Reflexões',  [h('div', { className:'n-view-quote' }, [entry.notaCompleta])]) : null,
      nViewSection('🌙 Checklist da Noite', (entry.checklistNoite||[]).map(c =>
        h('div', { className:'n-check-item'+(c.feito?' feito':'') }, [
          h('span', { className:'n-check-icon' }, [c.feito?'☑':'☐']), c.texto,
        ])
      )),
      entry.gratidao?.length ? nViewSection('💖 Gratidão', entry.gratidao.map((g,i) =>
        h('div', { className:'n-gratidao-item' }, [(i+1)+'. '+g])
      )) : null,
      (entry.bonfoi || entry.melhorar) ? nViewSection('📊 Avaliação', [
        entry.bonfoi  ? h('div', { className:'n-view-avaliacao' }, [h('strong',{},['O que foi bem: ']), entry.bonfoi])   : null,
        entry.melhorar? h('div', { className:'n-view-avaliacao' }, [h('strong',{},['Melhorar: ']), entry.melhorar]) : null,
      ]) : null,
      h('div', { className:'modal-footer' }, [
        h('button', { className:'btn btn-ghost', onClick: closeNModal }, ['Fechar']),
        h('button', { className:'btn btn-primary btn-sm', onClick: () => { closeNModal(); openNModal('diario', entry); } }, ['✎ Editar']),
      ]),
    ]);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    return;
  }

  /* ---- Títulos ---- */
  const titles = {
    diario:  isEdit ? 'Editar Entrada' : 'Nova Entrada no Diário',
    tarefa:  isEdit ? 'Editar Tarefa'  : 'Nova Tarefa',
    meta:    isEdit ? 'Editar Meta'    : 'Nova Meta',
    revisao: isEdit ? 'Editar Revisão' : 'Revisão Semanal',
  };

  /* ---- Campos por tipo ---- */
  let fields = [];
  if (tipo === 'diario') {
    fields = [
      nfg('Título', nfi('text','nf_titulo',dados.titulo||'','Ex: 20 de Março de 2026')),
      nfg('Data',   nfi('date','nf_data',dados.data||todayStr())),
      h('div', { className:'notion-form-row' }, [
        nfg('Humor',  nfs('nf_humor',  N_OPCOES.humor,  dados.humor)),
        nfg('Energia',nfs('nf_energia',N_OPCOES.energia,dados.energia)),
        nfg('Nota',   nfs('nf_nota',   N_OPCOES.nota,   dados.nota)),
      ]),
      nfg('Intenção do Dia',  nft('nf_intencao',   dados.intencao   ||'','O que você quer realizar hoje?')),
      nfg('Reflexões',        nft('nf_reflexoes',  dados.reflexoes  ||'','Como foi o seu dia?')),
      nfg('Aprendizado',      nft('nf_aprendizado',dados.aprendizado||'','O que você aprendeu hoje?')),
    ];
  } else if (tipo === 'tarefa') {
    fields = [
      nfg('Tarefa', nfi('text','nf_titulo',dados.titulo||'','Nome da tarefa')),
      h('div', { className:'notion-form-row' }, [
        nfg('Status',    nfs('nf_status',    N_OPCOES.statusT,dados.status)),
        nfg('Prioridade',nfs('nf_prioridade',N_OPCOES.prioT,  dados.prioridade)),
      ]),
      h('div', { className:'notion-form-row' }, [
        nfg('Categoria', nfs('nf_categoria',N_OPCOES.catT,dados.categoria)),
        nfg('Data Limite',nfi('date','nf_prazo',dados.prazo||'')),
      ]),
    ];
  } else if (tipo === 'meta') {
    fields = [
      nfg('Meta', nfi('text','nf_titulo',dados.titulo||'','Qual é sua meta?')),
      h('div', { className:'notion-form-row' }, [
        nfg('Status',   nfs('nf_status',   N_OPCOES.statusM,   dados.status)),
        nfg('Progresso',nfs('nf_progresso',N_OPCOES.progressoM,dados.progresso)),
      ]),
      h('div', { className:'notion-form-row' }, [
        nfg('Categoria',nfs('nf_catM',    N_OPCOES.catM,  dados.categoria)),
        nfg('Prazo',    nfs('nf_prazoTipo',N_OPCOES.prazoM,dados.prazoTipo)),
      ]),
      h('div', { className:'notion-form-row' }, [
        nfg('Prioridade',nfs('nf_prioridade',N_OPCOES.prioM,dados.prioridade)),
        nfg('Data Limite',nfi('date','nf_dataLimite',dados.dataLimite||'')),
      ]),
    ];
  } else if (tipo === 'revisao') {
    const sem = getSemanaAtual();
    fields = [
      nfg('Semana', nfi('text','nf_titulo',dados.semana||('Semana ' + sem.label),'Ex: Semana 17/03 – 23/03')),
      h('div', { className:'notion-form-row' }, [
        nfg('Nota da Semana',    nfs('nf_notaS',    N_OPCOES.notaS,    dados.nota)),
        nfg('Checklist Revisão', nfs('nf_checklistS',N_OPCOES.checklistS,dados.checklist)),
      ]),
      nfg('Palavra da Semana',            nfi('text','nf_palavraSemana',dados.palavraSemana||'','Ex: foco, resiliência...')),
      nfg('🏆 Conquistas',                nft('nf_conquistas',  dados.conquistas ||'','O que você conquistou esta semana?')),
      nfg('💡 Aprendizados',              nft('nf_aprendizados',dados.aprendizados||'','O que você aprendeu?')),
      nfg('🚀 Top 3 Prioridades (Próx.)', nft('nf_prioridades', dados.prioridades ||'','O que é mais importante na próxima semana?')),
    ];
  }

  const modal = h('div', { className:'modal notion-modal' }, [
    h('h3', {}, [titles[tipo]||'—']),
    ...fields,
    h('div', { className:'modal-footer' }, [
      h('button', { className:'btn btn-ghost', onClick: closeNModal }, ['Cancelar']),
      h('button', { className:'btn btn-primary', onClick: () => nSaveItem(tipo, isEdit, dados.id) }, [
        isEdit ? 'Salvar Alterações' : 'Criar',
      ]),
    ]),
  ]);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
}

/* ---- Helper: seção do modal de visualização ---- */
function nViewSection(title, children) {
  const arr = (children||[]).filter(Boolean);
  if (!arr.length) return null;
  return h('div', { className:'n-view-section' }, [
    h('div', { className:'n-view-section-title' }, [title]),
    ...arr,
  ]);
}

/* ---- Salvar item ---- */
function nSaveItem(tipo, isEdit, oldId) {
  const g = id => document.getElementById(id)?.value?.trim() || '';
  if (!g('nf_titulo')) { toast('Preencha o título/nome.', 'error'); return; }

  let obj = { id: oldId || ('n_'+tipo[0]+'_'+Date.now()) };
  let key, arr;

  if (tipo === 'diario') {
    obj = { ...obj, titulo: g('nf_titulo'), data: g('nf_data'), humor: g('nf_humor'),
      energia: g('nf_energia'), nota: g('nf_nota'), intencao: g('nf_intencao'),
      reflexoes: g('nf_reflexoes'), aprendizado: g('nf_aprendizado') };
    // Preserva checklists e gratidão se editando
    if (isEdit && nState.editing) {
      obj.checklistManha  = nState.editing.checklistManha  || [];
      obj.checklistNoite  = nState.editing.checklistNoite  || [];
      obj.gratidao        = nState.editing.gratidao        || [];
      obj.bonfoi          = nState.editing.bonfoi          || '';
      obj.melhorar        = nState.editing.melhorar        || '';
      obj.intencaoCompleta= nState.editing.intencaoCompleta|| g('nf_intencao');
      obj.notaCompleta    = nState.editing.notaCompleta    || g('nf_reflexoes');
    }
    key = NK_DIARIO; arr = getDiario();
  } else if (tipo === 'tarefa') {
    obj = { ...obj, titulo: g('nf_titulo'), status: g('nf_status')||'⚪ Pendente',
      prioridade: g('nf_prioridade'), categoria: g('nf_categoria'), prazo: g('nf_prazo') };
    key = NK_TAREFAS; arr = getTarefas();
  } else if (tipo === 'meta') {
    obj = { ...obj, titulo: g('nf_titulo'), status: g('nf_status')||'💡 Ideia',
      progresso: g('nf_progresso')||'0%', categoria: g('nf_catM'),
      prazoTipo: g('nf_prazoTipo'), prioridade: g('nf_prioridade'), dataLimite: g('nf_dataLimite') };
    key = NK_METAS; arr = getMetas();
  } else if (tipo === 'revisao') {
    const sem = getSemanaAtual();
    obj = { ...obj, semanaId: nState.editing?.semanaId || sem.id,
      semana: g('nf_titulo'), nota: g('nf_notaS'), checklist: g('nf_checklistS'),
      palavraSemana: g('nf_palavraSemana'), conquistas: g('nf_conquistas'),
      aprendizados: g('nf_aprendizados'), prioridades: g('nf_prioridades') };
    key = NK_REVISOES; arr = getRevisoes();
  } else return;

  if (isEdit) { const i = arr.findIndex(x=>x.id===oldId); if(i>=0) arr[i]={...arr[i],...obj}; }
  else arr.unshift(obj);
  nSave(key, arr);

  const nomes = { diario:'Entrada', tarefa:'Tarefa', meta:'Meta', revisao:'Revisão' };
  toast((nomes[tipo]||'Item')+(isEdit?' atualizado(a)!'  :' criado(a)!') + ' ✓', 'success');
  closeNModal();
  renderDashboard();
}

/* ---- Form helpers ---- */
function nfg(label, input) { return h('div', { className:'form-group' }, [h('label',{},[label]), input]); }
function nfi(type, id, value, ph) {
  const el=document.createElement('input');
  el.type=type; el.id=id; el.value=value; if(ph) el.placeholder=ph;
  if(type==='date') el.setAttribute('max', todayStr());
  return el;
}
function nft(id, value, ph) {
  const el=document.createElement('textarea');
  el.id=id; el.value=value; if(ph) el.placeholder=ph;
  el.className='notion-textarea'; el.rows=3;
  return el;
}
function nfs(id, options, selected) {
  const el=document.createElement('select'); el.id=id;
  el.appendChild(Object.assign(document.createElement('option'),{value:'',textContent:'— selecionar —'}));
  options.forEach(opt=>{
    const o=document.createElement('option');
    o.value=opt; o.textContent=opt; if(opt===selected) o.selected=true;
    el.appendChild(o);
  });
  return el;
}

/* ---- Status helpers ---- */
function nRevStatusKey(s) {
  if (!s) return 'pendente';
  if (s.includes('Completa'))  return 'concluida';
  if (s.includes('Parcial'))   return 'andamento';
  if (s.includes('Não feita')) return 'urgente';
  return 'pendente';
}
