// Rota: /api/config  —  entrega ao site os dados PÚBLICOS do Supabase.
// Já vem configurado com o seu projeto. Para usar outro, cadastre na Cloudflare
// SUPABASE_URL e SUPABASE_KEY (a "Publishable key").
// Chaves secretas são recusadas para nunca chegarem ao navegador.

// Dados públicos: a proteção dos registros vem das regras criadas pelo supabase.sql.
const URL_PADRAO = "https://albstilnorjourvvennf.supabase.co";
const CHAVE_PADRAO = "sb_publishable_fHqIZN2vXY-U-1DyMMzjqQ_wexhxqtt";

const resposta = (dados, status = 200) =>
  new Response(JSON.stringify(dados), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

function publica(chave) {
  if (chave.startsWith("sb_publishable_")) return true;
  // formato antigo: só aceita a chave "anon"
  try {
    const meio = chave.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(meio)).role === "anon";
  } catch {
    return false;
  }
}

export function onRequestGet({ env }) {
  // Se cadastrar uma variável, cadastre as duas, para não misturar projetos.
  const proprias = env.SUPABASE_URL || env.SUPABASE_KEY;
  const url = (proprias ? env.SUPABASE_URL || "" : URL_PADRAO).trim();
  const key = (proprias ? env.SUPABASE_KEY || "" : CHAVE_PADRAO).trim();
  if (!url || !key) return resposta({ erro: "sem-config" }, 503);
  if (!publica(key)) return resposta({ erro: "chave-secreta" }, 500);
  let origem;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") throw new Error();
    origem = u.origin;
  } catch {
    return resposta({ erro: "url-invalida" }, 500);
  }
  return resposta({ url: origem, key });
}
