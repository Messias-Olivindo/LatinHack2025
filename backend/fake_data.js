// Dados mockados para desenvolvimento

const { v4: uuidv4 } = require('uuid');

const generateFakeData = () => {
  const organizations = [
    {
      id: uuidv4(),
      wallet_address: '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty',
      name: 'Instituto Beneficente Esperança',
      description: 'Organização dedicada a ajudar crianças em situação de vulnerabilidade social.',
      category: 'educacao',
      website: 'https://instituto-esperanca.org.br',
      email: 'contato@instituto-esperanca.org.br',
      phone: '+55 11 99999-0001',
      logo_url: 'https://via.placeholder.com/150/0066CC/FFFFFF?text=IE',
      status: 'active',
      balance_brl: 15000.50,
      balance_dot: 641.02,
      total_received_brl: 45000.00,
      total_received_dot: 1923.08,
      created_at: new Date('2024-01-15'),
      updated_at: new Date()
    },
    {
      id: uuidv4(),
      wallet_address: '5DAAnrj7VHTznn2AWBemMuyBwZWs6FNFjdyVXUeYum3PTXFy',
      name: 'ONG Meio Ambiente Verde',
      description: 'Proteção e preservação do meio ambiente através de ações sustentáveis.',
      category: 'meio_ambiente',
      website: 'https://meioambienteverde.org',
      email: 'info@meioambienteverde.org',
      phone: '+55 21 88888-0002',
      logo_url: 'https://via.placeholder.com/150/00AA44/FFFFFF?text=MAV',
      status: 'active',
      balance_brl: 8500.25,
      balance_dot: 363.25,
      total_received_brl: 25000.00,
      total_received_dot: 1067.52,
      created_at: new Date('2024-02-20'),
      updated_at: new Date()
    },
    {
      id: uuidv4(),
      wallet_address: '5FPBxRCvGhXSqN9jJCvAzwGYAFXaC9F46Q8PjR4FJQ3dA1eT',
      name: 'Fundação Saúde para Todos',
      description: 'Oferecimento de cuidados médicos gratuitos para populações carentes.',
      category: 'saude',
      website: 'https://saudeparatodos.org.br',
      email: 'ajuda@saudeparatodos.org.br',
      phone: '+55 31 77777-0003',
      logo_url: 'https://via.placeholder.com/150/CC0000/FFFFFF?text=SPT',
      status: 'active',
      balance_brl: 22000.75,
      balance_dot: 939.78,
      total_received_brl: 78000.00,
      total_received_dot: 3333.33,
      created_at: new Date('2023-11-10'),
      updated_at: new Date()
    }
  ];

  const donors = [
    {
      id: uuidv4(),
      wallet_address: '5GBWmgdFAMqm5ZgAA7msJ9PsdBbBnWYo3wHbKD8nMjR8Gp2e',
      name: 'Maria Silva Santos',
      email: 'maria.santos@email.com',
      phone: '+55 11 99999-1111',
      avatar_url: 'https://via.placeholder.com/100/FF6B9D/FFFFFF?text=MS',
      total_donated_brl: 2500.00,
      total_donated_dot: 106.84,
      donation_count: 12,
      created_at: new Date('2024-01-20'),
      updated_at: new Date()
    },
    {
      id: uuidv4(),
      wallet_address: '5DfhGyQdFobKM8NsWvEeAKk5EQQgYe9AydgJ7rMB6E8EuBiH',
      name: 'João Pedro Oliveira',
      email: 'joao.oliveira@email.com',
      phone: '+55 21 88888-2222',
      avatar_url: 'https://via.placeholder.com/100/4ECDC4/FFFFFF?text=JPO',
      total_donated_brl: 1800.50,
      total_donated_dot: 76.92,
      donation_count: 8,
      created_at: new Date('2024-02-15'),
      updated_at: new Date()
    },
    {
      id: uuidv4(),
      wallet_address: '5FyRaMpJiAYqxj4N9kWi3FQyH2e8FqQGJrT3X4bN7V9P8W2S',
      name: 'Ana Carolina Ferreira',
      email: 'ana.ferreira@email.com',
      phone: '+55 31 77777-3333',
      avatar_url: 'https://via.placeholder.com/100/95A5A6/FFFFFF?text=ACF',
      total_donated_brl: 3200.00,
      total_donated_dot: 136.75,
      donation_count: 15,
      created_at: new Date('2024-01-05'),
      updated_at: new Date()
    }
  ];

  const donations = [];
  
  // Gerar doações aleatórias
  for (let i = 0; i < 50; i++) {
    const randomDonor = donors[Math.floor(Math.random() * donors.length)];
    const randomOrg = organizations[Math.floor(Math.random() * organizations.length)];
    const amount = Math.floor(Math.random() * 1000) + 50;
    const currency = Math.random() > 0.5 ? 'BRL' : 'DOT';
    
    donations.push({
      id: uuidv4(),
      donor_id: randomDonor.id,
      organization_id: randomOrg.id,
      amount: amount,
      currency: currency,
      amount_brl: currency === 'BRL' ? amount : amount * 23.40,
      amount_dot: currency === 'DOT' ? amount : amount * 0.043,
      message: [
        'Continuem com o excelente trabalho!',
        'Muito feliz em poder ajudar.',
        'Espero que façam a diferença!',
        '',
        'Parabéns pela iniciativa.',
        'Que Deus abençoe o trabalho de vocês.'
      ][Math.floor(Math.random() * 6)],
      anonymous: Math.random() > 0.7,
      status: 'confirmed',
      transaction_hash: `0x${Math.random().toString(16).substr(2, 40)}`,
      created_at: new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000),
      updated_at: new Date()
    });
  }

  const withdrawals = [
    {
      id: uuidv4(),
      organization_id: organizations[0].id,
      amount: 5000.00,
      currency: 'BRL',
      amount_brl: 5000.00,
      amount_dot: 213.68,
      bank_account: '**** **** **** 1234',
      status: 'completed',
      transaction_hash: `0x${Math.random().toString(16).substr(2, 40)}`,
      created_at: new Date('2024-03-01'),
      updated_at: new Date('2024-03-01')
    },
    {
      id: uuidv4(),
      organization_id: organizations[1].id,
      amount: 200.00,
      currency: 'DOT',
      amount_brl: 4680.00,
      amount_dot: 200.00,
      bank_account: '**** **** **** 5678',
      status: 'pending',
      transaction_hash: null,
      created_at: new Date(),
      updated_at: new Date()
    }
  ];

  return {
    organizations,
    donors,
    donations,
    withdrawals
  };
};

module.exports = generateFakeData();