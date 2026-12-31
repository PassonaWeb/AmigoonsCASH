// Amigoons CA$H · app (Supabase RPC pm_*)
const SB = 'https://mwkuzgseuwqzezimbbqx.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_ENQJmrfZGQciQwgNVWsP3A_57xygm9C';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = v => (Number(v) < 0 ? '-' : '') + 'R$ ' + Math.abs(Number(v || 0)).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const brl0 = v => { const n0 = Number(v || 0), n = Math.abs(n0); return (n0 < 0 ? '-' : '') + 'R$ ' + n.toLocaleString('pt-BR', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}); };
const sinal = v => { const n = Number(v || 0), t = Math.abs(n).toLocaleString('pt-BR', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}); return n > 0 ? '+' + t : n < 0 ? '-' + t : '0'; };
const cls = v => Number(v) > 0 ? 'pos' : Number(v) < 0 ? 'neg' : 'zero';
const num = s => { s = String(s ?? '').trim().replace(/[^\d,.-]/g, ''); if (!s) return null; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); const n = Number(s); return isFinite(n) ? n : null; };
const f5 = v => Math.floor(Number(v || 0) / 5 + 1e-9) * 5;
const ini = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
const COR = ['#ffc21a,#ff7a1a', '#ffe066,#ffb01a', '#ff9d2e,#ff5a1a', '#ffd27a,#ff8a3d', '#fff0a6,#ffc21a', '#ffb36b,#e8590c'];
const avc = id => `background:linear-gradient(135deg,${COR[Math.abs(id) % COR.length]})`;
const PIX = {celular: 'Celular', cpf: 'CPF', email: 'E-mail', aleatoria: 'Chave aleatória', cnpj: 'CNPJ'};
const JK = {quadra: 'Quadra (50%)', royal: 'Straight Flush (100%)'};
const REGRA = '(A quadra só vale se o jogador tiver 2 cartas de mesmo número na mão e sair mais duas na mesa. E tem que ir ao Showdown: se não mostrar as cartas, mesmo tendo a quadra, não vale.)';
const ERR = {
  nome: 'Coloque um nome com pelo menos 2 letras.', whats: 'Confira o WhatsApp (DDD + número).', pix: 'Confira a chave Pix.',
  pin: 'O PIN precisa ter de 4 a 6 números.', existe: 'Esse WhatsApp já tem conta. Toque em "Já tenho conta".',
  login: 'WhatsApp ou PIN não conferem.', sessao: 'Sua sessão expirou. Entre de novo.', codigo: 'Não achei mesa com esse código.',
  encerrada: 'Essa mesa já foi encerrada.', fora: 'Você não está nessa mesa.', fechada: 'A mesa já foi encerrada.',
  lider: 'Só quem criou a mesa ou um adm pode fazer isso.', valor: 'Valor inválido.', buyin: 'Coloque um buy-in válido.', rebuy: 'Coloque um re-buy válido.',
  data: 'Data inválida. Use dd/mm/aa.', arena: 'Escreva onde vai ser o poker (Arena).',
  faltam: 'Falta lançar quanto alguém saiu.', posicoes: 'Marque pelo menos quem ficou em 1º.', premios: 'Os prêmios têm que somar 100%.', poucos: 'Precisa de pelo menos 2 jogadores.',
  solo: 'Essa mesa é só do líder.', contato: 'Não achei essa pessoa.', muitos: 'Você já tem muitos convidados salvos.',
  semrebuy: 'Esse jogador não tem re-buy pra desfazer.', vazio: 'O jackpot está zerado.', temjack: 'Esse jogador ganhou jackpot nessa mesa. Desfaça o jackpot antes.',
  dono: 'Só o dono do app pode definir adms.', pinatual: 'O PIN atual não confere.', dados: 'Confira os dados.', rede: 'Sem conexão. Tente de novo.'
};

let S = JSON.parse(localStorage.getItem('pm') || 'null'); // {token, eu}
const salvar = () => localStorage.setItem('pm', JSON.stringify(S));

