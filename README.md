# DonateChain

Aplicação Web3 com backend Node.js, Supabase e integração a contrato inteligente (Ink! na testnet Paseo). Este repositório inclui a API e a configuração de conexão com a blockchain.

## Sumário
- [Descrição](#descrição)
- [Rede e Contrato](#rede-e-contrato)
- [Pré-requisitos](#pré-requisitos)
- [Configuração](#configuração)
- [Como rodar (Backend)](#como-rodar-backend)
- [Como testar rápido](#como-testar-rápido)

## Descrição
- Objetivo: onateChain é uma plataforma de doações on-chain que conecta doadores a organizações verificadas, oferecendo transparência ponta a ponta: cadastro e aprovação de organizações, doações via carteira Polkadot, registro público on-chain e solicitação de saques pelas entidades. A API centraliza autenticação, persistência (Supabase) e integração com o contrato Ink! na testnet Paseo.
- Principais componentes:
  - Backend (Node.js/Express): API, autenticação JWT/Supabase, integração com contrato.
  - Supabase: persistência e serviços auxiliares.
  - Blockchain: contrato Ink! implantado na testnet Paseo.
  - Conversão de moedas: API CoinGecko.

## Rede e Contrato
- Rede: Paseo (testnet Polkadot).
- Endpoint WebSocket: configure em `PASEO_WS_ENDPOINT` no backend (.env).
- Endereço do contrato: configure em `CONTRACT_ADDRESS` no backend (.env).
- ABI do contrato: caminho em `CONTRACT_ABI_PATH` no backend (.env).

Exemplo (backend/.env):
```
PASEO_WS_ENDPOINT=
CONTRACT_ADDRESS=
CONTRACT_ABI_PATH=
```

## Pré-requisitos
- Node.js 18+ e npm ou pnpm
- Conta e projeto no Supabase (para `SUPABASE_URL` e chaves)
- Opcional (para trabalhar no contrato): Rust nightly e cargo-contract

## Configuração
1) Copie o arquivo de exemplo:
   - `backend/.env.example` → `backend/.env`
2) Preencha as variáveis:
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `JWT_SECRET` 
   - `BCRYPT_ROUNDS` 
   - `COINGECKO_API_URL`
   - `PASEO_WS_ENDPOINT`, `CONTRACT_ADDRESS`, `CONTRACT_ABI_PATH`

## Como rodar (Backend)
No terminal:
- Windows
  - cd backend
  - npm install (ou pnpm install)
  - npm run dev (ou npm start)

A API deve iniciar em http://localhost:3001 (ajuste `PORT` no .env se necessário).

## Como testar rápido
- Health check da API:
  - curl http://localhost:3001/health
- Verifique logs do backend para confirmar conexão à Paseo e carregamento do contrato (ENDPOINT, ADDRESS e ABI).
