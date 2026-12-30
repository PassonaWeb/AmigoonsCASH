// PokerMigos · app (Supabase RPC pm_*)
const SB = 'https://mwkuzgseuwqzezimbbqx.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_ENQJmrfZGQciQwgNVWsP3A_57xygm9C';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = v => (Number(v) < 0 ? '-' : '') + 'R$ ' + Math.abs(Number(v || 0)).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const brl0 = v => { const n0 = Number(v || 0), n = Math.abs(n0); return (n0 < 0 ? '-' : '') + 'R$ ' + n.toLocaleString('pt-BR', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}); };
const num = s => { s = String(s ?? '').trim().replace(/[^\d,.-]/g, ''); if (!s) return null; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); const n = Number(s); return isFinite(n) ? n : null; };
const ini = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
const COR = ['#ffc21a,#ff7a1a', '#ffe066,#ffb01a', '#ff9d2e,#ff5a1a', '#ffd27a,#ff8a3d', '#fff0a6,#ffc21a', '#ffb36b,#e8590c'];
const avc = id => `background:linear-gradient(135deg,${COR[id % COR.length]})`;
const PIX = {celular: 'Celular', cpf: 'CPF', email: 'E-mail', aleatoria: 'Chave aleatória', cnpj: 'CNPJ'};
const ERR = {
  nome: 'Coloque um nome com pelo menos 2 letras.', whats: 'Confira o WhatsApp (DDD + número).', pix: 'Confira a chave Pix.',
  pin: 'O PIN precisa ter de 4 a 6 números.', existe: 'Esse WhatsApp já tem conta. Toque em "Já tenho conta".',
  login: 'WhatsApp ou PIN não conferem.', sessao: 'Sua sessão expirou. Entre de novo.', codigo: 'Não achei sala com esse código.',
  encerrada: 'Essa sala já foi encerrada.', fora: 'Você não está nessa sala.', fechada: 'A sala já foi encerrada.',
  lider: 'Só quem criou a sala pode fazer isso.', valor: 'Valor inválido.', buyin: 'Coloque um buy-in válido.',
  faltam: 'Falta lançar quanto alguém saiu.', posicoes: 'Marque pelo menos quem ficou em 1º.', poucos: 'Precisa de pelo menos 2 jogadores.',
  lider_sai: 'Quem criou a sala não pode sair dela.', solo: 'Essa sala é só do líder: ele que lança tudo pelo celular dele.', contato: 'Não achei essa pessoa.', muitos: 'Você já tem muitos convidados salvos.', dados: 'Confira os dados.', rede: 'Sem conexão. Tente de novo.'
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
let atual = null, sala = null, poll = null;
function ir(v, cod) {
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
  $('#voltar').hidden = v !== 'sala';
  $('#eu').hidden = !S;
  if (S) { $('#eu').textContent = ini(S.eu.nome); $('#eu').setAttribute('style', avc(S.eu.id)); }
  clearInterval(poll); poll = null;
  if (v === 'inicio') { atual = null; history.replaceState(null, '', location.pathname); carregarMinhas(); }
  if (v === 'sala') { atual = cod; sala = null; $('#v-sala').innerHTML = '<div class="empty" style="margin-top:20px">Abrindo a sala…</div>'; history.replaceState(null, '', '?sala=' + cod); puxar(true); poll = setInterval(() => !document.hidden && puxar(), 3000); }
  window.scrollTo(0, 0);
}
$('#voltar').onclick = () => ir('inicio');

/* ---------- login ---------- */
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
  $('#f-novo').hidden = b.dataset.tab !== 'novo'; $('#f-volta').hidden = b.dataset.tab !== 'volta';
});
$('#n-tipo').onchange = () => {
  const ph = {celular: '(11) 91234-5678', cpf: '000.000.000-00', email: 'voce@email.com', aleatoria: 'xxxxxxxx-xxxx-...', cnpj: '00.000.000/0001-00'};
  $('#n-chave').placeholder = ph[$('#n-tipo').value];
  $('#n-chave').inputMode = ['celular', 'cpf', 'cnpj'].includes($('#n-tipo').value) ? 'numeric' : 'text';
};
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
async function depoisLogin() {
  const pend = sessionStorage.getItem('pm_sala');
  sessionStorage.removeItem('pm_sala');
  if (pend) return entrarSala(pend);
  ir('inicio');
}

