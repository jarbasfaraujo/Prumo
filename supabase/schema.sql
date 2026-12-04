-- Rode este arquivo inteiro no Supabase: SQL Editor > New query > Run.
-- Cada tabela guarda user_id (dono do dado). A "policy" (RLS) garante que
-- cada pessoa só enxergue e altere as PRÓPRIAS linhas.

create table fontes_renda (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users,
  fonte text not null,
  provedor text,
  valor_bruto numeric not null,
  mes date not null,
  created_at timestamptz default now()
);

create table cartoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users,
  nome text not null,
  titular text not null,
  bandeira text,
  ultimos4 text,               -- NUNCA guarde o número completo
  tem_pontos boolean default false,
  created_at timestamptz default now()
);

create table compras_cartao (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users,
  cartao_id uuid not null references cartoes on delete cascade,
  data date not null,
  local text not null,
  categoria text,              -- supermercado, posto, etc.
  valor numeric not null,
  parcelas int default 1,
  devedor text,                -- preencha se a compra for de outra pessoa
  created_at timestamptz default now()
);

create table contas_fixas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users,
  nome text not null,
  tipo text,                   -- consignado, emprestimo, energia, agua...
  valor numeric not null,
  parcelas int,                -- vazio = conta contínua
  debito_automatico boolean default false,
  created_at timestamptz default now()
);

-- Segurança: liga o RLS e cria a regra "só o dono" em todas as tabelas
do $$
declare t text;
begin
  foreach t in array array['fontes_renda','cartoes','compras_cartao','contas_fixas'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "so_o_dono" on %I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;
