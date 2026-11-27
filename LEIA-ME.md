# Meia-Entrada no Cloudflare Pages

## Arquivos
    public/index.html        o site
    functions/api/tmdb.js    função que consulta o TMDB e guarda a chave
    functions/api/config.js  entrega ao site os dados públicos do Supabase
    supabase.sql             cria a tabela do banco de dados
    LEIA-ME.md               este guia

A pasta `functions` precisa ficar na raiz do repositório, fora de `public`.

## 1. Pegue a chave do TMDB
1. Crie uma conta em https://www.themoviedb.org
2. Nas configurações da conta, abra **API** e faça o pedido da chave.
3. Copie a **API Key** ou o **API Read Access Token** (o site aceita os dois).

Nunca escreva a chave dentro dos arquivos nem a envie ao GitHub.

## 2. Envie para o GitHub
1. Descompacte o zip.
2. Crie um repositório em https://github.com/new (pode ser privado).
3. Em **Add file > Upload files**, arraste as pastas `public` e `functions`, o `supabase.sql` e este guia.
4. Confirme em **Commit changes**.

## 3. Crie o projeto na Cloudflare
1. Abra **Workers & Pages > Create application > Pages > Connect to Git**.
2. Autorize o GitHub e escolha o repositório.
3. Configure:
   - Framework preset: **None**
   - Build command: **deixe em branco**
   - Build output directory: **public**
4. Clique em **Save and Deploy**.

Não use o envio direto de arquivos (Direct Upload) pelo painel: ele não aceita a pasta `functions`.

## 4. Cadastre a chave
1. No projeto, vá em **Settings > Variables and Secrets > Add**.
2. Nome: `TMDB_KEY`. Valor: sua chave. Marque **Encrypt** e salve.
3. Publique de novo (em **Deployments**, repita a última publicação) para a chave valer.

## 5. Créditos do TMDB
O rodapé já mostra o aviso exigido. Baixe um logo aprovado na página de logos e
atribuição do TMDB, salve como `public/tmdb.svg` e envie ao repositório.
Mantenha o logo menor que o nome do seu site. Sem o arquivo, aparece só o texto "TMDB".

O uso gratuito vale para projetos não comerciais. Para gerar receita, é preciso
uma licença do TMDB.

## Trocar pôsteres
Na ficha do filme, ou nos favoritos do perfil, use **Trocar pôster**. Dá para escolher
um pôster do TMDB, enviar uma imagem sua ou usar a arte do site. A escolha fica salva
no navegador. Imagens enviadas ocupam espaço, que é limitado.

## Se algo não funcionar
| Mensagem no site | O que fazer |
|---|---|
| Falta cadastrar a variável TMDB_KEY | Refaça o passo 4 e publique de novo |
| O TMDB recusou a chave | Confira se copiou a chave inteira |
| Não consegui falar com o TMDB | Veja se a pasta `functions` está na raiz e se a publicação terminou |

Abrir o `index.html` direto no computador mostra o catálogo inicial, mas a busca
do TMDB só funciona no site publicado.

## Banco de dados (Supabase)
1. Crie um projeto em https://supabase.com
2. No **SQL Editor**, cole o conteúdo de `supabase.sql` e clique em **Run**.
   Se você já criou a tabela `perfis`, pule este passo.
3. Em **Authentication**, nas opções do provedor **Email**, desative **Confirm email**.
4. O endereço e a chave pública do seu projeto já estão em `functions/api/config.js`.
   Não é preciso cadastrar nada na Cloudflare para o banco de dados.
5. Envie os arquivos ao GitHub e espere a publicação terminar.
6. No site, abra **Entrar** e crie sua conta no mesmo navegador em que já usava
   o site. Clique em **Juntar à minha conta** para enviar os registros antigos.

Nunca coloque a chave secreta (`sb_secret_...`) nem a senha do banco no site.

- A recuperação de senha precisa de um serviço de e-mail próprio, ainda não configurado.
- No plano grátis, o projeto pausa após uma semana sem atividade. Reative no painel
  do Supabase.
- Sem internet, as alterações ficam no navegador e são enviadas depois.
- Se o mesmo item for alterado em dois aparelhos antes de sincronizar, vale a
  alteração do aparelho que sincronizar por último.

## O que muda em relação à versão no Claude
- Os registros feitos no link do Claude não são transferidos.
- Sem conta, os registros ficam salvos só no navegador.
- Não há aba Comunidade, curtidas em resenhas nem dica do Claude.
