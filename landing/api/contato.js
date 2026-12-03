// Recebe o formulário da landing e manda dois e-mails pelo Resend:
//   1. aviso para você, com os dados de quem preencheu;
//   2. boas-vindas para quem preencheu.
//
// Roda sozinho na Vercel (toda pasta "api" vira uma função). Não precisa instalar nada.
//
// Variáveis de ambiente (Vercel › Settings › Environment Variables):
//   RESEND_API_KEY   obrigatória. A chave do Resend. Nunca escreva a chave neste arquivo.
//   EMAIL_AVISO      obrigatória. O seu e-mail, que recebe o aviso.
//   NOME_EMPRESA     opcional. Aparece no assunto e na assinatura.
//   EMAIL_REMETENTE  opcional. Só mude depois de cadastrar o seu domínio no Resend,
//                    por exemplo: Sua Empresa <contato@suaempresa.com.br>
//
// Sem domínio cadastrado, o Resend só entrega para o e-mail da sua própria conta.
// Para testar, preencha o formulário com esse e-mail.

const RESEND = "https://api.resend.com/emails";

const limpa = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const emailValido = (e) => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(e);

// Manda um e-mail. Devolve { ok } e, quando o Resend recusa, o motivo já traduzido.
async function envia(chave, corpo) {
  const r = await fetch(RESEND, {
    method: "POST",
    headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  if (r.ok) return { ok: true };

  let recusa = {};
  try { recusa = await r.json(); } catch {}
  const tipo = String(recusa.name ?? "");
  const texto = String(recusa.message ?? "");
  // Aparece em Vercel › Logs. Ajuda a descobrir o motivo sem adivinhar.
  console.error("Resend recusou o envio:", r.status, tipo, texto);
  return { ok: false, motivo: explica(r.status, tipo, texto) };
}

function explica(status, tipo, texto) {
  const t = texto.toLowerCase();
  if (t.includes("testing emails") || t.includes("own email")) {
    return "Sem domínio cadastrado, o Resend só entrega para o e-mail da sua conta. Troque EMAIL_AVISO na Vercel por esse e-mail e faça o Redeploy.";
  }
  if (t.includes("domain") && (t.includes("not verified") || t.includes("not authorized") || t.includes("verify"))) {
    return "O domínio do remetente não está liberado nesta chave do Resend. Confira EMAIL_REMETENTE ou crie uma chave com acesso total de envio.";
  }
  if (status === 401 || tipo.includes("api_key")) {
    return "A chave do Resend não foi aceita. Crie outra no Resend, troque RESEND_API_KEY na Vercel e faça o Redeploy.";
  }
  if (status === 429) return "Muitos envios seguidos. Espere um minuto e tente de novo.";
  return `O Resend recusou o envio (código ${status}). O motivo está em Vercel › Logs.`;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false, erro: "Use o formulário do site." });

  const chave = process.env.RESEND_API_KEY;
  const aviso = process.env.EMAIL_AVISO;
  if (!chave || !aviso) {
    return res.status(500).json({ ok: false, erro: "Falta configurar RESEND_API_KEY e EMAIL_AVISO na Vercel." });
  }

  let d = req.body ?? {};
  if (typeof d === "string") {
    try { d = JSON.parse(d); } catch { d = {}; }
  }

  // Campo escondido: gente não vê e não preenche. Robô preenche. Responde ok e não envia nada.
  if (limpa(d.site, 200)) return res.status(200).json({ ok: true });

  const nome = limpa(d.nome, 80);
  const email = limpa(d.email, 120).toLowerCase();
  const telefone = limpa(d.telefone, 30);
  const mensagem = String(d.mensagem ?? "").trim().slice(0, 2000);
  if (!nome || !emailValido(email)) {
    return res.status(400).json({ ok: false, erro: "Preencha o nome e um e-mail válido." });
  }

  const empresa = limpa(process.env.NOME_EMPRESA, 60) || "Nossa equipe";
  const remetente = process.env.EMAIL_REMETENTE || `${empresa} <onboarding@resend.dev>`;
  const primeiroNome = nome.split(/\s+/)[0];

  try {
    const avisou = await envia(chave, {
      from: remetente,
      to: [aviso],
      reply_to: email,
      subject: `Novo contato pelo site: ${nome}`,
      html:
        `<p><b>Nome:</b> ${esc(nome)}</p><p><b>E-mail:</b> ${esc(email)}</p>` +
        `<p><b>Telefone:</b> ${esc(telefone) || "não informado"}</p>` +
        `<p><b>Mensagem:</b><br>${esc(mensagem).replace(/\n/g, "<br>") || "sem mensagem"}</p>` +
        `<p style="color:#667">Responda este e-mail para falar direto com a pessoa.</p>`,
    });
    if (!avisou.ok) return res.status(502).json({ ok: false, erro: avisou.motivo });

    // Sem domínio cadastrado no Resend, este segundo e-mail só chega para o seu próprio endereço.
    const boasVindas = await envia(chave, {
      from: remetente,
      to: [email],
      reply_to: aviso,
      subject: `Recebemos o seu contato, ${primeiroNome}`,
      html:
        `<p>Olá, ${esc(primeiroNome)}!</p>` +
        `<p>Recebemos a sua mensagem e respondemos em até um dia útil.</p>` +
        `<p>Se preferir, responda este e-mail com mais detalhes do que você precisa.</p>` +
        `<p>${esc(empresa)}</p>`,
    });

    return res.status(200).json({ ok: true, boasVindas: boasVindas.ok });
  } catch {
    return res.status(502).json({ ok: false, erro: "Não deu para enviar agora. Tente de novo em instantes." });
  }
};
