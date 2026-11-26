// Rota: /api/tmdb  —  consulta o TMDB sem expor a chave no navegador.
// Cadastre a variável secreta TMDB_KEY no projeto da Cloudflare
// (aceita a "API Key" ou o "API Read Access Token").

const resposta = (dados, status = 200, cache = 0) =>
  new Response(JSON.stringify(dados), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cache ? `public, max-age=${cache}` : "no-store",
    },
  });

const ano = (m) => Number((m.release_date || "").slice(0, 4)) || 0;

const resumo = (m) => ({
  tmdb: m.id,
  t: m.title,
  o: m.original_title,
  a: ano(m),
  s: m.overview || "",
  pp: m.poster_path || "",
  generos: m.genre_ids || (m.genres || []).map((g) => g.id),
  vm: m.vote_average || 0,
  vc: m.vote_count || 0,
});

export async function onRequestGet({ request, env }) {
  const p = new URL(request.url).searchParams;
  const chave = (env.TMDB_KEY || "").trim();
  if (!chave) return resposta({ erro: "sem-chave" }, 500);

  async function tmdb(caminho, parametros = {}) {
    const url = new URL("https://api.themoviedb.org/3" + caminho);
    url.searchParams.set("language", "pt-BR");
    for (const [k, v] of Object.entries(parametros)) if (v) url.searchParams.set(k, v);
    const headers = { accept: "application/json" };
    if (chave.startsWith("eyJ")) headers.authorization = "Bearer " + chave;
    else url.searchParams.set("api_key", chave);
    const r = await fetch(url, { headers });
    if (!r.ok) throw Object.assign(new Error("tmdb"), { status: r.status });
    return r.json();
  }

  const acao = p.get("acao");
  const pagina = String(Math.min(500, Math.max(1, parseInt(p.get("pagina"), 10) || 1)));

  try {
    if (acao === "buscar" || acao === "populares") {
      const q = (p.get("q") || "").trim().slice(0, 100);
      if (acao === "buscar" && !q) return resposta({ filmes: [], paginas: 0 });
      const d =
        acao === "buscar"
          ? await tmdb("/search/movie", { query: q, page: pagina, include_adult: "false" })
          : await tmdb("/movie/popular", { page: pagina });
      return resposta({ filmes: d.results.map(resumo), paginas: d.total_pages }, 200, 3600);
    }

    if (acao === "filme") {
      const id = p.get("id") || "";
      if (!/^\d{1,9}$/.test(id)) return resposta({ erro: "pedido-invalido" }, 400);
      const m = await tmdb("/movie/" + id, { append_to_response: "credits" });
      return resposta(
        {
          ...resumo(m),
          m: m.runtime || 0,
          d: (m.credits?.crew || []).filter((c) => c.job === "Director").map((c) => c.name).join(", "),
          pais: m.production_countries?.[0]?.iso_3166_1 || "",
        },
        200,
        86400
      );
    }

    // Pôsteres disponíveis para um filme (português, inglês e sem idioma).
    if (acao === "capas") {
      const id = p.get("id") || "";
      if (!/^\d{1,9}$/.test(id)) return resposta({ erro: "pedido-invalido" }, 400);
      const d = await tmdb(`/movie/${id}/images`, { include_image_language: "pt,en,null" });
      const ordem = (x) => (x.iso_639_1 === "pt" ? 0 : 1);
      const capas = (d.posters || [])
        .sort((x, y) => ordem(x) - ordem(y) || (y.vote_average || 0) - (x.vote_average || 0))
        .slice(0, 60)
        .map((x) => x.file_path);
      return resposta({ capas }, 200, 86400);
    }

    // Procura o pôster de um filme do catálogo inicial pelo título e ano.
    if (acao === "poster") {
      const a = parseInt(p.get("a"), 10);
      const titulos = [p.get("o"), p.get("t")].filter(Boolean).map((x) => x.slice(0, 120));
      if (!a || !titulos.length) return resposta({ erro: "pedido-invalido" }, 400);
      const tentativas = [
        ...titulos.map((query) => ({ query, primary_release_year: String(a) })),
        ...titulos.map((query) => ({ query })),
      ];
      for (const t of tentativas) {
        const d = await tmdb("/search/movie", t);
        // Entre os candidatos com ano próximo, fica o mais votado (evita homônimos obscuros).
        const achado = d.results
          .filter((m) => m.poster_path && Math.abs(ano(m) - a) <= 1)
          .sort((x, y) => (y.vote_count || 0) - (x.vote_count || 0))[0];
        if (achado) return resposta(resumo(achado), 200, 86400);
      }
      return resposta({ tmdb: 0 }, 200, 86400);
    }

    return resposta({ erro: "pedido-invalido" }, 400);
  } catch (e) {
    if (e.status === 401) return resposta({ erro: "chave-invalida" }, 502);
    if (e.status === 404) return resposta({ erro: "nao-encontrado" }, 404);
    if (e.status === 429) return resposta({ erro: "limite" }, 429);
    return resposta({ erro: "indisponivel" }, 502);
  }
}