async function rpc(fn, body) {
  try {
    const r = await fetch(SB + fn, {method: 'POST', headers: {apikey: KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
    const j = await r.json();
    if (!r.ok) return {erro: 'rede'};
    if (j && j.erro === 'sessao' && S) { S = null; salvar(); toast(ERR.sessao); ir('login'); }
    return j;
  } catch (e) { return {erro: 'rede'}; }
}
const call = (fn, b = {}) => rpc(fn, {p_token: S && S.token, ...b});

let tt;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }
async function copiar(txt, msg = 'Copiado!') {
  try { await navigator.clipboard.writeText(txt); } catch (e) {
    const a = document.createElement('textarea'); a.value = txt; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove();
  }
  toast(msg);
}

/* ---------- janela ---------- */
function abrir(html) { $('#sheetIn').innerHTML = html; $('#scrim').classList.add('on'); $('#sheet').classList.add('on'); }
function fechar() { $('#scrim').classList.remove('on'); $('#sheet').classList.remove('on'); }
$('#scrim').onclick = fechar;
function confirmar(titulo, texto, ok = 'Confirmar') {
  return new Promise(res => {
    abrir(`<h3>${titulo}</h3><p class="sec">${texto}</p><div class="seg"><button class="press" id="c-n"><b>Cancelar</b></button><button class="press on" id="c-s"><b>${ok}</b></button></div>`);
    $('#c-n').onclick = () => { fechar(); res(false); };
    $('#c-s').onclick = () => { fechar(); res(true); };
  });
}

/* ---------- navegação ---------- */
let atual = null, sala = null, poll = null, aba = 'inicio';
function topo() {
  $('#eu').hidden = !S; $('#adm').hidden = !(S && S.eu.dono);
  if (S) { $('#eu').textContent = ini(S.eu.nome); $('#eu').setAttribute('style', avc(S.eu.id)); }
}
function ir(v, cod) {
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
  $('#voltar').hidden = v !== 'sala'; document.body.classList.toggle('insala', v === 'sala');
  $('#tabbar').hidden = !S || v === 'login';
  if (v === 'inicio' || v === 'hist' || v === 'rank') aba = v;
  document.querySelectorAll('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.v === aba));
  topo();
  clearInterval(poll); poll = null;
  if (v !== 'sala') { atual = null; history.replaceState(null, '', location.pathname); }
  if (v === 'inicio') carregarHome();
  if (v === 'hist') carregarHist();
  if (v === 'rank') carregarRank();
  if (v === 'sala') { atual = cod; sala = null; destrav.clear(); $('#v-sala').innerHTML = '<div class="empty" style="margin-top:20px">Abrindo a mesa…</div>'; history.replaceState(null, '', '?sala=' + cod); puxar(true); poll = setInterval(() => !document.hidden && puxar(), 3000); }
  window.scrollTo(0, 0);
}
$('#voltar').onclick = () => ir(aba);
document.querySelectorAll('#tabbar button').forEach(b => b.onclick = () => ir(b.dataset.v));

/* ---------- login ---------- */
document.querySelectorAll('.tabs button[data-tab]').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button[data-tab]').forEach(x => x.classList.toggle('on', x === b));
  $('#f-novo').hidden = b.dataset.tab !== 'novo'; $('#f-volta').hidden = b.dataset.tab !== 'volta';
});
const PH = {celular: '(11) 91234-5678', cpf: '000.000.000-00', email: 'voce@email.com', aleatoria: 'xxxxxxxx-xxxx-...', cnpj: '00.000.000/0001-00'};
$('#n-tipo').innerHTML = Object.entries(PIX).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
$('#n-tipo').onchange = () => { $('#n-chave').placeholder = PH[$('#n-tipo').value]; $('#n-chave').inputMode = ['celular', 'cpf', 'cnpj'].includes($('#n-tipo').value) ? 'numeric' : 'text'; };
$('#f-novo').onsubmit = async e => {
  e.preventDefault(); const b = e.submitter; b.disabled = true; $('#e-novo').textContent = '';
  const r = await rpc('pm_cadastrar', {p_nome: $('#n-nome').value, p_whats: $('#n-whats').value, p_pix_tipo: $('#n-tipo').value, p_pix_chave: $('#n-chave').value, p_pin: $('#n-pin').value});
  b.disabled = false;
  if (r.erro) return $('#e-novo').textContent = ERR[r.erro] || 'Deu erro, tente de novo.';
  S = {token: r.token, eu: r.eu}; salvar(); depoisLogin();
};
$('#f-volta').onsubmit = async e => {
  e.preventDefault(); const b = e.submitter; b.disabled = true; $('#e-volta').textContent = '';
  const r = await rpc('pm_entrar', {p_whats: $('#l-whats').value, p_pin: $('#l-pin').value});
  b.disabled = false;
  if (r.erro) return $('#e-volta').textContent = ERR[r.erro] || 'Deu erro, tente de novo.';
  S = {token: r.token, eu: r.eu}; salvar(); depoisLogin();
};
function depoisLogin() {
  const pend = sessionStorage.getItem('pm_sala'); sessionStorage.removeItem('pm_sala');
  $('#sub').textContent = 'Buy-in, re-buy e acerto por Pix';
  if (pend) return entrarSala(pend);
  ir('inicio');
}

/* ---------- perfil ---------- */
$('#eu').onclick = () => {
  const e = S.eu;
  abrir(`<h3>Meu perfil</h3>
    <div class="sec">WhatsApp: +${esc(e.whats)}${e.dono ? ' · 👑 Dono do app' : e.admin ? ' · ⭐ Adm' : ''}</div>
    <label class="lb" for="p-nome">Nome</label><input class="field" id="p-nome" maxlength="30" value="${esc(e.nome)}">
    <label class="lb" for="p-tipo">Tipo da chave Pix</label>
    <select class="field" id="p-tipo">${Object.entries(PIX).map(([k, v]) => `<option value="${k}" ${k === e.pix_tipo ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <label class="lb" for="p-chave">Chave Pix</label><input class="field" id="p-chave" maxlength="80" value="${esc(e.pix_chave)}">
    <button class="btn big1 press" id="p-ok">Salvar</button>
    <div class="err" id="p-err"></div>
    <div class="box"><b>🔒 Trocar PIN</b>
      <label class="lb" for="p-pa">PIN atual</label><input class="field" id="p-pa" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" placeholder="••••">
      <label class="lb" for="p-pn">PIN novo (4 a 6 números)</label><input class="field" id="p-pn" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" placeholder="••••">
      <button class="btn alt press" id="p-pin" style="width:100%;margin-top:12px">Trocar PIN</button><div class="err" id="p-perr"></div></div>
    <button class="btn ghost press" id="p-sair" style="width:100%;margin-top:4px">Sair da conta</button>`);
  $('#p-ok').onclick = async () => {
    const r = await call('pm_editar', {p_nome: $('#p-nome').value, p_pix_tipo: $('#p-tipo').value, p_pix_chave: $('#p-chave').value});
    if (r.erro) return $('#p-err').textContent = ERR[r.erro] || 'Deu erro.';
    S.eu = {...S.eu, ...r.eu}; salvar(); fechar(); toast('Perfil salvo!'); topo();
  };
  $('#p-pin').onclick = async () => {
    const b = $('#p-pin'); b.disabled = true; $('#p-perr').textContent = '';
    const r = await call('pm_trocar_pin', {p_atual: $('#p-pa').value, p_novo: $('#p-pn').value});
    b.disabled = false;
    if (r.erro) return $('#p-perr').textContent = ERR[r.erro] || 'Deu erro.';
    $('#p-pa').value = ''; $('#p-pn').value = ''; toast('PIN trocado! 🔒');
  };
  $('#p-sair').onclick = async () => { if (await confirmar('Sair da conta?', 'Pra voltar, é só entrar com o WhatsApp e o PIN.', 'Sair')) { S = null; salvar(); ir('login'); } };
};

/* ---------- adms (só o dono) ---------- */
$('#adm').onclick = async () => {
  abrir(`<h3>Administradores</h3><p class="sec">Adms podem lançar re-buy, fichas, jackpot e encerrar qualquer mesa, igual a você.</p><div id="admIn"><div class="empty">Carregando…</div></div>`);
  const r = await call('pm_admins');
  if (!Array.isArray(r)) return $('#admIn').innerHTML = `<div class="empty">${ERR[r.erro] || 'Não consegui carregar.'}</div>`;
  let busca = '';
  const desenha = () => {
    const L = r.filter(p => p.nome.toLowerCase().includes(busca.toLowerCase()));
    $('#admIn').innerHTML = `<input class="field" id="ad-b" placeholder="🔎 Procurar pelo nome" value="${esc(busca)}"><div style="margin-top:10px">` +
      (L.length ? L.map(p => `<label class="row admrow"><div class="av" style="${avc(p.id)};width:40px;height:40px;font-size:17px">${esc(ini(p.nome))}</div>
        <div class="nm"><b>${esc(p.nome)}</b><small>${p.admin ? '⭐ Adm' : 'Jogador'}${p.whats ? ' · +' + esc(p.whats) : ''}</small></div>
        <span class="sw"><input type="checkbox" data-id="${p.id}" ${p.admin ? 'checked' : ''} aria-label="Adm ${esc(p.nome)}"><i></i></span></label>`).join('')
        : `<div class="empty">${r.length ? 'Ninguém com esse nome.' : 'Ainda não tem ninguém com conta no app.'}</div>`) + '</div>';
    const bi = $('#ad-b'); bi.oninput = () => { busca = bi.value; const p = bi.selectionStart; desenha(); const n = $('#ad-b'); n.focus(); n.setSelectionRange(p, p); };
    $('#admIn').querySelectorAll('input[type=checkbox]').forEach(c => c.onchange = async () => {
      const id = Number(c.dataset.id), x = await call('pm_admin_set', {p_jog: id, p_admin: c.checked});
      if (x.erro) { c.checked = !c.checked; return toast(ERR[x.erro] || 'Deu erro.'); }
      const p = r.find(q => q.id === id); p.admin = c.checked; toast(c.checked ? `${p.nome} agora é adm ⭐` : `${p.nome} não é mais adm`);
      c.closest('.row').querySelector('small').innerHTML = (p.admin ? '⭐ Adm' : 'Jogador') + (p.whats ? ' · +' + esc(p.whats) : '');
    });
  };
  desenha();
};

/* ---------- home ---------- */
async function carregarHome() {
  const el = $('#minhas'); if (!el.innerHTML) el.innerHTML = '<div class="empty">Carregando…</div>';
  const r = await call('pm_home');
  if (r.erro) return el.innerHTML = `<div class="empty">${ERR[r.erro] || 'Não consegui carregar.'}</div>`;
  S.eu = {...S.eu, ...r.eu}; salvar(); topo();
  $('#h-jackv').textContent = brl(r.jackpot);
  if (!r.abertas.length) return el.innerHTML = '<div class="empty">🃏<br>Nenhuma mesa rolando. Crie uma ou entre com um código!</div>';
  el.innerHTML = r.abertas.map(s => `<button class="row press" data-c="${s.codigo}"><em>${s.tipo === 'torneio' ? '🏆' : '🃏'}</em><div><b>${esc(s.data)} · ${esc(s.arena)} ${s.souLider ? '👑' : ''}</b>
      <small>${s.jogadores} jogadores · pote ${brl0(s.pote)}</small><span class="chip ab">Rolando</span> ${s.tipo === 'torneio' ? '<span class="chip tor">Torneio</span>' : ''}</div><span class="go">›</span></button>`).join('');
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => ir('sala', b.dataset.c));
}
$('#j-cod').oninput = e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
$('#j-cod').onkeydown = e => { if (e.key === 'Enter') $('#b-join').click(); };
$('#b-join').onclick = () => { const c = $('#j-cod').value.trim(); if (c.length < 5) return $('#e-join').textContent = 'O código tem 5 letras/números.'; entrarSala(c); };
async function entrarSala(c) {
  $('#e-join').textContent = '';
  const r = await call('pm_entrar_sala', {p_codigo: c});
  if (r.erro) { ir('inicio'); $('#e-join').textContent = ERR[r.erro] || 'Não deu pra entrar.'; return; }
  $('#j-cod').value = ''; ir('sala', r.codigo);
}
const hoje = () => { const d = new Date(); return [d.getDate(), d.getMonth() + 1, d.getFullYear() % 100].map(n => String(n).padStart(2, '0')).join('/'); };
$('#b-criar').onclick = () => {
  let tipo = 'casual';
  abrir(`<h3>Nova mesa</h3><p class="sec">Você vira o líder: lança os re-buys, as fichas e encerra no fim.</p>
    <div class="two"><div><label class="lb" for="s-data">Data</label><input class="field num" id="s-data" inputmode="numeric" maxlength="8" placeholder="dd/mm/aa" value="${hoje()}"></div>
      <div><label class="lb" for="s-arena">Arena</label><input class="field" id="s-arena" maxlength="40" placeholder="Ex.: Casa do Rene"></div></div>
    <label class="lb">Tipo</label>
    <div class="seg" id="s-tipo"><button class="press on" data-t="casual"><b>🃏 Casual</b><small>Cada um sai com o que tiver de ficha</small></button>
      <button class="press" data-t="torneio"><b>🏆 Torneio</b><small>O pote vai pros colocados</small></button></div>
    <div class="two"><div><label class="lb" for="s-buy">Buy-in (R$)</label><input class="field num" id="s-buy" inputmode="decimal" value="30"></div>
      <div><label class="lb" for="s-reb">Re-buy (R$)</label><input class="field num" id="s-reb" inputmode="decimal" value="30"></div></div>
    <div class="hint">Na mesa também dá pra lançar re-buy com outro valor, pra quem quer jogar só as últimas mãos.</div>
    <button class="btn big1 press" id="s-ok">Criar mesa</button><div class="err" id="s-err"></div>`);
  const di = $('#s-data');
  di.oninput = () => { let v = di.value.replace(/\D/g, '').slice(0, 6); if (v.length > 4) v = v.slice(0, 2) + '/' + v.slice(2, 4) + '/' + v.slice(4); else if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); di.value = v; };
  document.querySelectorAll('#s-tipo button').forEach(b => b.onclick = () => { tipo = b.dataset.t; document.querySelectorAll('#s-tipo button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#s-ok').onclick = async () => {
    const b = $('#s-ok'); b.disabled = true;
    const r = await call('pm_criar_sala', {p_data: di.value, p_arena: $('#s-arena').value, p_tipo: tipo, p_buyin: num($('#s-buy').value), p_rebuy: num($('#s-reb').value)});
    b.disabled = false;
    if (r.erro) return $('#s-err').textContent = ERR[r.erro] || 'Deu erro.';
    fechar(); ir('sala', r.codigo);
  };
};

/* ---------- histórico ---------- */
async function carregarHist() {
  const el = $('#hist'); el.innerHTML = '<div class="empty">Carregando…</div>';
  const r = await call('pm_historico');
  if (!Array.isArray(r)) return el.innerHTML = `<div class="empty">${ERR[r.erro] || 'Não consegui carregar.'}</div>`;
  if (!r.length) return el.innerHTML = '<div class="empty">📜<br>Nenhuma mesa encerrada ainda. Quando encerrar, ela aparece aqui.</div>';
  el.innerHTML = r.map(h => {
    const res = [...(h.resultado || [])].sort((a, b) => b.liq - a.liq);
    return `<button class="hcard press" data-c="${h.codigo}"><div class="hdata num">${esc(h.data)}</div><div class="harena">📍 ${esc(h.arena)}${h.tipo === 'torneio' ? ' · 🏆 Torneio' : ''}</div>
      <div class="hlist">${res.map(p => `<div class="hl"><span>${esc(p.nome)}</span><b class="num ${cls(p.liq)}">${sinal(p.liq)}</b></div>`).join('')}</div>
      ${(h.hits || []).map(x => `<div class="hjack">🎰 Jackpot (${x.tipo === 'royal' ? '100%' : '50%'}): ${esc(x.nome)} ${brl(x.valor)}</div>`).join('')}</button>`;
  }).join('');
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => ir('sala', b.dataset.c));
}

/* ---------- ranking ---------- */
let rkPer = 'mes', rkVolta = 0;
const PER = {semana: 'Semana', mes: 'Mês', ano: 'Ano'};
document.querySelectorAll('#rk-per button').forEach(b => b.onclick = () => {
  rkPer = b.dataset.p; rkVolta = 0;
  document.querySelectorAll('#rk-per button').forEach(x => x.classList.toggle('on', x === b)); carregarRank();
});
$('#rk-ant').onclick = () => { rkVolta++; carregarRank(); };
$('#rk-prox').onclick = () => { if (rkVolta > 0) { rkVolta--; carregarRank(); } };
async function carregarRank() {
  const el = $('#rank'); el.innerHTML = '<div class="empty">Carregando…</div>';
  $('#rk-prox').disabled = rkVolta === 0;
  const r = await call('pm_ranking', {p_periodo: rkPer, p_volta: rkVolta});
  if (r.erro) return el.innerHTML = `<div class="empty">${ERR[r.erro] || 'Não consegui carregar.'}</div>`;
  const nomePer = rkVolta === 0 ? {semana: 'Esta semana', mes: 'Este mês', ano: 'Este ano'}[rkPer] : PER[rkPer];
  $('#rk-lab').innerHTML = rkPer === 'ano' ? `${nomePer} · 20${r.inicio.slice(-2)}` : `${nomePer}<small>${r.inicio} a ${r.fim}</small>`;
  if (!r.jogadores.length) return el.innerHTML = '<div class="empty">🏆<br>Nenhuma mesa encerrada nesse período.</div>';
  const MED = ['🥇', '🥈', '🥉'];
  el.innerHTML = r.jogadores.map((p, i) => `<div class="rkcard ${p.id === r.eu ? 'eu' : ''}">
      <div class="rktop"><span class="rkpos">${MED[i] || (i + 1) + 'º'}</span><div class="av" style="${avc(p.id)};width:42px;height:42px;font-size:18px">${esc(ini(p.nome))}</div>
        <div class="nm"><b>${esc(p.nome)}${p.id === r.eu ? ' <small>(você)</small>' : ''}</b><small>${p.partidas} partida${p.partidas > 1 ? 's' : ''}</small></div>
        <b class="rksaldo num ${cls(p.saldo)}">${sinal(p.saldo)}</b></div>
      <div class="rkgp"><div><small>Ganhou</small><b class="num pos">+${brl0(p.ganhou)}</b></div><div><small>Perdeu</small><b class="num neg">-${brl0(p.perdeu)}</b></div></div>
      ${p.jackpots.length ? `<div class="rkjk">${p.jackpots.map(x => `<div>🎰 ${esc(x.data)} · ${JK[x.tipo]} · <b>${brl(x.valor)}</b></div>`).join('')}</div>` : ''}
    </div>`).join('');
}

/* ---------- mesa ---------- */
let editando = false;
const destrav = new Set(); // jogadores com as fichas liberadas pra editar de novo
async function puxar(forcar) {
  if (!atual) return;
  if (editando && !forcar) return;
  const cod = atual;
  const r = await call('pm_sala', {p_codigo: cod});
  if (cod !== atual) return;
  if (r.erro) { if (r.erro !== 'rede') { toast(ERR[r.erro] || 'Não consegui abrir a mesa.'); ir(aba); } return; }
  if (!forcar && sala && sala.versao === r.versao && sala.jackpot === r.jackpot) return;
  const antes = sala && sala.status;
  sala = r; desenhar();
  if (antes === 'aberta' && r.status === 'encerrada') festa();
}
async function acao(fn, b) {
  const r = await call(fn, {p_codigo: atual, ...b});
  if (r.erro) toast(ERR[r.erro] || 'Deu erro.');
  await puxar(true);
  return r;
}
function qrSvg(t) {
  try { const q = qrcode(0, 'M'); q.addData(t); q.make(); const svg = q.createSvgTag({cellSize: 4, margin: 2, scalable: true}).replace(/fill="black"/g, 'fill="#000000"').replace(/fill="white"/g, 'fill="#ffffff"');
    return `<img class="qrimg" alt="QR Code da mesa" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}">`; }
  catch (e) { return '<span style="color:#3a1c06;font-weight:800;font-size:13px">QR indisponível</span>'; }
}
function estado(s) {
  const tot = s.jogadores.reduce((a, j) => a + Number(j.entrou), 0);
  const saiu = s.jogadores.reduce((a, j) => a + Number(j.final || 0), 0);
  const falta = s.jogadores.filter(j => j.final == null).length;
  const pr = s.premios || [], somaPr = pr.reduce((a, b) => a + Number(b), 0);
  const ok = s.jogadores.length >= 2 && (s.tipo === 'casual' ? !falta && Math.abs(saiu - tot) < .01 : somaPr === 100 && s.jogadores.some(j => j.posicao === 1));
  return {tot, saiu, falta, somaPr, ok};
}

function desenhar() {
  const s = sala, P = s.pode, aberta = s.status === 'aberta';
  const link = location.origin + location.pathname + '?sala=' + s.codigo;
  const E = estado(s);
  let h = aberta && !s.solo ? `<div class="codebox"><div class="qr" id="qr" aria-label="QR Code da mesa"></div><div class="info"><small>Código da mesa</small><div class="code">${s.codigo}</div>
      <div class="acts"><button class="btn press" id="r-cop">📋 Copiar</button><button class="btn press" id="r-share">📤 Convidar</button></div></div></div>` : '';
  h += `<div class="rname"><span class="num">${esc(s.data)}</span> ${s.tipo === 'torneio' ? '<span class="chip tor">Torneio</span>' : '<span class="chip ab">Casual</span>'}
      ${aberta ? '<span class="live"><i></i>ao vivo</span>' : '<span class="chip en">Encerrada</span>'}</div>
    <div class="rarena">📍 ${esc(s.arena)}</div>
    <div class="stat st4"><div class="gold"><small>Pote</small><b class="num">${brl0(E.tot)}</b></div><div><small>Jogadores</small><b class="num">${s.jogadores.length}</b></div><div><small>Buy-in</small><b class="num">${brl0(s.buyin)}</b></div><div><small>Re-buy</small><b class="num">${brl0(s.rebuy)}</b></div></div>`;

  if (aberta) {
    if (s.tipo === 'torneio') {
      const pr = s.premios || [];
      h += `<div class="box"><b>🏆 Prêmios (% do pote)</b><div class="sec" style="margin:2px 0 8px">${pr.map((p, i) => `${i + 1}º ${p}% = ${brl0(f5(E.tot * p / 100))}`).join(' · ')}</div>
        ${P ? `<div class="premios">${pr.map((p, i) => `<input class="field num pr" inputmode="numeric" value="${p}" aria-label="${i + 1}º lugar">`).join('')}
          <button class="minus press" id="pr-mais" aria-label="Mais um prêmio">+</button>${pr.length > 1 ? '<button class="minus press" id="pr-menos" aria-label="Menos um prêmio">−</button>' : ''}
          <button class="btn sm press" id="pr-ok">Salvar</button></div><div class="hint">Tem que somar 100%. Prêmio quebrado arredonda pra baixo (múltiplo de 5) e a sobra vai pro jackpot.</div>` : ''}</div>`;
    }
    // jackpot
    h += `<div class="jack"><small>🎰 Jackpot</small><b class="num">${brl(s.jackpot)}</b>
      <div class="jbtns"><button class="btn press" data-jk="quadra">Quadra (50%)</button><button class="btn yel press" data-jk="royal">Straight Flush (100%)</button></div><p class="regra">${REGRA}</p>
      ${s.hits.length ? `<div class="jhits">${s.hits.map(x => `<div class="jhit"><span>🎉 ${esc(x.nome)} · ${JK[x.tipo]}</span><b class="num">${brl(x.valor)}</b>${P ? `<button class="undo press" data-undo="${x.id}" aria-label="Desfazer">↩</button>` : ''}</div>`).join('')}</div>` : ''}</div>`;
    h += `<h2>Na mesa</h2>`;
    if (!s.jogadores.length) h += '<div class="empty">Ninguém na mesa ainda.</div>';
    h += s.jogadores.map(j => cardJog(j, s, P)).join('');
    if (P) h += `<button class="btn big1 ghost press" id="r-add" style="margin-top:4px">＋ Adicionar jogador</button>`;
    if (s.tipo === 'casual') {
      const dif = Math.round((E.saiu - E.tot) * 100) / 100;
      h += E.falta ? `<div class="check no"><em>✍️</em><div>Falta lançar quanto ${E.falta === 1 ? '1 jogador saiu' : E.falta + ' jogadores saíram'}.<br><small>Entrou ${brl(E.tot)} · saiu ${brl(E.saiu)}</small></div></div>`
        : Math.abs(dif) < .01 ? `<div class="check ok"><em>✅</em><div>Bateu! Entrou ${brl(E.tot)} e saiu ${brl(E.saiu)}.</div></div>`
        : `<div class="check no"><em>⚠️</em><div>Não bateu: entrou ${brl(E.tot)}, saiu ${brl(E.saiu)} (${dif > 0 ? 'sobrando' : 'faltando'} ${brl(Math.abs(dif))}).</div></div>`;
    }
    h += P ? (E.ok ? `<div class="bottombar"><button class="btn big1 yel press" id="r-fim">🏁 Encerrar e calcular</button></div>`
        : `<button class="btn big1 off" id="r-fim" disabled>🔒 Encerrar e calcular</button><div class="hint" style="text-align:center">${s.tipo === 'casual' ? 'Só libera quando o total que entrou for igual ao que saiu.' : 'Marque o 1º lugar e deixe os prêmios somando 100%.'}</div>`)
      : `<div class="box sec" style="text-align:center">O líder ou um adm encerra a mesa no fim. Aí aparece aqui quem paga quem 💸</div>
         ${s.solo ? '' : '<button class="btn ghost press" id="r-sair" style="width:100%;margin-top:10px">Sair da mesa</button>'}`;
  } else h += acerto(s);

  h += `<div class="foot">Amigoons CA$H · Passo na Web</div>`;
  $('#v-sala').innerHTML = h;

  if ($('#qr')) {
    $('#qr').innerHTML = qrSvg(link);
    $('#qr').onclick = () => abrir(`<h3>Entra aí!</h3><p class="sec">Aponte a câmera pra entrar na mesa ${s.codigo}.</p><div style="background:#fff;border-radius:20px;padding:16px;display:grid;place-items:center"><div style="width:min(70vw,280px)">${qrSvg(link)}</div></div>`);
    $('#r-cop').onclick = () => copiar(s.codigo, 'Código copiado!');
    $('#r-share').onclick = async () => {
      const t = `Bora pro poker! 🃏 Entra na mesa do Amigoons CA$H (${s.data} · ${s.arena}): ${link} (código ${s.codigo})`;
      if (navigator.share) { try { await navigator.share({title: 'Amigoons CA$H', text: t}); } catch (e) {} }
      else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
    };
  }
  ligar(s, P);
}

function cardJog(j, s, P) {
  const eu = j.id === s.eu, pode = P || (eu && !s.solo), rbs = j.rebuys || [];
  const lider = j.id === s.lider ? ' 👑' : '';
  const det = rbs.length ? ` + ${rbs.length} re-buy${rbs.length > 1 ? 's' : ''} (${rbs.map(v => brl0(v)).join(' + ')})` : '';
  let h = `<div class="pcard ${eu ? 'eu' : ''}" data-j="${j.id}"><div class="ptop"><div class="av" style="${avc(j.id)}">${esc(ini(j.nome))}</div>
    <div class="nm"><b>${esc(j.nome)}${lider}${eu ? ' <small>(você)</small>' : ''}${j.convidado ? ' <span class="chip en">convidado</span>' : ''}</b><small>Buy-in ${brl0(s.buyin)}${det}</small></div>
    <div class="val"><small>Entrou</small><b class="num">${brl0(j.entrou)}</b></div></div>`;
  if (pode) h += `<div class="pact"><button class="btn sm press" data-a="rebuy">＋ Re-buy ${brl0(s.rebuy)}</button><button class="btn sm ghost press" data-a="custom">＋ Outro valor</button>
    ${rbs.length ? `<button class="minus press" data-a="desfaz" aria-label="Desfazer o último re-buy (${brl0(rbs[rbs.length - 1])})">−</button>` : ''}
    ${j.meu ? '<button class="minus press" data-a="edit" aria-label="Editar dados">✏️</button>' : ''}
    ${P ? '<button class="btn sm ghost press" data-a="tirar">Tirar</button>' : ''}</div>
    ${j.meu && P && (!j.pix_chave || !j.whats) ? `<div class="hint">⚠️ Sem ${!j.pix_chave && !j.whats ? 'Pix e WhatsApp' : !j.pix_chave ? 'chave Pix' : 'WhatsApp'}: toque no ✏️ pra completar.</div>` : ''}`;
  if (s.tipo === 'casual') {
    const reg = j.final != null && !destrav.has(j.id);
    const sobra = j.final != null ? Math.round((j.final - f5(j.final)) * 100) / 100 : 0;
    const info = j.final != null && sobra > 0 ? `<div class="hint">Recebe ${brl0(f5(j.final))} · ${brl(sobra)} vai pro jackpot</div>` : '';
    h += pode ? `<div class="pact"><span style="font-weight:700;font-size:14.5px">Saiu com</span><input class="field num fin" inputmode="decimal" placeholder="R$ fichas no fim" value="${j.final == null ? '' : String(j.final).replace('.', ',')}" ${reg ? 'disabled' : ''} aria-label="Quanto ${esc(j.nome)} saiu">
        <button class="btn sm ${reg ? 'cinza' : 'yel'} press" data-a="${reg ? 'destrava' : 'final'}" aria-label="${reg ? 'Liberar pra editar' : 'Registrar fichas'}">OK</button></div>
        ${reg ? '<div class="regok">✓ As fichas desse jogador já foram registradas</div>' : ''}${info}`
      : `<div class="pact sec" style="margin-bottom:0">Saiu com: <b>${j.final == null ? '—' : brl0(j.final)}</b></div>${info}`;
  } else {
    const n = Math.max(s.jogadores.length, (s.premios || []).length);
    h += P ? `<div class="pact"><span style="font-weight:700;font-size:14.5px">Colocação</span><div class="posx">${Array.from({length: n}, (_, i) => `<button class="press ${j.posicao === i + 1 ? 'on' : ''}" data-p="${i + 1}">${i + 1}º</button>`).join('')}</div></div>`
      : `<div class="pact sec" style="margin-bottom:0">Colocação: <b>${j.posicao ? j.posicao + 'º' : '—'}</b></div>`;
  }
  return h + '</div>';
}

function valorSheet(titulo, texto, ok) {
  return new Promise(res => {
    abrir(`<h3>${titulo}</h3><p class="sec">${texto}</p><input class="field num" id="v-in" inputmode="decimal" placeholder="R$ 0,00"><button class="btn big1 press" id="v-ok">${ok}</button>`);
    setTimeout(() => $('#v-in').focus(), 300);
    $('#v-in').onkeydown = e => { if (e.key === 'Enter') $('#v-ok').click(); };
    $('#v-ok').onclick = () => { const v = num($('#v-in').value); if (!v || v <= 0) return toast('Digite um valor.'); fechar(); $('#scrim').onclick = fechar; res(v); };
    $('#scrim').onclick = () => { fechar(); $('#scrim').onclick = fechar; res(null); };
  });
}

function ligar(s, P) {
  const v = $('#v-sala');
  v.querySelectorAll('.fin').forEach(i => {
    i.onfocus = () => editando = true;
    i.onblur = () => setTimeout(() => editando = false, 300);
    i.onkeydown = e => { if (e.key === 'Enter') i.closest('.pact').querySelector('[data-a=final]').click(); };
  });
  v.querySelectorAll('.pcard').forEach(c => {
    const id = Number(c.dataset.j), j = s.jogadores.find(x => x.id === id);
    c.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'rebuy') { b.disabled = true; await acao('pm_rebuy', {p_jog: id, p_valor: s.rebuy}); toast(`Re-buy de ${brl0(s.rebuy)} pra ${j.nome}`); }
      if (a === 'custom') {
        const val = await valorSheet('Re-buy com outro valor', `Quanto ${esc(j.nome)} vai colocar? (o re-buy normal é ${brl0(s.rebuy)})`, 'Lançar re-buy');
        if (val) { await acao('pm_rebuy', {p_jog: id, p_valor: val}); toast(`Re-buy de ${brl0(val)} pra ${j.nome}`); }
      }
      if (a === 'desfaz') { b.disabled = true; await acao('pm_desfaz_rebuy', {p_jog: id}); toast('Último re-buy desfeito'); }
      if (a === 'edit') return contatoForm(j);
      if (a === 'tirar' && await confirmar('Tirar da mesa?', `${esc(j.nome)} sai da mesa e o que ele colocou some da conta.`, 'Tirar')) await acao('pm_tirar', {p_jog: id});
      if (a === 'destrava') { destrav.add(id); desenhar(); const i = $(`.pcard[data-j="${id}"] .fin`); if (i) { i.focus(); i.select(); } }
      if (a === 'final') {
        const val = num(c.querySelector('.fin').value);
        if (val == null || val < 0) return toast('Digite quanto saiu (pode ser 0).');
        editando = false; b.disabled = true; destrav.delete(id);
        await acao('pm_final', {p_jog: id, p_valor: val, p_posicao: null}); toast('Fichas registradas!');
      }
    });
    c.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const p = Number(b.dataset.p);
      acao('pm_final', {p_jog: id, p_valor: null, p_posicao: j.posicao === p ? null : p});
    });
  });
  // jackpot
  v.querySelectorAll('[data-jk]').forEach(b => b.onclick = () => {
    const tipo = b.dataset.jk;
    if (Number(s.jackpot) <= 0) return toast(ERR.vazio);
    const valor = tipo === 'royal' ? Number(s.jackpot) : Math.round(Number(s.jackpot) / 2 * 100) / 100;
    abrir(`<h3>${tipo === 'royal' ? '🌈 Straight Flush!' : '🔥 Quadra!'}</h3><p class="sec">Quem tirou? Leva <b>${brl(valor)}</b> (${tipo === 'royal' ? 'o jackpot inteiro' : 'metade do jackpot'}).</p>${tipo === 'quadra' ? `<p class="regra" style="margin-top:0">${REGRA}</p>` : '<p class="regra" style="margin-top:0">(Tem que ir ao Showdown e mostrar as cartas.)</p>'}
      <div>${s.jogadores.map(j => `<button class="row press" data-w="${j.id}"><div class="av" style="${avc(j.id)};width:40px;height:40px;font-size:17px">${esc(ini(j.nome))}</div><div class="nm"><b>${esc(j.nome)}</b></div><span class="btn sm yel">Foi ele</span></button>`).join('')}</div>`);
    $('#sheetIn').querySelectorAll('[data-w]').forEach(w => w.onclick = async () => {
      const id = Number(w.dataset.w), nome = s.jogadores.find(x => x.id === id).nome;
      if (!await confirmar('Confirmar jackpot?', `${esc(nome)} leva ${brl(valor)} do jackpot (${JK[tipo]}).`, 'Confirmar')) return;
      const r = await acao('pm_jackpot', {p_jog: id, p_tipo: tipo});
      if (!r.erro) { festa(); toast(`🎰 ${nome} levou ${brl(r.valor)}!`); }
    });
  });
  v.querySelectorAll('[data-undo]').forEach(b => b.onclick = async () => {
    if (await confirmar('Desfazer esse jackpot?', 'O valor volta pro jackpot.', 'Desfazer')) await acao('pm_jackpot_desfaz', {p_hit: Number(b.dataset.undo)});
  });
  const pr = $('#pr-ok');
  if (pr) {
    const lista = () => [...v.querySelectorAll('.pr')].map(i => num(i.value) || 0);
    $('#pr-mais').onclick = () => acao('pm_config', {p_buyin: null, p_premios: [...lista(), 0]});
    if ($('#pr-menos')) $('#pr-menos').onclick = () => acao('pm_config', {p_buyin: null, p_premios: lista().slice(0, -1)});
    v.querySelectorAll('.pr').forEach(i => { i.onfocus = () => editando = true; i.onblur = () => setTimeout(() => editando = false, 300); });
    pr.onclick = async () => {
      const l = lista(); if (l.reduce((a, b) => a + b, 0) !== 100) return toast(ERR.premios);
      editando = false; await acao('pm_config', {p_buyin: null, p_premios: l}); toast('Prêmios salvos!');
    };
  }
  if ($('#r-add')) $('#r-add').onclick = adicionar;
  if ($('#r-fim')) $('#r-fim').onclick = async () => {
    if (!estado(s).ok) return;
    if (!await confirmar('Encerrar a mesa?', 'O app arredonda cada um pro múltiplo de 5 (a sobra vai pro jackpot) e calcula quem paga quem. Se errar algo, dá pra reabrir.', 'Encerrar')) return;
    const r = await acao('pm_encerrar', {});
    if (r.erro === 'soma') toast(`Não bateu: entrou ${brl(r.entrou)} e saiu ${brl(r.saiu)}.`);
  };
  if ($('#r-sair')) $('#r-sair').onclick = async () => { if (await confirmar('Sair da mesa?', 'Seu buy-in sai da conta da mesa.', 'Sair')) { await call('pm_tirar', {p_codigo: atual, p_jog: s.eu}); ir('inicio'); } };
  if ($('#r-reabrir')) $('#r-reabrir').onclick = async () => { if (await confirmar('Reabrir a mesa?', 'O acerto some, a sobra sai do jackpot e dá pra corrigir os valores.', 'Reabrir')) await acao('pm_reabrir', {}); };
  v.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copiar(b.dataset.copy, 'Chave Pix copiada!'));
}

