# DonateChain 🌎🟢

Web3 application with a **Node.js backend**, **Supabase**, and **integration with an Ink! smart contract**.  
The contract was **deployed on the Polkadot Paseo Testnet**, specifically on the **Pop parachain (Pop Network Testnet)** — a network dedicated to testing and deploying Ink! smart contracts.

This repository includes the **API** and **blockchain connection setup**.

---

## 📖 Table of Contents
- [Description](#description)
- [Deployment](#deployment)
- [Network and Contract](#network-and-contract)
- [Prerequisites](#prerequisites)
- [Configuration](#configuration)
- [How to Run (Backend)](#how-to-run-backend)
- [Quick Test](#quick-test)

---

## 🧩 Description

**DonateChain** is an on-chain donation platform that connects donors with verified organizations, ensuring **end-to-end transparency**.  
It allows organization registration, approval, donations through **Polkadot wallets**, public on-chain records, and withdrawal requests by the entities.

**Architecture Overview:**
- **Backend (Node.js/Express):** API, JWT/Supabase authentication, smart contract integration.
- **Supabase:** Persistence and auxiliary services.
- **Blockchain:** Ink! contract deployed on the **Paseo testnet**, using the **Pop parachain**.
- **Currency Conversion:** CoinGecko API.

---

## 🚀 Deployment

- **Frontend:** https://latin-hack2025-tptz.vercel.app/  
- **Backend:** https://latinhack2025-production.up.railway.app/  
- **Contract ABI:** [ABI/smart_contracts.json](ABI/smart_contracts.json)  
- **Smart Contract Address (Pop Network Testnet):**  
  `14aF3VsP5LWA84bimHUYRvsaAv9meS4EZeBogkkT5kDGZYgQ`

> 🟢 **Note:** The smart contract was deployed on the **Polkadot Paseo Testnet**, through the **Pop parachain**, which serves as a dedicated network for testing Ink! contracts.

---

## 🌐 Network and Contract

- **Network:** Paseo (Polkadot Testnet)  
- **Parachain:** Pop Network Testnet  
- **WebSocket Endpoint:** configure in `PASEO_WS_ENDPOINT` (backend `.env`)  
- **Contract Address:** configure in `CONTRACT_ADDRESS` (backend `.env`)  
- **Contract ABI Path:** configure in `CONTRACT_ABI_PATH` (backend `.env`)

Example (`backend/.env`):

    PASEO_WS_ENDPOINT=wss://rpc.paseo.testnet.onpop.io
    CONTRACT_ADDRESS=14aF3VsP5LWA84bimHUYRvsaAv9meS4EZeBogkkT5kDGZYgQ
    CONTRACT_ABI_PATH=./abi/smart_contracts.json

---

## 🧪 Full Testing Documentation

Check out the complete test flow, from frontend interaction to smart contract verification, in:  
🔗 [test/README.md](test/README.md)


---

## ⚙️ Prerequisites

- Node.js 18+ and npm or pnpm  
- Supabase account and project (for `SUPABASE_URL` and keys)  
- Optional (for smart contract development): Rust nightly and `cargo-contract`

---

## 🧾 Configuration

1. Copy the example environment file:  
   `backend/.env.example` → `backend/.env`

2. Fill in the variables:

```
    SUPABASE_URL=
    SUPABASE_ANON_KEY=
    SUPABASE_SERVICE_ROLE_KEY=
    JWT_SECRET=
    BCRYPT_ROUNDS=
    COINGECKO_API_URL=
    PASEO_WS_ENDPOINT=
    CONTRACT_ADDRESS=
    CONTRACT_ABI_PATH=
```

---

## ▶️ How to Run (Backend)

In the terminal:

    cd backend
    npm install
    npm run dev

The API should start at:  
👉 http://localhost:3001  

(You can change the port in `.env` if needed.)

---

## ⚡ Quick Test

**API Health Check:**

    curl http://localhost:3001/health

Check backend logs to confirm connection to **Paseo (Pop Network Testnet)** and successful loading of the **contract ABI**.

---

This repository demonstrates:
- A **Web3 backend (Node.js)** integrated with **Supabase** and **Ink! smart contracts**.
- Deployment on the **Polkadot Paseo Testnet**, using the **Pop parachain** for contract hosting.

> ✅ The DonateChain contract and API setup serve as a foundation for developing transparent, blockchain-based donation platforms.

---
