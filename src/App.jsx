import { useState, useCallback, useRef, useEffect } from "react";

// ═══════════════════════════════════════════════════════════
//  MENSAGENS CHECKLIST S&A
// ═══════════════════════════════════════════════════════════
const MSGS = [
  { id: "chk1", tag: "Checklist da Campanha", icon: "📋", template: "Local: {local}\nInício: {data_inicio}\nTérmino: {data_fim}\n\nBoa tarde, {nome}.\n\nPor favor, confirme as informações abaixo:\n\n{dia_semana}:\n\nAs doses já estão em sua posse? Qual a quantidade?\nOs insumos foram recebidos?\nO veículo está em ordem?", fields: ["local", "data_inicio", "data_fim", "dia_semana"] },
  { id: "chk2", tag: "Confirmação de Presença", icon: "✅", template: "Olá, tudo bem? Entramos em contato para confirmar a sua participação na campanha de {dia_semana}. Podemos contar com a sua presença?", fields: ["dia_semana"] },
  { id: "chk3", tag: "Agradecimento", icon: "💚", template: "Agradecemos pela confirmação. Desejamos uma excelente campanha! Em caso de dúvidas durante a ação, entre em contato com a equipe de monitoramento.", fields: [] },
  { id: "chk4", tag: "Doses — Confirmar", icon: "💉", template: "Olá, tudo bem? 💚 Estamos passando para confirmar a sua presença na campanha de {dia_semana}. Você vai participar?", fields: ["dia_semana"] },
  { id: "chk5", tag: "Doses — Obrigada", icon: "💙", template: "Obrigada por confirmar sua participação. Desejamos uma boa campanha, qualquer dúvida durante a campanha, entre em contato com monitoramento. 💙", fields: [] },
];