function acerto(s) {
  const a = s.acerto, J = Object.fromEntries(s.jogadores.map(j => [j.id, j])), P = s.pode;
  const cx = a.caixa;
  J[0] = {id: 0, nome: '🎰 Caixa do Jackpot' + (cx ? ` (${cx.nome})` : ''), pix_tipo: cx && cx.pix_tipo, pix_chave: cx && cx.pix_chave, whats: cx && cx.whats};
  const nome = id => (J[id] || {}).nome || '?';
  const pixBox = id => { const j = J[id] || {}; return j.pix_chave ? `<div class="pix"><div><small>Pix de ${esc(id === 0 && cx ? cx.nome : nome(id))} · ${PIX[j.pix_tipo] || ''}</small>${esc(j.pix_chave)}</div><button class="btn sm alt press" data-copy="${esc(j.pix_chave)}">Copiar</button></div>`
    : `<div class="pix"><div><small>Pix de ${esc(nome(id))}</small>${id === 0 ? 'Ninguém foi definido pra guardar o jackpot: combinem quem guarda.' : 'Sem chave Pix cadastrada: combinem na hora 😉'}</div></div>`; };
  const meu = a.resultado.find(r => r.id === s.eu);
  let h = '';
  if (meu) {
    const t = Number(meu.liq) + Number(meu.jackpot || 0);
    h += `<div class="check ${t >= 0 ? 'ok' : 'no'}"><em>${t > 0 ? '🤑' : t < 0 ? '😬' : '🤝'}</em><div>${meu.liq > 0 ? `Você ganhou <b>${brl(meu.liq)}</b>!` : meu.liq < 0 ? `Você perdeu <b>${brl(-meu.liq)}</b>.` : 'Você saiu no zero a zero.'}
      ${Number(meu.jackpot) > 0 ? `<br>🎰 E ainda levou <b>${brl(meu.jackpot)}</b> do jackpot!` : ''}</div></div>`;
  }
  h += `<h2>Resultado</h2><div class="podium">` + [...a.resultado].sort((x, y) => y.liq - x.liq).map((r, i) =>
    `<div class="res"><span class="n">${i + 1}</span><div class="av" style="${avc(r.id)};width:38px;height:38px;font-size:17px">${esc(ini(r.nome))}</div><div class="nm"><b>${esc(r.nome)}</b>
      <small>entrou ${brl0(r.entrou)} · saiu ${brl(r.saiu)}${r.recebe != null && Number(r.recebe) !== Number(r.saiu) ? ` → recebe ${brl0(r.recebe)}` : ''}</small></div>
      <span class="liq num ${cls(r.liq)}">${sinal(r.liq)}</span></div>`).join('') + '</div>';
  (a.hits || []).forEach(x => h += `<div class="hjack big">🎰 Jackpot (${x.tipo === 'royal' ? '100%' : '50%'}): ${esc(x.nome)} ${brl(x.valor)}</div>`);
  if (Number(a.sobra) > 0) h += `<div class="sec" style="margin-top:8px">🪙 Sobra dos quebrados que foi pro jackpot: <b>${brl(a.sobra)}</b></div>`;

  h += `<h2>Quem paga quem</h2>`;
  if (!a.pagamentos.length) h += '<div class="empty">🤝 Ninguém deve nada pra ninguém!</div>';
  const mine = a.pagamentos.filter(p => p.de === s.eu || p.para === s.eu), outros = a.pagamentos.filter(p => !(p.de === s.eu || p.para === s.eu));
  h += [...mine, ...outros].map(p => `<div class="pay ${p.de === s.eu ? 'mine' : ''}">
      <div class="flow"><span>${esc(nome(p.de))}${p.de === s.eu ? ' (você)' : ''}</span><span class="arrow">➜</span><span>${esc(nome(p.para))}${p.para === s.eu ? ' (você)' : ''}</span></div>
      <div class="amt num">${brl(p.valor)}</div>${p.de === s.eu ? '<small class="sec">Faça esse Pix:</small>' : ''}${a.donoNaMesa && p.para === a.dono ? '<small class="sec">Inclui a parte do jackpot, que fica com ele.</small>' : ''}${pixBox(p.para)}</div>`).join('');

  if (P && a.pagamentos.length) {
    const dev = {};
    a.pagamentos.forEach(p => (dev[p.de] = dev[p.de] || []).push(p));
    h += `<h2>Cobrar no Zap</h2><p class="sec">Um toque abre o WhatsApp de cada um com a mensagem pronta.</p><div class="zaps">` +
      Object.entries(dev).map(([id, ps]) => {
        id = Number(id); const j = J[id] || {}, total = ps.reduce((x, p) => x + Number(p.valor), 0);
        const quem = id === 0 && cx ? cx.nome : j.nome;
        const linhas = ps.map(p => { const q = J[p.para] || {}; const n = p.para === 0 ? 'o Jackpot' + (cx ? ` (fica com ${cx.nome})` : '') : q.nome;
          return q.pix_chave ? `• ${brl(p.valor)} para ${n}, chave Pix (${PIX[q.pix_tipo] || ''}): ${q.pix_chave}` : `• ${brl(p.valor)} para ${n}`; }).join('\n');
        const msg = id === 0 ? `Fala, ${quem}! 🎰 Acerto do Amigoons CA$H (${s.data} · ${s.arena}): saiu jackpot e você guarda o caixa. Faça ${ps.length > 1 ? 'os Pix' : 'o Pix'}:\n${linhas}\n\nValeu! 🔥`
          : `Fala, ${quem}! 🃏 Acerto do Amigoons CA$H (${s.data} · ${s.arena}): você ficou devendo ${brl(total)}.\n\nFaça ${ps.length > 1 ? 'os Pix' : 'o Pix'}:\n${linhas}\n\nValeu, até a próxima! 🔥`;
        const eu = id === s.eu || (id === 0 && cx && cx.id === s.eu);
        return `<div class="zap1"><div class="av" style="${avc(id)};width:40px;height:40px;font-size:17px">${id === 0 ? '🎰' : esc(ini(j.nome))}</div><div class="nm"><b>${esc(nome(id))}</b><small>deve ${brl(total)}${eu ? ' (é você)' : !j.whats ? ' · sem WhatsApp' : ''}</small></div>
          ${eu || !j.whats ? '' : `<a class="btn zap sm press" href="https://wa.me/${j.whats}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">💬 Mandar</a>`}</div>`;
      }).join('') + '</div>';
  }
  if (P) h += `<button class="btn ghost press" id="r-reabrir" style="width:100%;margin-top:14px">↩️ Reabrir pra corrigir</button>`;
  return h;
}

