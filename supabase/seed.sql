-- Dados demonstrativos: execute após as migrations, sem depender de auth.users.
insert into public.fundos_publicos (regiao_label, cidade, estado, eca_nome, eca_cnpj, eca_banco_info, idoso_nome, idoso_cnpj, idoso_banco_info)
values ('São Paulo - SP (Capital)', 'São Paulo', 'SP', 'FUMCAD SP', '14.248.887/0001-08', 'Consulte o portal municipal', 'FMID SP', '19.789.263/0001-85', 'Consulte o portal municipal')
on conflict (regiao_label) do nothing;

insert into public.ongs (nome, cnpj, email, telefone, estado, cidade, bio, categoria, fundo_tipo, fundo_cnpj, fundo_nome, is_verificada, meta_global)
values
  ('Instituto Criança Cidadã', '03.456.789/0001-12', 'contato@criancacidada.org.br', '(11) 3221-4500', 'SP', 'São Paulo', 'Reforço escolar e cultura.', 'Educação', 'ECA', '14.248.887/0001-08', 'FUMCAD SP', true, 250000),
  ('Lar São Francisco da Longevidade', '52.987.654/0001-30', 'acolhimento@larsaofrancisco.org.br', '(11) 2950-8899', 'SP', 'São Paulo', 'Acolhimento e fisioterapia.', 'Saúde', 'IDOSO', '19.789.263/0001-85', 'FMID SP', true, 300000)
on conflict (cnpj) do nothing;

insert into public.campanhas (ong_id, titulo, descricao, categoria, status, meta, localizacao)
select id, 'Música e Cidadania 2026', 'Formação instrumental para jovens.', 'Educação', 'Ativa', 100000, 'São Paulo - SP' from public.ongs where cnpj = '03.456.789/0001-12'
on conflict do nothing;
