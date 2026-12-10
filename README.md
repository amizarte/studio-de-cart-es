# Studio de cartões

App web para criar cartões de visita digitais com frente e verso, baseado no editor original `Studiodecartoes.html`.

## Stack

- React + Vite + TypeScript
- Supabase Auth e Postgres com RLS
- GitHub para versionamento e publicação escolhida pelo proprietário

## Rodar localmente

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em `.env.local`. Depois execute `supabase/migrations/202612100001_create_card_projects.sql` no SQL Editor do Supabase. O passo a passo está em `SUPABASE_SETUP.md`.

## O que já está pronto

- Login e criação de conta por email e senha.
- Projetos separados por usuário.
- Criar, abrir, renomear, salvar e excluir projetos.
- Editor visual original preservado em `client/public/studio-editor.html`.
- Frente e verso, itens arrastáveis, textos, imagens, links, temas, acabamentos, desfazer/refazer e exportação.
- Segurança por políticas RLS no banco.
- Publicação de um cartão por link público individual, sem exigir login para quem acessa.
- Layout adaptado para desktop e celular.

As imagens são compactadas pelo editor e ficam dentro do JSON do projeto. O Supabase Storage pode ser adicionado depois se o volume de imagens exigir isso.