/* ---------- adicionar jogador (convidados salvos + quem já jogou com você) ---------- */
async function adicionar() {
  if (!sala) return;
  abrir(`<h3>Adicionar jogador</h3><div class="tabs" style="margin:8px 0 10px"><button class="on" data-t="ja">Já jogaram</button><button data-t="novo">＋ Pessoa nova</button></div><div id="addIn"><div class="empty">Carregando…</div></div>`);
  const tabs = document.querySelectorAll('#sheetIn .tabs button');
  tabs.forEach(b => b.onclick = () => { tabs.forEach(x => x.classList.toggle('on', x === b)); b.dataset.t === 'ja' ? lista() : contatoForm(null, true); });
  const r = await call('pm_contatos');
  const ja = new Set(sala.jogadores.map(j => j.id));
  const todos = Array.isArray(r) ? r : [];
  let busca = '';
  function lista() {
    const eu = !ja.has(sala.eu) ? [{id: sala.eu, nome: S.eu.nome + ' (você)', convidado: false, partidas: null, eu: true}] : [];
    const L = [...eu, ...todos.filter(c => !ja.has(c.id))].filter(c => c.nome.toLowerCase().includes(busca.toLowerCase()));
    $('#addIn').innerHTML = `<input class="field" id="a-busca" placeholder="🔎 Procurar pelo nome" value="${esc(busca)}">
      <div style="margin-top:10px">${L.length ? L.map(c => `<button class="row press" data-id="${c.id}"><div class="av" style="${avc(c.id)};width:40px;height:40px;font-size:17px">${esc(ini(c.nome))}</div>
        <div class="nm"><b>${esc(c.nome)}</b><small>${c.eu ? 'Entrar na mesa também' : c.convidado ? `Convidado${c.pix_chave ? ' · Pix ok' : ' · sem Pix'}${c.whats ? ' · Zap ok' : ''}` : 'Tem conta no app'}${c.partidas ? ` · ${c.partidas} partida${c.partidas > 1 ? 's' : ''}` : ''}</small></div><span class="btn sm yel">＋</span></button>`).join('')
        : `<div class="empty">${todos.length || busca ? 'Ninguém aqui com esse nome.' : 'Ninguém salvo ainda. Toque em "＋ Pessoa nova".'}</div>`}</div>`;
    const bi = $('#a-busca'); bi.oninput = () => { busca = bi.value; const pos = bi.selectionStart; lista(); const n = $('#a-busca'); n.focus(); n.setSelectionRange(pos, pos); };
    $('#addIn').querySelectorAll('[data-id]').forEach(b => b.onclick = async () => {
      b.disabled = true; const id = Number(b.dataset.id);
      const x = await call('pm_add_jogador', {p_codigo: atual, p_jog: id});
      if (x.erro) { b.disabled = false; return toast(ERR[x.erro] || 'Deu erro.'); }
      ja.add(id); toast('Entrou na mesa! 🃏'); lista(); puxar(true);
    });
  }
  lista();
}

