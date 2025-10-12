-- Seed organizations
insert into public.organizations (
  id, wallet_address, name, description, category, email, phone, website, logo_url,
  status, balance_brl, balance_dot, total_received_brl, total_received_dot, created_at, updated_at
) values
('550e8400-e29b-41d4-a716-446655440001'::uuid,'5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty','Instituto Beneficente Esperança','Organização dedicada a ajudar crianças em situação de vulnerabilidade social.','educacao','contato@instituto-esperanca.org.br','+55 11 99999-0001','https://instituto-esperanca.org.br','https://via.placeholder.com/150/0066CC/FFFFFF?text=IE','active',15000.50,641.02,45000.00,1923.08,'2024-01-15',now()),
('550e8400-e29b-41d4-a716-446655440002'::uuid,'5DAAnrj7VHTznn2AWBemMuyBwZWs6FNFjdyVXUeYum3PTXFy','ONG Meio Ambiente Verde','Proteção e preservação do meio ambiente através de ações sustentáveis.','meio_ambiente','info@meioambienteverde.org','+55 21 88888-0002','https://meioambienteverde.org','https://via.placeholder.com/150/00AA44/FFFFFF?text=MAV','active',8500.25,363.25,25000.00,1067.52,'2024-02-20',now()),
('550e8400-e29b-41d4-a716-446655440003'::uuid,'5FPBxRCvGhXSqN9jJCvAzwGYAFXaC9F46Q8PjR4FJQ3dA1eT','Fundação Saúde para Todos','Oferecimento de cuidados médicos gratuitos para populações carentes.','saude','ajuda@saudeparatodos.org.br','+55 31 77777-0003','https://saudeparatodos.org.br','https://via.placeholder.com/150/CC0000/FFFFFF?text=SPT','active',22000.75,939.78,78000.00,3333.33,'2023-11-10',now())
on conflict (id) do nothing;

-- Seed donors
insert into public.donors (
  id, wallet_address, name, email, phone, avatar_url, anonymous_by_default,
  total_donated_brl, total_donated_dot, donation_count, created_at, updated_at
) values
('660e8400-e29b-41d4-a716-446655440001'::uuid,'5GBWmgdFAMqm5ZgAA7msJ9PsdBbBnWYo3wHbKD8nMjR8Gp2e','Maria Silva Santos','maria.santos@email.com','+55 11 99999-1111','https://via.placeholder.com/100/FF6B9D/FFFFFF?text=MS',false,2500.00,106.84,12,'2024-01-20',now()),
('660e8400-e29b-41d4-a716-446655440002'::uuid,'5DfhGyQdFobKM8NsWvEeAKk5EQQgYe9AydgJ7rMB6E8EuBiH','João Pedro Oliveira','joao.oliveira@email.com','+55 21 88888-2222','https://via.placeholder.com/100/4ECDC4/FFFFFF?text=JPO',false,1800.50,76.92,8,'2024-02-15',now()),
('660e8400-e29b-41d4-a716-446655440003'::uuid,'5FyRaMpJiAYqxj4N9kWi3FQyH2e8FqQGJrT3X4bN7V9P8W2S','Ana Carolina Ferreira','ana.ferreira@email.com','+55 31 77777-3333','https://via.placeholder.com/100/95A5A6/FFFFFF?text=ACF',true,3200.00,136.75,15,'2024-01-05',now())
on conflict (id) do nothing;

-- Seed donations
insert into public.donations (
  id, donor_id, organization_id, amount, currency, amount_brl, amount_dot,
  message, anonymous, status, transaction_hash, created_at, updated_at
) values
('770e8400-e29b-41d4-a716-446655440001'::uuid,'660e8400-e29b-41d4-a716-446655440001'::uuid,'550e8400-e29b-41d4-a716-446655440001'::uuid,500.00,'BRL',500.00,21.37,'Continuem com o excelente trabalho!',false,'confirmed','0x' || md5(random()::text),now() - interval '5 days',now()),
('770e8400-e29b-41d4-a716-446655440002'::uuid,'660e8400-e29b-41d4-a716-446655440002'::uuid,'550e8400-e29b-41d4-a716-446655440002'::uuid,200.00,'DOT',4680.00,200.00,'Vamos juntos!',false,'confirmed','0x' || md5(random()::text),now() - interval '2 days',now()),
('770e8400-e29b-41d4-a716-446655440003'::uuid,null,'550e8400-e29b-41d4-a716-446655440003'::uuid,100.00,'BRL',100.00,4.27,'Doação anônima',true,'confirmed','0x' || md5(random()::text),now() - interval '1 day',now())
on conflict (id) do nothing;

-- Seed withdrawals
insert into public.withdrawals (
  id, organization_id, amount, currency, amount_brl, amount_dot, bank_account, bank_details,
  status, transaction_hash, rejection_reason, estimated_completion, completed_at, cancelled_at, created_at, updated_at
) values
('880e8400-e29b-41d4-a716-446655440001'::uuid,'550e8400-e29b-41d4-a716-446655440001'::uuid,5000.00,'BRL',5000.00,213.68,'**** **** **** 1234','{"bank_name":"Banco do Brasil","account_type":"Corrente","agency":"1234-5","account":"67890-1"}'::jsonb,'completed','0x' || md5(random()::text),null,now() + interval '2 days',now(),null,'2024-03-01','2024-03-01'),
('880e8400-e29b-41d4-a716-446655440002'::uuid,'550e8400-e29b-41d4-a716-446655440002'::uuid,200.00,'DOT',4680.00,200.00,'**** **** **** 5678','{"bank_name":"Caixa Econômica","account_type":"Poupança","agency":"9876","account":"54321-0"}'::jsonb,'pending',null,null,now() + interval '2 days',null,null,now(),now())
on conflict (id) do nothing;
