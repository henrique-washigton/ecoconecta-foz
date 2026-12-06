-- EcoConecta Foz: tabela de depoimentos, dicas e sugestões.
-- Executar no SQL Editor do Supabase.
-- Moderação: alterar aprovado = true no Table Editor para publicar um comentário.

create table if not exists public.depoimentos (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  nome text not null,
  tipo text not null check (tipo in ('depoimento', 'dica', 'sugestao')),
  mensagem text not null,
  bairro text null,
  aprovado boolean not null default false,
  constraint nome_tamanho check (char_length(nome) between 2 and 40),
  constraint mensagem_tamanho check (char_length(mensagem) between 10 and 500),
  constraint bairro_tamanho check (bairro is null or char_length(bairro) <= 40)
);

alter table public.depoimentos enable row level security;

-- Visitantes anônimos podem enviar, mas somente como não aprovados.
create policy "anon pode enviar depoimento nao aprovado"
  on public.depoimentos
  for insert
  to anon
  with check (aprovado = false);

-- Visitantes anônimos podem ler somente o que foi aprovado.
create policy "anon le depoimentos aprovados"
  on public.depoimentos
  for select
  to anon
  using (aprovado = true);

-- Nenhuma política de UPDATE ou DELETE para anon: não é possível alterar nem apagar pelo site.