function contatoForm(j, dentro) {
  const e = j || {};
  const html = `${dentro ? '' : `<h3>${j ? 'Editar jogador' : 'Pessoa nova'}</h3>`}<p class="sec" style="margin-top:4px">Fica salvo pra próximas partidas. Só você vê esses dados.</p>
    <label class="lb" for="c-nome">Nome</label><input class="field" id="c-nome" maxlength="30" value="${esc(e.nome || '')}" placeholder="Ex.: Primão">
    <label class="lb" for="c-whats">WhatsApp com DDD</label><input class="field" id="c-whats" inputmode="tel" value="${esc(e.whats ? e.whats.replace(/^55/, '') : '')}" placeholder="(11) 91234-5678">
    <label class="lb" for="c-tipo">Tipo da chave Pix</label><select class="field" id="c-tipo">${Object.entries(PIX).map(([k, v]) => `<option value="${k}" ${k === e.pix_tipo ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <label class="lb" for="c-chave">Chave Pix</label><input class="field" id="c-chave" maxlength="80" value="${esc(e.pix_chave || '')}" placeholder="Pra quando ele ganhar">
    <div class="hint">WhatsApp e Pix podem ficar pra depois, mas sem eles não dá pra cobrar no Zap nem mostrar a chave.</div>
    <button class="btn big1 press" id="c-ok">${j ? 'Salvar' : 'Adicionar na mesa'}</button><div class="err" id="c-err"></div>`;
  if (dentro) $('#addIn').innerHTML = html; else abrir(html);
  $('#c-ok').onclick = async () => {
    const b = $('#c-ok'); b.disabled = true;
    const d = {p_nome: $('#c-nome').value, p_whats: $('#c-whats').value, p_pix_tipo: $('#c-tipo').value, p_pix_chave: $('#c-chave').value};
    const r = j ? await call('pm_editar_contato', {p_id: j.id, ...d}) : await call('pm_novo_contato', {p_codigo: atual, ...d});
    b.disabled = false;
    if (r.erro) return $('#c-err').textContent = ERR[r.erro] || 'Deu erro.';
    toast(j ? 'Dados salvos!' : 'Entrou na mesa! 🃏'); puxar(true);
    if (j) fechar(); else { $('#c-nome').value = ''; $('#c-whats').value = ''; $('#c-chave').value = ''; $('#c-nome').focus(); }
  };
}

function festa() {
  const c = document.createElement('div'); c.className = 'confetti';
  const cores = ['#ffc21a', '#ff7a1a', '#ffe066', '#fff', '#ff9d2e'];
  for (let i = 0; i < 60; i++) { const k = document.createElement('i'); k.style.cssText = `left:${Math.random() * 100}%;background:${cores[i % 5]};animation-delay:${Math.random() * .6}s;animation-duration:${1.8 + Math.random() * 1.4}s`; c.appendChild(k); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3600);
}

/* ---------- começo ---------- */
const qs = new URLSearchParams(location.search).get('sala');
if (!S) { if (qs) { sessionStorage.setItem('pm_sala', qs.toUpperCase()); $('#sub').textContent = 'Crie sua conta pra entrar na mesa ' + qs.toUpperCase(); } ir('login'); }
else if (qs) entrarSala(qs.toUpperCase());
else ir('inicio');
document.addEventListener('visibilitychange', () => { if (!document.hidden && atual) puxar(true); });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  let rec = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!rec) { rec = true; location.reload(); } });
}
