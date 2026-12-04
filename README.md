# Prumo - Controle Financeiro (Fase 1)

Stack: Next.js (TypeScript) + Supabase (banco e login) + Vercel (hospedagem).

## Estrutura (o que cada arquivo faz)
- `supabase/schema.sql` - cria as tabelas e a segurança (cada usuário só vê seus dados)
- `src/lib/supabase.ts` - conexão com o banco
- `src/components/Cadastro.tsx` - formulário + tabela reutilizável (o "coração" do app)
- `src/app/page.tsx` - login e abas; para criar uma nova aba, adicione um item em `ABAS`
- `src/app/globals.css` - aparência

## Como rodar no seu computador
1. Instale o Node.js (versão LTS) em nodejs.org
2. Crie um projeto grátis em supabase.com
3. No Supabase: SQL Editor > New query > cole `supabase/schema.sql` > Run
4. Copie `.env.example` para `.env.local` e cole URL e chave (Project Settings > API)
5. No terminal, dentro da pasta: `npm install` e depois `npm run dev`
6. Abra http://localhost:3000, crie uma conta e use

## Como publicar (grátis)
1. Suba a pasta para um repositório no GitHub (o `.env.local` NÃO sobe, está no `.gitignore`)
2. Em vercel.com: New Project > escolha o repositório
3. Em Environment Variables, cadastre as mesmas duas variáveis do `.env.local`
4. Deploy. No Supabase, em Authentication > URL Configuration, coloque o endereço da Vercel

## Próximas fases
Botão "pago" mensal, empréstimos a terceiros com cobrança em PDF, dashboard e alerta de pontos, importação de fatura.