/* ---------- perfil ---------- */
$('#eu').onclick = () => {
  const e = S.eu;
  abrir(`<h3>Meu perfil</h3>
    <div class="sec">WhatsApp: +${esc(e.whats)}</div>
    <label class="lb" for="p-nome">Nome</label><input class="field" id="p-nome" maxlength="30" value="${esc(e.nome)}">
    <label class="lb" for="p-tipo">Tipo da chave Pix</label>
    <select class="field" id="p-tipo">${Object.entries(PIX).map(([k, v]) => `<option value="${k}" ${k === e.pix_tipo ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <label class="lb" for="p-chave">Chave Pix</label><input class="field" id="p-chave" maxlength="80" value="${esc(e.pix_chave)}">
    <button class="btn big1 press" id="p-ok">Salvar</button>
    <div class="err" id="p-err"></div>
    <button class="btn ghost press" id="p-sair" style="width:100%;margin-top:4px">Sair da conta</button>`);
  $('#p-ok').onclick = async () => {
    const r = await call('pm_editar', {p_nome: $('#p-nome').value, p_pix_tipo: $('#p-tipo').value, p_pix_chave: $('#p-chave').value});
    if (r.erro) return $('#p-err').textContent = ERR[r.erro] || 'Deu erro.';
    S.eu = r.eu; salvar(); fechar(); toast('Perfil salvo!'); ir(atual ? 'sala' : 'inicio', atual);
  };
  $('#p-sair').onclick = async () => { if (await confirmar('Sair da conta?', 'Pra voltar, é só entrar com o WhatsApp e o PIN.', 'Sair')) { S = null; salvar(); ir('login'); } };
};

/* ---------- início ---------- */
async function carregarMinhas() {
  const el = $('#minhas'); el.innerHTML = '<div class="empty">Carregando…</div>';
  const r = await call('pm_minhas');
  if (!Array.isArray(r)) return el.innerHTML = `<div class="empty">${ERR[r.erro] || 'Não consegui carregar.'}</div>`;
  if (!r.length) return el.innerHTML = '<div class="empty">🃏<br>Nenhuma sala ainda. Crie uma ou entre com um código!</div>';
  el.innerHTML = r.map(s => {
    const d = new Date(s.criado).toLocaleDateString('pt-BR', {day: '2-digit', month: 'short'});
    const liq = s.liq == null ? '' : `<span class="liq num ${s.liq > 0 ? 'pos' : s.liq < 0 ? 'neg' : ''}">${s.liq > 0 ? '+' : ''}${brl0(s.liq)}</span>`;
    return `<button class="row press" data-c="${s.codigo}"><em>${s.tipo === 'torneio' ? '🏆' : '🃏'}</em><div><b>${esc(s.nome)} ${s.souLider ? '👑' : ''}</b>
      <small>${d} · ${s.jogadores} jogadores · buy-in ${brl0(s.buyin)}</small>
      <span class="chip ${s.status === 'aberta' ? 'ab' : 'en'}">${s.status === 'aberta' ? 'Rolando' : 'Encerrada'}</span> ${s.tipo === 'torneio' ? '<span class="chip tor">Torneio</span>' : ''} ${s.solo ? '<span class="chip en">📱 Solo</span>' : ''}</div>${liq}</button>`;
  }).join('');
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => ir('sala', b.dataset.c));
}
$('#b-qr').onclick = () => toast('Abra a câmera do celular e aponte pro QR da sala 📷');
$('#j-cod').oninput = e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
$('#j-cod').onkeydown = e => { if (e.key === 'Enter') $('#b-join').click(); };
$('#b-join').onclick = () => { const c = $('#j-cod').value.trim(); if (c.length < 5) return $('#e-join').textContent = 'O código tem 5 letras/números.'; entrarSala(c); };
async function entrarSala(c) {
  $('#e-join').textContent = '';
  const r = await call('pm_entrar_sala', {p_codigo: c});
  if (r.erro) { ir('inicio'); $('#e-join').textContent = ERR[r.erro] || 'Não deu pra entrar.'; return; }
  $('#j-cod').value = ''; ir('sala', r.codigo);
}
$('#b-criar').onclick = () => {
  let tipo = 'casual', solo = false;
  abrir(`<h3>Nova sala</h3><p class="sec">Você vira o líder: lança os buy-ins e encerra no fim.</p>
    <label class="lb">Como vai ser</label>
    <div class="seg" id="s-modo"><button class="press on" data-m="0"><b>👥 Com a galera</b><small>Cada um entra pelo celular com o QR</small></button>
      <button class="press" data-m="1"><b>📱 Só no meu celular</b><small>Você cadastra e lança tudo sozinho</small></button></div>
    <label class="tog" id="s-eu" hidden><input type="checkbox" id="s-eujoga" checked><span>Eu também vou jogar</span></label>
    <label class="lb" for="s-nome">Nome da sala</label><input class="field" id="s-nome" maxlength="40" placeholder="Ex.: Poker de quinta" value="Poker de hoje">
    <label class="lb">Tipo</label>
    <div class="seg" id="s-tipo"><button class="press on" data-t="casual"><b>🃏 Casual</b><small>Cada um sai com o que tiver de ficha</small></button>
      <button class="press" data-t="torneio"><b>🏆 Torneio</b><small>O pote vai pros colocados</small></button></div>
    <label class="lb" for="s-buy">Buy-in (R$)</label><input class="field" id="s-buy" inputmode="decimal" placeholder="50" value="50">
    <div class="hint">O rebuy usa o mesmo valor, e dá pra mudar depois.</div>
    <button class="btn big1 press" id="s-ok">Criar sala</button><div class="err" id="s-err"></div>`);
  document.querySelectorAll('#s-tipo button').forEach(b => b.onclick = () => { tipo = b.dataset.t; document.querySelectorAll('#s-tipo button').forEach(x => x.classList.toggle('on', x === b)); });
  document.querySelectorAll('#s-modo button').forEach(b => b.onclick = () => { solo = b.dataset.m === '1'; $('#s-eu').hidden = !solo; document.querySelectorAll('#s-modo button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#s-ok').onclick = async () => {
    const buy = num($('#s-buy').value);
    const r = await call('pm_criar_sala', {p_nome: $('#s-nome').value, p_tipo: tipo, p_buyin: buy, p_solo: solo, p_eu_joga: $('#s-eujoga').checked});
    if (r.erro) return $('#s-err').textContent = ERR[r.erro] || 'Deu erro.';
    fechar(); ir('sala', r.codigo); if (solo) setTimeout(adicionar, 700);
  };
};

/* ---------- sala ---------- */
let editando = false;
async function puxar(forcar) {
  if (!atual) return;
  if (editando && !forcar) return; // não atrapalha quem está digitando
  const cod = atual;
  const r = await call('pm_sala', {p_codigo: cod});
  if (cod !== atual) return;
  if (r.erro) { if (r.erro !== 'rede') { toast(ERR[r.erro] || 'Não consegui abrir a sala.'); ir('inicio'); } return; }
  if (!forcar && sala && sala.versao === r.versao) return;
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

function desenhar() {
  const s = sala, L = s.souLider, aberta = s.status === 'aberta';
  const link = location.origin + location.pathname + '?sala=' + s.codigo;
  const tot = s.jogadores.reduce((a, j) => a + Number(j.entrou), 0);
  const saiu = s.jogadores.reduce((a, j) => a + Number(j.final || 0), 0);
  let h = s.solo ? `<div class="codebox solo"><div class="qr" style="font-size:52px">📱</div><div class="info"><small>Sala solo</small><div class="code" style="font-size:27px;letter-spacing:.02em">Só você mexe</div>
      <div style="font-size:14px;font-weight:600;color:#fff8ef">${L ? 'Você cadastra a galera e lança tudo daqui.' : 'Quem lança tudo é o líder. Aqui você só acompanha.'}</div></div></div>` : `<div class="codebox"><div class="qr" id="qr" aria-label="QR Code da sala"></div><div class="info"><small>Código da sala</small><div class="code">${s.codigo}</div>
      <div class="acts"><button class="btn press" id="r-cop">📋 Copiar</button><button class="btn press" id="r-share">📤 Convidar</button></div></div></div>`;
  h += `
    <div class="rname">${esc(s.nome)} ${s.tipo === 'torneio' ? '<span class="chip tor">Torneio</span>' : '<span class="chip ab">Casual</span>'}
      ${aberta ? '<span class="live"><i></i>ao vivo</span>' : '<span class="chip en">Encerrada</span>'}</div>
    <div class="stat"><div class="gold"><small>Pote</small><b class="num">${brl0(tot)}</b></div><div><small>Jogadores</small><b class="num">${s.jogadores.length}</b></div><div><small>Buy-in</small><b class="num">${brl0(s.buyin)}</b></div></div>`;

  if (aberta) {
    if (s.tipo === 'torneio') {
      const pr = s.premios || [];
      h += `<div class="box"><b>🏆 Prêmios (% do pote)</b><div class="sec" style="margin:2px 0 8px">${pr.map((p, i) => `${i + 1}º ${p}% = ${brl0(tot * p / 100)}`).join(' · ')}</div>
        ${L ? `<div class="premios">${pr.map((p, i) => `<input class="field num pr" inputmode="numeric" value="${p}" aria-label="${i + 1}º lugar">`).join('')}
          <button class="minus press" id="pr-mais" aria-label="Mais um prêmio">+</button>${pr.length > 1 ? '<button class="minus press" id="pr-menos" aria-label="Menos um prêmio">−</button>' : ''}
          <button class="btn sm press" id="pr-ok">Salvar</button></div><div class="hint">Tem que somar 100%.</div>` : ''}</div>`;
    }
    h += `<h2>Na mesa</h2>`;
    if (!s.jogadores.length) h += '<div class="empty">Ninguém na mesa ainda.</div>';
    h += s.jogadores.map(j => cardJog(j, s, L)).join('');
    if (L) h += `<button class="btn big1 ghost press" id="r-add" style="margin-top:4px">＋ Adicionar jogador</button>`;
    if (s.tipo === 'casual') {
      const falta = s.jogadores.filter(j => j.final == null).length, dif = Math.round((saiu - tot) * 100) / 100;
      h += falta ? `<div class="check no"><em>✍️</em><div>Falta lançar quanto ${falta === 1 ? '1 pessoa saiu' : falta + ' pessoas saíram'}.<br><small>Entrou ${brl0(tot)} · saiu ${brl0(saiu)}</small></div></div>`
        : Math.abs(dif) < .01 ? `<div class="check ok"><em>✅</em><div>Bateu! Entrou ${brl0(tot)} e saiu ${brl0(saiu)}.</div></div>`
        : `<div class="check no"><em>⚠️</em><div>Não bateu: entrou ${brl0(tot)}, saiu ${brl0(saiu)} (${dif > 0 ? 'sobrando' : 'faltando'} ${brl0(Math.abs(dif))}).</div></div>`;
    }
    h += L ? `<div class="bottombar"><button class="btn big1 yel press" id="r-fim">🏁 Encerrar e calcular</button></div>`
      : `<div class="box sec" style="text-align:center">O líder encerra a sala no fim. Aí aparece aqui quem paga quem 💸</div>
         ${s.solo ? '' : '<button class="btn ghost press" id="r-sair" style="width:100%;margin-top:10px">Sair da sala</button>'}`;
  } else h += acerto(s);

  h += `<div class="foot">PokerMigos · Passo na Web</div>`;
  $('#v-sala').innerHTML = h;

  // QR
  if (!s.solo) {
  $('#qr').innerHTML = qrSvg(link);
  $('#qr').onclick = () => abrir(`<h3>Entra aí!</h3><p class="sec">Aponte a câmera pra entrar na sala ${s.codigo}.</p><div style="background:#fff;border-radius:20px;padding:16px;display:grid;place-items:center"><div style="width:min(70vw,280px)">${qrSvg(link)}</div></div>`);
  $('#r-cop').onclick = () => copiar(s.codigo, 'Código copiado!');
  $('#r-share').onclick = async () => {
    const t = `Bora pro poker! 🃏 Entra na sala "${s.nome}" do PokerMigos: ${link} (código ${s.codigo})`;
    if (navigator.share) { try { await navigator.share({title: 'PokerMigos', text: t}); } catch (e) {} }
    else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
  };
  }
  ligar(s, L);
}

function qrSvg(t) {
  try { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({cellSize: 4, margin: 0, scalable: true}).replace(/fill="black"/g, 'fill="#3a1c06"'); }
  catch (e) { return '<span style="color:#3a1c06;font-weight:800;font-size:13px">QR indisponível</span>'; }
}

function cardJog(j, s, L) {
  const eu = j.id === s.eu, pode = L || (eu && !s.solo), rb = Math.max(0, j.entradas - 1);
  const lider = j.id === s.lider ? ' 👑' : '';
  let h = `<div class="pcard ${eu ? 'eu' : ''}" data-j="${j.id}"><div class="ptop"><div class="av" style="${avc(j.id)}">${esc(ini(j.nome))}</div>
    <div class="nm"><b>${esc(j.nome)}${lider}${eu ? ' <small>(você)</small>' : ''}${j.convidado ? ' <span class="chip en">convidado</span>' : ''}</b><small>${j.entradas} buy-in${j.entradas === 1 ? '' : 's'}${rb ? ` (${rb} rebuy${rb > 1 ? 's' : ''})` : ''}</small></div>
    <div class="val"><small>Entrou</small><b class="num">${brl0(j.entrou)}</b></div></div>`;
  if (pode) h += `<div class="pact"><button class="btn sm press" data-a="rebuy">＋ Rebuy ${brl0(s.buyin)}</button>${j.entradas > 0 ? '<button class="minus press" data-a="desfaz" aria-label="Desfazer um buy-in">−</button>' : ''}
    ${j.meu ? '<button class="btn sm ghost press" data-a="edit" aria-label="Editar dados">✏️</button>' : ''}
    ${L && (s.solo || (!eu && j.id !== s.lider)) ? '<button class="btn sm ghost press" data-a="tirar">Tirar</button>' : ''}</div>
    ${j.meu && L && (!j.pix_chave || !j.whats) ? `<div class="hint">⚠️ Sem ${!j.pix_chave && !j.whats ? 'Pix e WhatsApp' : !j.pix_chave ? 'chave Pix' : 'WhatsApp'}: toque no ✏️ pra completar.</div>` : ''}`;
  if (s.tipo === 'casual') {
    h += pode ? `<div class="pact"><span style="font-weight:700;font-size:14.5px">Saiu com</span><input class="field num fin" inputmode="decimal" placeholder="R$ fichas no fim" value="${j.final == null ? '' : String(j.final).replace('.', ',')}" aria-label="Quanto ${esc(j.nome)} saiu"><button class="btn sm yel press" data-a="final">OK</button></div>`
      : `<div class="pact sec" style="margin-bottom:0">Saiu com: <b>${j.final == null ? '—' : brl0(j.final)}</b></div>`;
  } else {
    const n = Math.max(s.jogadores.length, (s.premios || []).length);
    h += L ? `<div class="pact"><span style="font-weight:700;font-size:14.5px">Colocação</span><div class="posx">${Array.from({length: Math.min(n, 9)}, (_, i) => `<button class="press ${j.posicao === i + 1 ? 'on' : ''}" data-p="${i + 1}">${i + 1}º</button>`).join('')}</div></div>`
      : `<div class="pact sec" style="margin-bottom:0">Colocação: <b>${j.posicao ? j.posicao + 'º' : '—'}</b></div>`;
  }
  return h + '</div>';
}

function ligar(s, L) {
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
      if (a === 'rebuy') { b.disabled = true; await acao('pm_entrada', {p_jog: id, p_valor: s.buyin}); toast(`Rebuy de ${brl0(s.buyin)} pra ${j.nome}`); }
      if (a === 'desfaz') { b.disabled = true; await acao('pm_entrada', {p_jog: id, p_valor: -s.buyin}); }
      if (a === 'edit') return contatoForm(j);
      if (a === 'tirar' && await confirmar('Tirar da sala?', `${esc(j.nome)} sai da mesa e o que ele colocou some da conta.`, 'Tirar')) await acao('pm_tirar', {p_jog: id});
      if (a === 'final') {
        const val = num(c.querySelector('.fin').value);
        if (val == null || val < 0) return toast('Digite quanto saiu (pode ser 0).');
        editando = false; b.disabled = true; await acao('pm_final', {p_jog: id, p_valor: val, p_posicao: null}); toast('Lançado!');
      }
    });
    c.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const p = Number(b.dataset.p);
      acao('pm_final', {p_jog: id, p_valor: null, p_posicao: j.posicao === p ? null : p});
    });
  });
  const pr = $('#pr-ok');
  if (pr) {
    const lista = () => [...v.querySelectorAll('.pr')].map(i => num(i.value) || 0);
    $('#pr-mais').onclick = () => acao('pm_config', {p_buyin: null, p_premios: [...lista(), 0]});
    if ($('#pr-menos')) $('#pr-menos').onclick = () => acao('pm_config', {p_buyin: null, p_premios: lista().slice(0, -1)});
    v.querySelectorAll('.pr').forEach(i => { i.onfocus = () => editando = true; i.onblur = () => setTimeout(() => editando = false, 300); });
    pr.onclick = async () => {
      const l = lista(); if (l.reduce((a, b) => a + b, 0) !== 100) return toast('Os prêmios têm que somar 100%.');
      editando = false; await acao('pm_config', {p_buyin: null, p_premios: l}); toast('Prêmios salvos!');
    };
  }
  if ($('#r-add')) $('#r-add').onclick = adicionar;
  if ($('#r-fim')) $('#r-fim').onclick = async () => {
    if (s.tipo === 'torneio') {
      const pr = s.premios || [], t = pr.reduce((a, b) => a + b, 0);
      if (t !== 100) return toast('Os prêmios têm que somar 100%.');
    }
    if (!await confirmar('Encerrar a sala?', 'O app calcula quem paga quem e mostra as chaves Pix. Se errar algo, dá pra reabrir.', 'Encerrar')) return;
    const r = await acao('pm_encerrar', {});
    if (r.erro === 'soma') toast(`Não bateu: entrou ${brl0(r.entrou)} e saiu ${brl0(r.saiu)}.`);
  };
  if ($('#r-sair')) $('#r-sair').onclick = async () => { if (await confirmar('Sair da sala?', 'Seu buy-in sai da conta da mesa.', 'Sair')) { await call('pm_tirar', {p_codigo: atual, p_jog: s.eu}); ir('inicio'); } };
  if ($('#r-reabrir')) $('#r-reabrir').onclick = async () => { if (await confirmar('Reabrir a sala?', 'O acerto some e dá pra corrigir os valores.', 'Reabrir')) await acao('pm_reabrir', {}); };
  v.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copiar(b.dataset.copy, 'Chave Pix copiada!'));
}

function acerto(s) {
  const a = s.acerto, J = Object.fromEntries(s.jogadores.map(j => [j.id, j])), L = s.souLider;
  const nome = id => (J[id] || {}).nome || '?';
  const pixBox = id => { const j = J[id] || {}; return j.pix_chave ? `<div class="pix"><div><small>Pix de ${esc(nome(id))} · ${PIX[j.pix_tipo] || ''}</small>${esc(j.pix_chave)}</div><button class="btn sm alt press" data-copy="${esc(j.pix_chave)}">Copiar</button></div>`
    : `<div class="pix"><div><small>Pix de ${esc(nome(id))}</small>Sem chave Pix cadastrada: combinem na hora 😉</div></div>`; };
  const meu = a.resultado.find(r => r.id === s.eu);
  let h = '';
  if (meu) h += `<div class="check ${meu.liq >= 0 ? 'ok' : 'no'}"><em>${meu.liq > 0 ? '🤑' : meu.liq < 0 ? '😬' : '🤝'}</em><div>${meu.liq > 0 ? `Você ganhou <b>${brl(meu.liq)}</b>!` : meu.liq < 0 ? `Você perdeu <b>${brl(-meu.liq)}</b>.` : 'Você saiu no zero a zero.'}</div></div>`;

  h += `<h2>Resultado</h2><div class="podium">` + [...a.resultado].sort((x, y) => y.liq - x.liq).map((r, i) =>
    `<div class="res"><span class="n">${i + 1}</span><div class="av" style="${avc(r.id)};width:38px;height:38px;font-size:17px">${esc(ini(r.nome))}</div><div class="nm"><b>${esc(r.nome)}</b><small>entrou ${brl0(r.entrou)} · saiu ${brl0(r.saiu)}</small></div>
      <span class="liq num ${r.liq > 0 ? 'pos' : r.liq < 0 ? 'neg' : ''}">${r.liq > 0 ? '+' : ''}${brl0(r.liq)}</span></div>`).join('') + '</div>';

  h += `<h2>Quem paga quem</h2>`;
  if (!a.pagamentos.length) h += '<div class="empty">🤝 Ninguém deve nada pra ninguém!</div>';
  const mine = a.pagamentos.filter(p => p.de === s.eu || p.para === s.eu), outros = a.pagamentos.filter(p => !(p.de === s.eu || p.para === s.eu));
  h += [...mine, ...outros].map(p => `<div class="pay ${p.de === s.eu ? 'mine' : ''}">
      <div class="flow"><span>${esc(nome(p.de))}${p.de === s.eu ? ' (você)' : ''}</span><span class="arrow">➜</span><span>${esc(nome(p.para))}${p.para === s.eu ? ' (você)' : ''}</span></div>
      <div class="amt num">${brl(p.valor)}</div>${p.de === s.eu ? '<small class="sec">Faça esse Pix:</small>' : ''}${pixBox(p.para)}</div>`).join('');

  if (L && a.pagamentos.length) {
    const dev = {};
    a.pagamentos.forEach(p => (dev[p.de] = dev[p.de] || []).push(p));
    h += `<h2>Cobrar no Zap</h2><p class="sec">Um toque abre o WhatsApp de cada um com a mensagem pronta.</p><div class="zaps">` +
      Object.entries(dev).map(([id, ps]) => {
        id = Number(id); const j = J[id] || {}, total = ps.reduce((x, p) => x + Number(p.valor), 0);
        const linhas = ps.map(p => { const q = J[p.para] || {}; return q.pix_chave ? `• ${brl(p.valor)} para ${q.nome}, chave Pix (${PIX[q.pix_tipo] || ''}): ${q.pix_chave}` : `• ${brl(p.valor)} para ${q.nome}`; }).join('\n');
        const msg = `Fala, ${j.nome}! 🃏 Acerto do PokerMigos (sala "${s.nome}"): você ficou devendo ${brl(total)}.\n\nFaça ${ps.length > 1 ? 'os Pix' : 'o Pix'}:\n${linhas}\n\nValeu, até a próxima! 🔥`;
        const eu = id === s.eu;
        return `<div class="zap1"><div class="av" style="${avc(id)};width:40px;height:40px;font-size:17px">${esc(ini(j.nome))}</div><div class="nm"><b>${esc(j.nome)}</b><small>deve ${brl(total)}${eu ? ' (é você)' : !j.whats ? ' · sem WhatsApp' : ''}</small></div>
          ${eu || !j.whats ? '' : `<a class="btn zap sm press" href="https://wa.me/${j.whats}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">💬 Mandar</a>`}</div>`;
      }).join('') + '</div>';
  }
  if (L) h += `<button class="btn ghost press" id="r-reabrir" style="width:100%;margin-top:14px">↩️ Reabrir pra corrigir</button>`;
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
    <label class="lb" for="c-nome">Nome</label><input class="field" id="c-nome" maxlength="30" value="${esc(e.nome || '')}" placeholder="Ex.: Tio Carlos">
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
if (!S) { if (qs) { sessionStorage.setItem('pm_sala', qs.toUpperCase()); $('#sub').textContent = 'Crie sua conta pra entrar na sala ' + qs.toUpperCase(); } ir('login'); }
else if (qs) entrarSala(qs.toUpperCase());
else ir('inicio');
document.addEventListener('visibilitychange', () => { if (!document.hidden && atual) puxar(true); });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  let rec = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!rec) { rec = true; location.reload(); } });
}
