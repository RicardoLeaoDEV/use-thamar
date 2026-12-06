# USE THAMAR (`@usethamar__`)

Site oficial da boutique **USE THAMAR** — Maquiagem, Skincare, Corpo & Banho e Acessórios com **preço único de R$ 10,00**, estética editorial botânica mobile-first, checkout direto via WhatsApp e painel administrativo completo alimentado pelo Supabase.

---

## Stack utilizada

- **Front-end:** Vite + React + TypeScript + Tailwind CSS v4
- **Rotas & UI:** `react-router-dom`, `lucide-react`, `framer-motion`
- **Tipografia local (sem CDN externo):** `@fontsource/cormorant-garamond` e `@fontsource/plus-jakarta-sans`
- **Dados, Auth & Storage:** `@supabase/supabase-js` (sem backend próprio)
- **Deploy:** Vercel (com rewrite SPA em `vercel.json`)

---

## Como rodar localmente

```bash
npm install
npm run dev
```

Para validar tipos TypeScript e gerar o build de produção:

```bash
npm run build
npm run preview
```

> **Modo offline / fallback silencioso:** se as variáveis do Supabase não estiverem configuradas no `.env` (ou se a rede falhar), a vitrine carrega automaticamente os 14 produtos iniciais de `src/data/products.ts` apontando para `public/produtos/`.

---

## Personalizando os dados da loja

Todos os dados comerciais estão centralizados em **`src/config/store.ts`** (marcados com `// TODO: atualizar dados reais da loja`):

- `PRICE = 10` — preço único da boutique (sempre exibido via `formatCurrency(PRICE)`).
- `WHATSAPP_NUMBER` — número do WhatsApp no formato internacional sem símbolos (ex.: `"5581999999999"`).
- `PIX_INFO` — chave Pix, tipo e nome do recebedor exibidos com botão de cópia rápida no checkout e no pós-pedido.
- `STORE_INFO` — área de entrega e taxa baseada no **Uber Flex**, prazo, horário de atendimento, formas de pagamento, endereço de retirada, aviso de reserva da sacola e política de troca/avaria.
- `CATEGORIES` — constante única (`Maquiagem`, `Skincare`, `Corpo & Banho`, `Acessórios`) compartilhada entre a vitrine e o painel `/admin`.

---

## Configuração do Supabase (passo a passo)

### 1. Criar o projeto no Supabase
1. Acesse [supabase.com](https://supabase.com) e clique em **New Project**.
2. Escolha o nome do projeto (ex.: `use-thamar`), defina uma senha forte para o banco e selecione a região mais próxima (ex.: `South America (São Paulo)`).
3. Aguarde a criação finalizar.

### 2. Rodar o `supabase/schema.sql`
1. No menu lateral do Supabase, abra **SQL Editor** → **New query**.
2. Copie todo o conteúdo do arquivo [`supabase/schema.sql`](./supabase/schema.sql) e cole no editor.
3. Clique em **Run**.
4. Isso criará automaticamente:
   - A tabela `public.products` e o índice de ordenação.
   - A tabela `public.admins` vinculada a `auth.users`.
   - A função `public.is_admin()` e todas as **políticas RLS** (leitura pública apenas de `active = true`; escrita e upload/exclusão no Storage restritos a usuários em `admins`).
   - O bucket público **`product-images`** no Storage.

### 3. Rodar o `supabase/seed.sql`
1. Ainda no **SQL Editor**, abra uma nova query.
2. Copie o conteúdo de [`supabase/seed.sql`](./supabase/seed.sql) e clique em **Run**.
3. Os 14 produtos iniciais serão cadastrados apontando para `/produtos/...` (funcionam imediatamente antes mesmo de novos uploads no Storage).

### 4. Criar o usuário administrador em Authentication
1. No menu lateral do Supabase, vá em **Authentication** → **Users**.
2. Clique em **Add user** → **Create new user**.
3. Informe o **e-mail** e a **senha** do administrador (marque **Auto Confirm User** para liberar o login imediatamente) e salve.
4. Na lista de usuários, copie o **User UID (UUID)** do usuário recém-criado.

### 5. Inserir o UUID na tabela `admins`
1. Volte ao **SQL Editor** e execute o comando abaixo substituindo pelo UUID copiado:

```sql
insert into public.admins (user_id)
values ('COLE-AQUI-O-UUID-DO-USUARIO');
```

> Somente usuários presentes em `public.admins` conseguem acessar `/admin`, criar/editar/excluir produtos e enviar/apagar imagens no bucket `product-images`.

### 6. Preencher o `.env` local
1. No Supabase, abra **Project Settings** → **API**.
2. Copie a **Project URL** e a chave **`anon` / `public`** (**nunca** use a `service_role` no front-end).
3. Duplique o arquivo `.env.example` para `.env` na raiz do projeto e preencha:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
```

4. Reinicie o servidor local (`npm run dev`) e acesse `/admin/login` para entrar no painel.

---

## Deploy na Vercel

1. Suba o repositório para o GitHub/GitLab/Bitbucket.
2. Acesse [vercel.com](https://vercel.com) → **Add New Project** e importe o repositório.
3. Confirme as configurações detectadas (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
4. Em **Environment Variables**, adicione:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Clique em **Deploy**.
6. O arquivo [`vercel.json`](./vercel.json) na raiz já garante que rotas SPA como `/admin` e `/admin/login` funcionem normalmente ao recarregar a página (`F5`) em produção.

---

## Decisões técnicas registradas

- **Arquivos de logotipo duplicado:** o arquivo `use-thamar-logo-botanical-monogram-monogram-champanhe-oliva (1).png` (versão com fundo transparente) foi renomeado para `use-thamar-logo-botanical-monogram-monogram-champanhe-oliva-alt.png` em `public/logos/` para eliminar espaços e parênteses no caminho.
- **Fontes 100% locais:** foi removido o `@import` externo inutilizado do SVG do monograma para garantir zero requisições a CDNs externos de fontes.
- **Processamento de imagens no admin:** cada foto nova enviada em `/admin` é validada (`JPG`, `PNG` ou `WebP` até 10 MB), redimensionada no navegador via Canvas (lado maior de `1200px` mantendo proporção) e convertida para `.webp` (qualidade `0.85`). Os arquivos são salvos no bucket `product-images` como `<slug>-1.webp`, `<slug>-2.webp` etc., com cache-busting `?v=<timestamp>`. Ao editar ou excluir um produto, arquivos órfãos do bucket são removidos automaticamente (mantendo intactos os caminhos locais `/produtos/...`).
- **SEO & privacidade do admin:** a vitrine não exibe nenhum link para o painel administrativo, e as rotas `/admin` e `/admin/login` injetam dinamicamente `<meta name="robots" content="noindex, nofollow" />`.
- **Code-splitting:** as páginas administrativas são carregadas sob demanda (`React.lazy`) para manter o carregamento inicial da vitrine leve para visitantes vindos do Instagram.