// ═══════════════════════════════════════════════════════════
//  ENGINE DE VARIAÇÃO
// ═══════════════════════════════════════════════════════════
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const GREET = ["Olá", "Bom dia", "Boa tarde", "Boa noite"];
const SYN = {
  "boa tarde": GREET, "olá": GREET,
  "tudo bem\\?": ["tudo bem?", "como vai?", "como está?", "esperamos que esteja bem."],
  "por favor, confirme as informações abaixo": ["Por favor, confirme as informações abaixo:", "Solicitamos a confirmação dos itens a seguir:", "Gentileza responder ao checklist abaixo:", "Pedimos que confirme os pontos abaixo:"],
  "as doses já estão em sua posse\\? qual a quantidade\\?": ["As doses já estão em sua posse? Qual a quantidade?", "As doses foram recebidas? Quantas unidades?", "Já está com as doses? Informe a quantidade, por favor.", "Doses já disponíveis? Qual o quantitativo?"],
  "os insumos foram recebidos\\?": ["Os insumos foram recebidos?", "Os insumos estão em ordem?", "Os insumos foram conferidos?", "Tudo certo com os insumos?"],
  "o veículo está em ordem\\?": ["O veículo está em ordem?", "O transporte está confirmado?", "O veículo está pronto?", "Tudo certo com o transporte?"],
  "entramos em contato para confirmar": ["Entramos em contato para confirmar", "Gostaríamos de confirmar", "Viemos confirmar", "Precisamos confirmar"],
  "a sua participação na campanha de": ["a sua participação na campanha de", "a sua presença na campanha de", "se poderá participar da campanha de", "a sua disponibilidade para a campanha de"],
  "podemos contar com a sua presença\\?": ["Podemos contar com a sua presença?", "Confirma a sua participação?", "Poderá participar?", "Podemos confirmar a sua presença?"],
  "agradecemos pela confirmação": ["Agradecemos pela confirmação.", "Obrigada por confirmar.", "Confirmação recebida. Agradecemos!", "Obrigada pela confirmação."],
  "desejamos uma excelente campanha": ["Desejamos uma excelente campanha!", "Desejamos muito sucesso!", "Esperamos que tudo corra bem!", "Que a campanha seja um sucesso!"],
  "em caso de dúvidas durante a ação": ["Em caso de dúvidas durante a ação", "Caso surja alguma dúvida", "Havendo qualquer necessidade", "Se precisar de suporte"],
  "entre em contato com a equipe de monitoramento": ["entre em contato com a equipe de monitoramento.", "acione a equipe de monitoramento.", "procure a equipe de monitoramento."],
  "estamos passando para confirmar": ["Estamos passando para confirmar", "Entramos em contato para confirmar", "Viemos confirmar", "Gostaríamos de confirmar"],
  "você vai participar\\?": ["Você vai participar?", "Podemos contar com você?", "Confirma sua presença?", "Poderá participar?"],
  "obrigada por confirmar sua participação": ["Obrigada por confirmar sua participação.", "Agradecemos pela confirmação.", "Confirmação recebida, obrigada!"],
  "desejamos uma boa campanha": ["Desejamos uma boa campanha", "Desejamos uma excelente campanha", "Desejamos muito sucesso"],
  "qualquer dúvida durante a campanha": ["qualquer dúvida durante a campanha", "caso surja alguma dúvida", "havendo qualquer necessidade"],
  "entre em contato com monitoramento": ["entre em contato com monitoramento.", "acione o monitoramento.", "procure a equipe de monitoramento."],
};
function applySyn(t) { let r = t; const k = shuf(Object.keys(SYN)); let s = 0; for (const x of k) { if (s >= 4) break; try { const rx = new RegExp(x, "i"); if (rx.test(r)) { r = r.replace(rx, pick(SYN[x])); s++; } } catch (e) {} } return r; }
function vG(t) { return /^(Olá|Bom dia|Boa tarde|Boa noite)/i.test(t) ? t.replace(/^(Olá|Bom dia|Boa tarde|Boa noite)/i, pick(GREET)) : t; }
function vP(t) { return t.replace(/!!+/g, "!").replace(/\?\?+/g, "?"); }
function gerar(tpl, f) { let v = tpl; for (const [k, val] of Object.entries(f)) v = v.replace(new RegExp("\\{" + k + "\\}", "gi"), val || `{${k}}`); const tx = shuf([vG, applySyn, applySyn, vP]); for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) v = tx[i](v); return v.replace(/  +/g, " ").replace(/ ,/g, ",").replace(/ \./g, ".").replace(/\n /g, "\n").replace(/\n{3,}/g, "\n\n").replace(/\.\./g, ".").trim(); }
function uid() { const c = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"; let r = ""; for (let i = 0; i < 5; i++) r += c[Math.floor(Math.random() * c.length)]; return r; }
function fmt(ts) { return ts ? new Date(ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—"; }

// ═══════════════════════════════════════════════════════════
//  DADOS INICIAIS
// ═══════════════════════════════════════════════════════════
const CC = {
  1: { bg: "#FF6B6B", lt: "rgba(255,107,107,0.12)", bd: "rgba(255,107,107,0.3)" },
  2: { bg: "#4ECDC4", lt: "rgba(78,205,196,0.12)", bd: "rgba(78,205,196,0.3)" },
  3: { bg: "#FFE66D", lt: "rgba(255,230,109,0.12)", bd: "rgba(255,230,109,0.3)" },
  4: { bg: "#A8E6CF", lt: "rgba(168,230,207,0.12)", bd: "rgba(168,230,207,0.3)" },
  5: { bg: "#DDA0DD", lt: "rgba(221,160,221,0.12)", bd: "rgba(221,160,221,0.3)" },
  6: { bg: "#87CEEB", lt: "rgba(135,206,235,0.12)", bd: "rgba(135,206,235,0.3)" },
};
const FM = { local: { l: "Local", p: "BTG Pactual — SP" }, data_inicio: { l: "Início", p: "16/04/2026, 08:00" }, data_fim: { l: "Término", p: "16/04/2026, 15:30" }, dia_semana: { l: "Dia + Data", p: "QUARTA-FEIRA 16/04" } };

// Cada dispositivo tem sua instância na API
const DISPS_INIT = [
  { id: 1, nome: "Cel 01", instancia: "celula1_disp01", cel: 1, ativo: true, ult: null, tot: 0 },
  { id: 2, nome: "Cel 02", instancia: "celula1_disp02", cel: 1, ativo: true, ult: null, tot: 0 },
  { id: 3, nome: "Cel 03", instancia: "celula2_disp01", cel: 2, ativo: true, ult: null, tot: 0 },
  { id: 4, nome: "Cel 04", instancia: "celula2_disp02", cel: 2, ativo: true, ult: null, tot: 0 },
  { id: 5, nome: "Cel 05", instancia: "celula3_disp01", cel: 3, ativo: true, ult: null, tot: 0 },
  { id: 6, nome: "Cel 06", instancia: "celula3_disp02", cel: 3, ativo: true, ult: null, tot: 0 },
  { id: 7, nome: "Cel 07", instancia: "celula4_disp01", cel: 4, ativo: true, ult: null, tot: 0 },
  { id: 8, nome: "Cel 08", instancia: "celula4_disp02", cel: 4, ativo: true, ult: null, tot: 0 },
  { id: 9, nome: "Cel 09", instancia: "celula5_disp01", cel: 5, ativo: true, ult: null, tot: 0 },
  { id: 10, nome: "Cel 10", instancia: "celula6_disp01", cel: 6, ativo: true, ult: null, tot: 0 },
];

const CONTATOS_INIT = [
  { id: 1, nome: "João Silva", tel: "5511999000001", cel: 1 },
  { id: 2, nome: "Maria Souza", tel: "5511999000002", cel: 1 },
  { id: 3, nome: "Carlos Lima", tel: "5511999000003", cel: 2 },
  { id: 4, nome: "Ana Costa", tel: "5511999000004", cel: 2 },
  { id: 5, nome: "Pedro Rocha", tel: "5511999000005", cel: 3 },
  { id: 6, nome: "Fernanda Alves", tel: "5511999000006", cel: 3 },
  { id: 7, nome: "Lucas Mendes", tel: "5511999000007", cel: 4 },
  { id: 8, nome: "Juliana Santos", tel: "5511999000008", cel: 5 },
  { id: 9, nome: "Roberto Dias", tel: "5511999000009", cel: 6 },
];

// ═══════════════════════════════════════════════════════════
//  API CONFIGS
// ═══════════════════════════════════════════════════════════
const API_PRESETS = {
  evolution: { label: "Evolution API", url: "http://localhost:8080", pathTemplate: "/message/sendText/{instancia}", method: "POST", bodyTemplate: '{"number":"{numero}","text":"{mensagem}"}', headers: '{"Content-Type":"application/json","apikey":"{apikey}"}' },
  zapi: { label: "Z-API", url: "https://api.z-api.io", pathTemplate: "/instances/{instancia}/token/{apikey}/send-text", method: "POST", bodyTemplate: '{"phone":"{numero}","message":"{mensagem}"}', headers: '{"Content-Type":"application/json"}' },
  custom: { label: "Personalizado", url: "", pathTemplate: "", method: "POST", bodyTemplate: "", headers: '{"Content-Type":"application/json"}' },
};

// ═══════════════════════════════════════════════════════════
export default function App() {
  const [tab, setTab] = useState("disparar");
  const [disps, setDisps] = useState(DISPS_INIT);
  const [contatos, setContatos] = useState(CONTATOS_INIT);
  const [cdMin, setCdMin] = useState(30);
  const [intMin, setIntMin] = useState(10);
  const [intMax, setIntMax] = useState(45);

  const [msgSel, setMsgSel] = useState("chk1");
  const [celSel, setCelSel] = useState(0);
  const [fv, setFv] = useState({});

  // API config
  const [apiPreset, setApiPreset] = useState("evolution");
  const [apiUrl, setApiUrl] = useState(API_PRESETS.evolution.url);
  const [apiPath, setApiPath] = useState(API_PRESETS.evolution.pathTemplate);
  const [apiBody, setApiBody] = useState(API_PRESETS.evolution.bodyTemplate);
  const [apiHeaders, setApiHeaders] = useState(API_PRESETS.evolution.headers);
  const [apiKey, setApiKey] = useState("");
  const [modoTeste, setModoTeste] = useState(true);

  const [fila, setFila] = useState([]);
  const [rodando, setRodando] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [log, setLog] = useState([]);

  const [novoContato, setNovoContato] = useState({ nome: "", tel: "", cel: 1 });
  const [showAdd, setShowAdd] = useState(false);
  const [showAddDisp, setShowAddDisp] = useState(false);
  const [novoDisp, setNovoDisp] = useState({ nome: "", instancia: "", cel: 1 });
  const [editDisp, setEditDisp] = useState(null);
  const [editF, setEditF] = useState({});

  const cdTimerRef = useRef(null);
  const msg = MSGS.find(m => m.id === msgSel);

  // Algoritmo 2: dispositivo da célula com cooldown + balanceamento
  const selDisp = useCallback((celId) => {
    const now = Date.now(), ms = cdMin * 60000;
    const pool = disps.filter(d => d.ativo && d.cel === celId && (!d.ult || (now - d.ult) >= ms));
    if (!pool.length) return null;
    const mx = Math.max(...pool.map(d => d.tot), 1);
    const w = pool.map(d => mx - d.tot + 1), s = w.reduce((a, b) => a + b, 0);
    let r = Math.random() * s;
    for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; }
    return pool[pool.length - 1];
  }, [disps, cdMin]);

  // Montar fila
  const montarFila = useCallback(() => {
    if (!msg) return;
    const lista = celSel === 0 ? contatos : contatos.filter(c => c.cel === celSel);
    const items = lista.map(ct => {
      const d = selDisp(ct.cel);
      const texto = gerar(msg.template, { ...fv, nome: ct.nome });
      return { id: uid(), contato: ct, disp: d, texto, status: d ? "pendente" : "sem_disp", msgTag: `${msg.icon} ${msg.tag}`, erro: null };
    });
    setFila(items);
    setCurrentIdx(0);
    setRodando(false);
    setPausado(false);
    setCountdown(0);
  }, [msg, celSel, contatos, fv, selDisp]);

  // Enviar via API
  const enviarMsg = useCallback(async (item) => {
    const d = selDisp(item.contato.cel) || item.disp;
    if (!d) return { ok: false, erro: "Sem dispositivo disponível" };

    if (modoTeste) {
      // Simular envio
      await new Promise(r => setTimeout(r, 500 + Math.random() * 1000));
      return { ok: true, disp: d, simulado: true };
    }

    try {
      const path = apiPath.replace("{instancia}", d.instancia).replace("{apikey}", apiKey);
      const body = apiBody.replace("{numero}", item.contato.tel).replace("{mensagem}", item.texto.replace(/\n/g, "\\n").replace(/"/g, '\\"'));
      const hdrs = JSON.parse(apiHeaders.replace("{apikey}", apiKey));
      const resp = await fetch(`${apiUrl}${path}`, { method: "POST", headers: hdrs, body });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return { ok: true, disp: d };
    } catch (e) {
      return { ok: false, erro: e.message, disp: d };
    }
  }, [apiUrl, apiPath, apiBody, apiHeaders, apiKey, modoTeste, selDisp]);

  // Processar próximo item
  const processarProximo = useCallback(async () => {
    let idx = currentIdx;
    while (idx < fila.length && fila[idx].status !== "pendente") idx++;
    if (idx >= fila.length) { setRodando(false); return; }

    setCurrentIdx(idx);
    setFila(prev => prev.map((f, i) => i === idx ? { ...f, status: "enviando" } : f));

    const result = await enviarMsg(fila[idx]);

    setFila(prev => prev.map((f, i) => i === idx ? {
      ...f,
      status: result.ok ? "enviado" : "erro",
      erro: result.erro || null,
      disp: result.disp || f.disp,
      ts: Date.now()
    } : f));

    if (result.ok && result.disp) {
      setDisps(prev => prev.map(d => d.id === result.disp.id ? { ...d, ult: Date.now(), tot: d.tot + 1 } : d));
    }

    setLog(prev => [{
      id: fila[idx].id, ts: Date.now(), contato: fila[idx].contato, disp: result.disp || fila[idx].disp,
      texto: fila[idx].texto, cel: fila[idx].contato.cel, msgTag: fila[idx].msgTag,
      ok: result.ok, erro: result.erro, simulado: result.simulado
    }, ...prev.slice(0, 299)]);

    setCurrentIdx(idx + 1);
    const rand = intMin + Math.floor(Math.random() * (intMax - intMin + 1));
    setCountdown(rand);
  }, [currentIdx, fila, enviarMsg, intMin, intMax]);

  // Timer loop
  useEffect(() => {
    if (!rodando || pausado) return;
    if (countdown > 0) {
      cdTimerRef.current = setTimeout(() => setCountdown(p => p - 1), 1000);
      return () => clearTimeout(cdTimerRef.current);
    }
    processarProximo();
  }, [rodando, pausado, countdown, processarProximo]);

  const iniciar = () => { if (fila.filter(f => f.status === "pendente").length === 0) montarFila(); setTimeout(() => { setRodando(true); setPausado(false); setCountdown(0); }, 200); };
  const pausar = () => setPausado(true);
  const retomar = () => { setPausado(false); setCountdown(0); };
  const parar = () => { setRodando(false); setPausado(false); setCountdown(0); };

  const envCount = fila.filter(f => f.status === "enviado").length;
  const errCount = fila.filter(f => f.status === "erro").length;
  const pendCount = fila.filter(f => f.status === "pendente").length;
  const prog = fila.length > 0 ? ((envCount + errCount) / fila.length) * 100 : 0;

  const S = {
    i: { width: "100%", padding: "10px 14px", borderRadius: "8px", background: "#0d1117", border: "1px solid #262b36", color: "#e2ded7", fontSize: "13px", fontFamily: "'Outfit',sans-serif", outline: "none", boxSizing: "border-box" },
    c: { background: "#15181f", borderRadius: "10px", border: "1px solid #262b36", padding: "16px" },
    l: { fontSize: "9.5px", color: "#625e56", display: "block", marginBottom: "5px", textTransform: "uppercase", letterSpacing: "1.2px", fontFamily: "'JetBrains Mono',monospace" },
    g: "#d4a843",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0c0e12", fontFamily: "'Outfit',sans-serif", color: "#e2ded7" }}>
      {/* HEADER */}
      <div style={{ textAlign: "center", padding: "18px 16px 8px" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontFamily: "'JetBrains Mono',monospace", fontSize: "9px", letterSpacing: "2px", textTransform: "uppercase", color: S.g, background: "rgba(212,168,67,0.12)", border: "1px solid rgba(212,168,67,0.18)", padding: "4px 13px", borderRadius: "20px", marginBottom: "8px" }}>⚡ S&A Imunizações</div>
        <h1 style={{ fontSize: "19px", fontWeight: 700, letterSpacing: "-0.4px", margin: "0 0 2px" }}>Central de Disparos</h1>
        <p style={{ fontSize: "11px", color: "#9e998f", margin: 0 }}>Disparo automático via API — variação anti-bloqueio</p>
      </div>

      {/* PROGRESSO */}
      {fila.length > 0 && (
        <div style={{ margin: "8px 16px 0", background: "#15181f", borderRadius: "10px", border: "1px solid #262b36", padding: "12px 16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "11px" }}>
            <div style={{ display: "flex", gap: "10px" }}>
              <span style={{ color: "#4ecb71" }}>✓ {envCount}</span>
              {errCount > 0 && <span style={{ color: "#e05555" }}>✕ {errCount}</span>}
              <span style={{ color: "#9e998f" }}>⏳ {pendCount}</span>
              {fila.some(f => f.status === "enviando") && <span style={{ color: S.g }}>⚡ enviando...</span>}
            </div>
            <span style={{ color: rodando && !pausado ? "#4ecb71" : pausado ? "#ffc800" : "#9e998f", fontWeight: 600 }}>
              {rodando && !pausado ? (countdown > 0 ? `Próximo em ${countdown}s` : "Enviando...") : pausado ? "Pausado" : pendCount === 0 && fila.length > 0 ? "Concluído" : "Pronto"}
            </span>
          </div>
          <div style={{ height: "5px", background: "#262b36", borderRadius: "3px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${prog}%`, background: `linear-gradient(90deg, ${S.g}, #e0b44e)`, borderRadius: "3px", transition: "width 0.5s" }} />
          </div>
          {modoTeste && rodando && <div style={{ fontSize: "9px", color: "#ffc800", marginTop: "4px", fontFamily: "'JetBrains Mono',monospace" }}>⚠ MODO TESTE — nenhuma mensagem real sendo enviada</div>}
        </div>
      )}

      {/* TABS */}
      <div style={{ display: "flex", gap: "4px", padding: "10px 16px 8px", overflowX: "auto" }}>
        {[{ k: "disparar", l: "⚡ Disparar" }, { k: "contatos", l: "👥 Contatos" }, { k: "dispositivos", l: "📱 Dispositivos" }, { k: "api", l: "🔌 API" }, { k: "log", l: "📋 Log" }].map(t => (
          <button key={t.k} onClick={() => setTab(t.k)} style={{
            flexShrink: 0, fontSize: "12px", fontWeight: 500, padding: "7px 14px", borderRadius: "18px",
            border: `1px solid ${tab === t.k ? "rgba(212,168,67,0.25)" : "#262b36"}`,
            background: tab === t.k ? "rgba(212,168,67,0.1)" : "transparent",
            color: tab === t.k ? S.g : "#9e998f", cursor: "pointer", fontFamily: "inherit"
          }}>{t.l}</button>
        ))}
      </div>

      <div style={{ padding: "0 16px 80px", maxWidth: "720px", margin: "0 auto" }}>

        {/* ═══ DISPARAR ═══ */}
        {tab === "disparar" && (<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div>
            <div style={S.l}>Mensagem</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
              {MSGS.map(m => (
                <div key={m.id} onClick={() => { setMsgSel(m.id); setFila([]); }} style={{ ...S.c, padding: "9px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", borderLeft: msgSel === m.id ? `3px solid ${S.g}` : "3px solid transparent", background: msgSel === m.id ? "rgba(212,168,67,0.04)" : "#15181f" }}>
                  <span style={{ fontSize: "14px" }}>{m.icon}</span>
                  <span style={{ fontSize: "12px", fontWeight: msgSel === m.id ? 600 : 400, color: msgSel === m.id ? "#fff" : "#9e998f" }}>{m.tag}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={S.l}>Célula</div>
            <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
              <button onClick={() => { setCelSel(0); setFila([]); }} style={{ padding: "6px 12px", borderRadius: "8px", fontSize: "11px", fontWeight: 600, background: celSel === 0 ? "rgba(212,168,67,0.12)" : "#1c2029", color: celSel === 0 ? S.g : "#9e998f", border: `1px solid ${celSel === 0 ? "rgba(212,168,67,0.25)" : "#262b36"}`, cursor: "pointer", fontFamily: "inherit" }}>Todas</button>
              {[1, 2, 3, 4, 5, 6].map(c => { const n = contatos.filter(ct => ct.cel === c).length; return (
                <button key={c} onClick={() => { setCelSel(c); setFila([]); }} style={{ padding: "6px 12px", borderRadius: "8px", fontSize: "11px", fontWeight: 600, background: celSel === c ? CC[c].lt : "#1c2029", color: celSel === c ? CC[c].bg : "#9e998f", border: `1px solid ${celSel === c ? CC[c].bd : "#262b36"}`, cursor: "pointer", fontFamily: "inherit", opacity: n > 0 ? 1 : 0.3 }}>C{c} ({n})</button>
              ); })}
            </div>
          </div>

          {msg && msg.fields.length > 0 && (
            <div>
              <div style={S.l}>Campos</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "8px" }}>
                {msg.fields.map(f => (<div key={f}><label style={{ ...S.l, fontSize: "8.5px" }}>{FM[f]?.l || f}</label><input value={fv[f] || ""} onChange={e => { setFv(p => ({ ...p, [f]: e.target.value })); setFila([]); }} placeholder={FM[f]?.p || ""} style={S.i} /></div>))}
              </div>
            </div>
          )}

          <div>
            <div style={S.l}>Intervalo entre disparos (randômico)</div>
            <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ fontSize: "10px", color: "#625e56" }}>de</span>
                <input type="number" min={5} max={120} value={intMin} onChange={e => { const v = Math.max(5, +e.target.value); setIntMin(v); if (v > intMax) setIntMax(v); }} style={{ ...S.i, width: "60px", textAlign: "center" }} />
                <span style={{ fontSize: "10px", color: "#625e56" }}>até</span>
                <input type="number" min={5} max={120} value={intMax} onChange={e => { const v = Math.max(intMin, +e.target.value); setIntMax(v); }} style={{ ...S.i, width: "60px", textAlign: "center" }} />
                <span style={{ fontSize: "10px", color: "#625e56" }}>seg</span>
              </div>
              <span style={{ fontSize: "9px", color: "#9e998f", fontFamily: "'JetBrains Mono',monospace", background: "rgba(212,168,67,0.08)", padding: "3px 8px", borderRadius: "6px" }}>🎲 cada disparo = intervalo diferente</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {!rodando ? (<>
              <button onClick={montarFila} style={{ flex: 1, minWidth: "130px", padding: "12px", borderRadius: "10px", border: "1px solid #262b36", background: "#1c2029", color: "#e2ded7", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>🔀 Montar Fila ({celSel === 0 ? contatos.length : contatos.filter(c => c.cel === celSel).length})</button>
              <button onClick={iniciar} disabled={pendCount === 0 && fila.length === 0} style={{ flex: 1, minWidth: "130px", padding: "12px", borderRadius: "10px", border: "none", background: pendCount > 0 || fila.length === 0 ? `linear-gradient(135deg, ${S.g}, #c49a3a)` : "#333", color: pendCount > 0 || fila.length === 0 ? "#0c0e12" : "#666", fontSize: "14px", fontWeight: 700, cursor: pendCount > 0 || fila.length === 0 ? "pointer" : "not-allowed", fontFamily: "inherit", boxShadow: pendCount > 0 ? `0 4px 15px rgba(212,168,67,0.3)` : "none" }}>▶ Disparar{modoTeste ? " (TESTE)" : ""}</button>
            </>) : (<>
              {!pausado ? <button onClick={pausar} style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "none", background: "#ffc800", color: "#000", fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>⏸ Pausar</button>
              : <button onClick={retomar} style={{ flex: 1, padding: "12px", borderRadius: "10px", border: "none", background: `linear-gradient(135deg, ${S.g}, #c49a3a)`, color: "#0c0e12", fontSize: "14px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>▶ Retomar</button>}
              <button onClick={parar} style={{ padding: "12px 20px", borderRadius: "10px", border: "1px solid rgba(224,85,85,0.3)", background: "rgba(224,85,85,0.08)", color: "#e05555", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>⏹ Parar</button>
            </>)}
          </div>

          {/* Fila */}
          {fila.length > 0 && (<div>
            <div style={S.l}>Fila</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "3px", maxHeight: "350px", overflowY: "auto" }}>
              {fila.map((item, i) => {
                const cor = CC[item.contato.cel] || CC[1];
                const statusColors = { pendente: { bg: "rgba(212,168,67,0.08)", c: S.g, t: "PENDENTE" }, enviando: { bg: "rgba(212,168,67,0.15)", c: S.g, t: "⚡ ENVIANDO" }, enviado: { bg: "rgba(78,203,113,0.1)", c: "#4ecb71", t: "✓ OK" }, erro: { bg: "rgba(224,85,85,0.1)", c: "#e05555", t: "✕ ERRO" }, sem_disp: { bg: "rgba(100,100,100,0.1)", c: "#666", t: "SEM DISP" } };
                const st = statusColors[item.status] || statusColors.pendente;
                return (
                  <div key={item.id} style={{ ...S.c, padding: "8px 10px", borderLeft: `3px solid ${cor.bg}`, opacity: item.status === "enviado" ? 0.45 : 1, background: item.status === "enviando" ? "rgba(212,168,67,0.05)" : "#15181f" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", gap: "5px", alignItems: "center", fontSize: "11px" }}>
                        <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "9px", fontWeight: 700, color: cor.bg, background: cor.lt, width: "18px", height: "18px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                        <span style={{ fontWeight: 600, color: "#fff" }}>{item.contato.nome}</span>
                        <span style={{ padding: "1px 5px", borderRadius: "5px", fontSize: "8px", background: cor.lt, color: cor.bg, fontWeight: 700 }}>C{item.contato.cel}</span>
                        {item.disp && <span style={{ color: "#625e56", fontSize: "9px" }}>📱{item.disp.nome}</span>}
                      </div>
                      <span style={{ fontSize: "8px", fontWeight: 700, padding: "2px 7px", borderRadius: "6px", background: st.bg, color: st.c }}>{st.t}</span>
                    </div>
                    {item.erro && <div style={{ fontSize: "10px", color: "#e05555", marginTop: "3px" }}>Erro: {item.erro}</div>}
                  </div>
                );
              })}
            </div>
          </div>)}
        </div>)}

        {/* ═══ CONTATOS ═══ */}
        {tab === "contatos" && (<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "11px", color: "#9e998f" }}>{contatos.length} contatos</span>
            <button onClick={() => setShowAdd(!showAdd)} style={{ padding: "6px 12px", borderRadius: "8px", border: `1px solid ${showAdd ? "#262b36" : "rgba(78,203,113,0.2)"}`, background: showAdd ? "#1c2029" : "rgba(78,203,113,0.08)", color: showAdd ? "#9e998f" : "#4ecb71", cursor: "pointer", fontSize: "10px", fontWeight: 600, fontFamily: "inherit" }}>{showAdd ? "✕" : "+ Adicionar"}</button>
          </div>
          {showAdd && (
            <div style={{ ...S.c, display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "flex-end" }}>
              <div style={{ flex: 1, minWidth: "100px" }}><label style={{ ...S.l, fontSize: "8px" }}>Nome</label><input value={novoContato.nome} onChange={e => setNovoContato(p => ({ ...p, nome: e.target.value }))} placeholder="Nome" style={S.i} /></div>
              <div style={{ minWidth: "130px" }}><label style={{ ...S.l, fontSize: "8px" }}>WhatsApp</label><input value={novoContato.tel} onChange={e => setNovoContato(p => ({ ...p, tel: e.target.value }))} placeholder="5511999000000" style={S.i} /></div>
              <div style={{ minWidth: "70px" }}><label style={{ ...S.l, fontSize: "8px" }}>Célula</label><select value={novoContato.cel} onChange={e => setNovoContato(p => ({ ...p, cel: +e.target.value }))} style={S.i}>{[1, 2, 3, 4, 5, 6].map(c => <option key={c} value={c}>C{c}</option>)}</select></div>
              <button onClick={() => { if (novoContato.nome && novoContato.tel) { setContatos(prev => [...prev, { id: Math.max(...prev.map(c => c.id), 0) + 1, ...novoContato }]); setNovoContato(p => ({ ...p, nome: "", tel: "" })); } }} style={{ padding: "10px 16px", borderRadius: "8px", background: S.g, color: "#000", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 700 }}>+</button>
            </div>
          )}
          {[1, 2, 3, 4, 5, 6].map(c => { const cs = contatos.filter(ct => ct.cel === c); if (!cs.length) return null; const cor = CC[c]; return (<div key={c}>
            <div style={{ fontSize: "10px", fontWeight: 700, color: cor.bg, margin: "6px 0 3px", display: "flex", alignItems: "center", gap: "5px" }}><span style={{ width: "7px", height: "7px", borderRadius: "2px", background: cor.bg }} />Célula {c} ({cs.length})</div>
            {cs.map(ct => (<div key={ct.id} style={{ ...S.c, padding: "8px 10px", marginBottom: "2px", display: "flex", alignItems: "center", gap: "6px", borderLeft: `3px solid ${cor.bg}` }}>
              <div style={{ flex: 1 }}><div style={{ fontSize: "12px", fontWeight: 500, color: "#fff" }}>{ct.nome}</div><div style={{ fontSize: "9px", color: "#625e56", fontFamily: "'JetBrains Mono',monospace" }}>{ct.tel}</div></div>
              <button onClick={() => setContatos(prev => prev.filter(x => x.id !== ct.id))} style={{ padding: "3px 7px", borderRadius: "5px", background: "rgba(224,85,85,0.08)", border: "1px solid rgba(224,85,85,0.12)", color: "#e05555", cursor: "pointer", fontSize: "9px" }}>✕</button>
            </div>))}
          </div>); })}
        </div>)}

        {/* ═══ DISPOSITIVOS ═══ */}
        {tab === "dispositivos" && (<div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3px" }}>
            <span style={{ fontSize: "11px", color: "#9e998f" }}>{disps.length} dispositivos · {disps.filter(d => d.ativo).length} ativos · cooldown {cdMin}min</span>
            <button onClick={() => setShowAddDisp(!showAddDisp)} style={{ padding: "6px 12px", borderRadius: "8px", border: `1px solid ${showAddDisp ? "#262b36" : "rgba(78,203,113,0.2)"}`, background: showAddDisp ? "#1c2029" : "rgba(78,203,113,0.08)", color: showAddDisp ? "#9e998f" : "#4ecb71", cursor: "pointer", fontSize: "10px", fontWeight: 600, fontFamily: "inherit" }}>{showAddDisp ? "✕" : "+ Adicionar"}</button>
          </div>
          {showAddDisp && (
            <div style={{ ...S.c, display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "flex-end", borderLeft: `3px solid ${S.g}` }}>
              <div style={{ flex: 1, minWidth: "90px" }}><label style={{ ...S.l, fontSize: "8px" }}>Nome</label><input value={novoDisp.nome} onChange={e => setNovoDisp(p => ({ ...p, nome: e.target.value }))} placeholder="Cel 11" style={S.i} /></div>
              <div style={{ minWidth: "130px" }}><label style={{ ...S.l, fontSize: "8px" }}>Instância API</label><input value={novoDisp.instancia} onChange={e => setNovoDisp(p => ({ ...p, instancia: e.target.value }))} placeholder="celula1_disp03" style={S.i} /></div>
              <div style={{ minWidth: "70px" }}><label style={{ ...S.l, fontSize: "8px" }}>Célula</label><select value={novoDisp.cel} onChange={e => setNovoDisp(p => ({ ...p, cel: +e.target.value }))} style={S.i}>{[1, 2, 3, 4, 5, 6].map(c => <option key={c} value={c}>C{c}</option>)}</select></div>
              <button onClick={() => { if (novoDisp.nome && novoDisp.instancia) { setDisps(prev => [...prev, { id: Math.max(...prev.map(d => d.id), 0) + 1, nome: novoDisp.nome, instancia: novoDisp.instancia, cel: novoDisp.cel, ativo: true, ult: null, tot: 0 }]); setNovoDisp(p => ({ ...p, nome: "", instancia: "" })); } }} style={{ padding: "10px 16px", borderRadius: "8px", background: S.g, color: "#000", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 700 }}>+</button>
            </div>
          )}
          {disps.map(d => { const cor = CC[d.cel]; return (
            <div key={d.id} style={{ ...S.c, padding: "9px 11px", display: "flex", alignItems: "center", gap: "8px", opacity: d.ativo ? 1 : 0.3, borderLeft: `3px solid ${cor.bg}` }}>
              <div style={{ flex: 1 }}>
                {editDisp === d.id ? (
                  <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", alignItems: "center" }}>
                    <input value={editF.nome || ""} onChange={e => setEditF(p => ({ ...p, nome: e.target.value }))} style={{ ...S.i, flex: 1, minWidth: "60px", padding: "5px 8px" }} placeholder="Nome" />
                    <input value={editF.instancia || ""} onChange={e => setEditF(p => ({ ...p, instancia: e.target.value }))} style={{ ...S.i, width: "140px", padding: "5px 8px" }} placeholder="instância API" />
                    <select value={editF.cel || 1} onChange={e => setEditF(p => ({ ...p, cel: +e.target.value }))} style={{ ...S.i, width: "auto", padding: "5px 8px" }}>{[1, 2, 3, 4, 5, 6].map(c => <option key={c} value={c}>C{c}</option>)}</select>
                    <button onClick={() => { setDisps(prev => prev.map(x => x.id === d.id ? { ...x, ...editF } : x)); setEditDisp(null); }} style={{ padding: "5px 8px", borderRadius: "5px", background: S.g, color: "#000", border: "none", cursor: "pointer", fontSize: "9px", fontWeight: 700 }}>✓</button>
                    <button onClick={() => setEditDisp(null)} style={{ padding: "5px 8px", borderRadius: "5px", background: "#1c2029", border: "1px solid #262b36", color: "#9e998f", cursor: "pointer", fontSize: "9px" }}>✕</button>
                  </div>
                ) : (<>
                  <div style={{ fontSize: "12px", fontWeight: 600, color: "#fff", display: "flex", alignItems: "center", gap: "5px" }}>{d.nome} <span style={{ padding: "1px 5px", borderRadius: "5px", fontSize: "8px", fontWeight: 700, background: cor.lt, color: cor.bg }}>C{d.cel}</span></div>
                  <div style={{ fontSize: "9px", color: "#625e56", fontFamily: "'JetBrains Mono',monospace", marginTop: "1px" }}>instância: {d.instancia} · {d.tot} disparos{d.ult && (Date.now() - d.ult) < cdMin * 60000 ? " · ⏳" : ""}</div>
                </>)}
              </div>
              {editDisp !== d.id && <div style={{ display: "flex", gap: "3px" }}>
                <button onClick={() => { setEditDisp(d.id); setEditF({ nome: d.nome, instancia: d.instancia, cel: d.cel }); }} style={{ padding: "3px 6px", borderRadius: "5px", background: "#1c2029", border: "1px solid #262b36", color: "#9e998f", cursor: "pointer", fontSize: "9px" }}>✏</button>
                <button onClick={() => setDisps(prev => prev.map(x => x.id === d.id ? { ...x, ativo: !x.ativo } : x))} style={{ padding: "3px 9px", borderRadius: "5px", background: d.ativo ? "rgba(78,203,113,0.1)" : "rgba(224,85,85,0.08)", border: `1px solid ${d.ativo ? "rgba(78,203,113,0.2)" : "rgba(224,85,85,0.12)"}`, color: d.ativo ? "#4ecb71" : "#e05555", cursor: "pointer", fontSize: "9px", fontWeight: 700 }}>{d.ativo ? "ON" : "OFF"}</button>
                <button onClick={() => setDisps(prev => prev.filter(x => x.id !== d.id))} style={{ padding: "3px 6px", borderRadius: "5px", background: "rgba(224,85,85,0.08)", border: "1px solid rgba(224,85,85,0.12)", color: "#e05555", cursor: "pointer", fontSize: "9px" }}>✕</button>
              </div>}
            </div>
          ); })}
          <div style={{ ...S.c, marginTop: "4px" }}><div style={S.l}>Cooldown (min)</div><input type="number" min={1} max={120} value={cdMin} onChange={e => setCdMin(Math.max(1, +e.target.value))} style={{ ...S.i, width: "80px" }} /></div>
        </div>)}

        {/* ═══ API ═══ */}
        {tab === "api" && (<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {/* Modo teste toggle */}
          <div style={{ ...S.c, borderLeft: modoTeste ? "3px solid #ffc800" : "3px solid #4ecb71", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: "13px", fontWeight: 600, color: modoTeste ? "#ffc800" : "#4ecb71" }}>{modoTeste ? "⚠ Modo Teste ATIVO" : "✅ Modo Produção"}</div>
              <div style={{ fontSize: "11px", color: "#9e998f", marginTop: "2px" }}>{modoTeste ? "Simula envios sem chamar a API real" : "Disparos reais via API configurada"}</div>
            </div>
            <button onClick={() => setModoTeste(!modoTeste)} style={{ padding: "8px 16px", borderRadius: "8px", background: modoTeste ? "rgba(78,203,113,0.1)" : "rgba(255,200,0,0.1)", border: `1px solid ${modoTeste ? "rgba(78,203,113,0.2)" : "rgba(255,200,0,0.2)"}`, color: modoTeste ? "#4ecb71" : "#ffc800", cursor: "pointer", fontSize: "11px", fontWeight: 600, fontFamily: "inherit" }}>{modoTeste ? "Ativar Produção" : "Voltar p/ Teste"}</button>
          </div>

          {/* Preset */}
          <div>
            <div style={S.l}>Plataforma</div>
            <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
              {Object.entries(API_PRESETS).map(([k, v]) => (
                <button key={k} onClick={() => { setApiPreset(k); setApiUrl(v.url); setApiPath(v.pathTemplate); setApiBody(v.bodyTemplate); setApiHeaders(v.headers); }} style={{ padding: "7px 14px", borderRadius: "8px", fontSize: "11px", fontWeight: 600, background: apiPreset === k ? "rgba(212,168,67,0.12)" : "#1c2029", color: apiPreset === k ? S.g : "#9e998f", border: `1px solid ${apiPreset === k ? "rgba(212,168,67,0.25)" : "#262b36"}`, cursor: "pointer", fontFamily: "inherit" }}>{v.label}</button>
              ))}
            </div>
          </div>

          <div><div style={S.l}>URL Base</div><input value={apiUrl} onChange={e => setApiUrl(e.target.value)} style={S.i} placeholder="http://localhost:8080" /></div>
          <div><div style={S.l}>API Key</div><input value={apiKey} onChange={e => setApiKey(e.target.value)} style={S.i} placeholder="sua-chave-aqui" type="password" /></div>
          <div><div style={S.l}>Path (use {"{instancia}"} e {"{apikey}"})</div><input value={apiPath} onChange={e => setApiPath(e.target.value)} style={S.i} /></div>
          <div><div style={S.l}>Body (use {"{numero}"} e {"{mensagem}"})</div><textarea value={apiBody} onChange={e => setApiBody(e.target.value)} rows={3} style={{ ...S.i, resize: "vertical", fontFamily: "'JetBrains Mono',monospace", fontSize: "11px" }} /></div>
          <div><div style={S.l}>Headers JSON (use {"{apikey}"})</div><textarea value={apiHeaders} onChange={e => setApiHeaders(e.target.value)} rows={2} style={{ ...S.i, resize: "vertical", fontFamily: "'JetBrains Mono',monospace", fontSize: "11px" }} /></div>

          <div style={{ ...S.c, background: "rgba(212,168,67,0.03)", borderLeft: `3px solid ${S.g}` }}>
            <div style={{ fontSize: "12px", fontWeight: 600, color: S.g, marginBottom: "6px" }}>Como funciona</div>
            <div style={{ fontSize: "11px", color: "#9e998f", lineHeight: "1.7" }}>
              Cada dispositivo tem um nome de <strong style={{ color: "#fff" }}>instância</strong> (aba Dispositivos). Na hora do disparo, o sistema monta a URL substituindo as variáveis e faz um POST com o número do contato e a mensagem variada. Plataformas compatíveis: Evolution API, Z-API, WPPConnect, ou qualquer API REST.
            </div>
          </div>
        </div>)}

        {/* ═══ LOG ═══ */}
        {tab === "log" && (<div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "11px", color: "#9e998f" }}>{log.length} disparos</span>
            <button onClick={() => setLog([])} style={{ padding: "4px 10px", borderRadius: "6px", background: "#1c2029", border: "1px solid #262b36", color: "#9e998f", cursor: "pointer", fontSize: "9px" }}>Limpar</button>
          </div>
          {log.length === 0 ? <div style={{ textAlign: "center", padding: "20px", color: "#625e56", fontSize: "12px" }}>Nenhum disparo</div> : (
            <div style={{ maxHeight: "460px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "3px" }}>
              {log.map(l => { const cor = CC[l.cel] || CC[1]; return (
                <div key={l.id + l.ts} style={{ ...S.c, padding: "8px 10px", borderLeft: `3px solid ${l.ok ? cor.bg : "#e05555"}`, fontSize: "11px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#9e998f", marginBottom: "2px" }}>
                    <span style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                      <span style={{ fontSize: "8px", fontWeight: 700, padding: "1px 5px", borderRadius: "4px", background: l.ok ? "rgba(78,203,113,0.1)" : "rgba(224,85,85,0.1)", color: l.ok ? "#4ecb71" : "#e05555" }}>{l.ok ? "OK" : "ERRO"}</span>
                      {l.simulado && <span style={{ fontSize: "8px", color: "#ffc800" }}>TESTE</span>}
                      <span style={{ padding: "1px 4px", borderRadius: "4px", fontSize: "8px", background: cor.lt, color: cor.bg, fontWeight: 700 }}>C{l.cel}</span>
                      <span style={{ fontWeight: 600 }}>→ {l.contato.nome}</span>
                      {l.disp && <span style={{ color: "#625e56" }}>📱{l.disp.nome}</span>}
                    </span>
                    <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "9px", color: "#625e56" }}>{fmt(l.ts)}</span>
                  </div>
                  <div style={{ color: "#c9c5bc", lineHeight: "1.5", whiteSpace: "pre-wrap", fontSize: "10.5px" }}>{l.texto}</div>
                  {l.erro && <div style={{ fontSize: "9px", color: "#e05555", marginTop: "2px" }}>Erro: {l.erro}</div>}
                </div>
              ); })}
            </div>
          )}
        </div>)}
      </div>

      <style>{`
        @keyframes fu{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
        input:focus,select:focus,textarea:focus{border-color:#d4a843!important;box-shadow:0 0 0 3px rgba(212,168,67,.12)}
        button:hover{filter:brightness(1.08)} select{appearance:auto} input::placeholder,textarea::placeholder{color:#625e56}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#333a48;border-radius:3px}
      `}</style>
    </div>
  );
}
