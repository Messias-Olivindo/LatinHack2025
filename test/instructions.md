# How to Test the **DonateChain** Application 🌎🟢

This document aims to explain **how to test the smart contract developed in Rust using the ink! framework**.  
There are two main ways to interact with the contract:

1. Using the official web interface **Substrate Contracts UI**.  
2. Using the custom interface generated in the project’s **V0 version**.

---

## 🧪 Testing with Substrate Contracts UI

The **DonateChain** contract was deployed using **ink! v5** on the **Pop Network Testnet**, which is a **parachain dedicated to deploying and testing ink! smart contracts**.  
> 💡 The Pop Network is part of the **Polkadot Paseo Testnet** ecosystem — it is **equivalent to a deployment on the Paseo network**, but optimized for testing ink! smart contracts.

---

### 1. Obtain Pop Testnet Tokens

To interact with the contract, you will need **Pop network tokens**.  
Follow the steps below:

a. **Get PAS tokens** from the official Paseo Testnet faucet:  
👉 [https://faucet.polkadot.io/](https://faucet.polkadot.io/)  
<img src="assets/paseoFaucet.png" width="400">

b. **Convert your PAS tokens into POP tokens** using the following website:  
👉 [https://onpop.io/network/onboard/](https://onpop.io/network/onboard/)  
<img src="assets/popOnboarding.png" width="400">

---

### 2. Access the Substrate Contracts UI

Go to: 👉 [https://ui.use.ink/](https://ui.use.ink/)  
<img src="assets/ui1.png" width="600">

---

### 3. Configure the Testing Environment

Select:
- **Version:** `ink! v5`
- **Network:** `Pop Network Testnet`

> 🔗 The Pop Network is the dedicated parachain for ink! smart contracts within the **Polkadot Paseo Testnet**.

<div align="center">
<img src="assets/inkVersion.png" width="400">
<img src="assets/network.png" width="400">
</div>

---

### 4. Add the Deployed Contract

Click **Add new contract** → choose the option **Use On-Chain Contract Address**.

<div align="center">
<img src="assets/addContract.png" width="400">
<img src="assets/addressCont.png" width="400">
</div>

---

### 5. Enter the Contract Address

Paste the following **on-chain contract address (hash)**:

```
14aF3VsP5LWA84bimHUYRvsaAv9meS4EZeBogkkT5kDGZYgQ
```


<img src="assets/inputAddress.png" width="400">

---

### 6. Interact with the Contract

After adding the contract, you can **execute its functions, send transactions, and view the results directly through the interface**.

<img src="assets/interactContract.png" width="600">

---

## 🌐 Testing with the Application Frontend

In addition to direct interaction with the smart contract, a **web application** was also developed to demonstrate the complete functionality of the **DonateChain** platform.  
This interface was built using **V0** for the frontend and **deployed on Vercel**, while the **backend**, built in **Node.js**, acts as a bridge between the site and the **smart contract deployed on the blockchain**.

👉 Access the application here: **https://latin-hack2025-tptz.vercel.app/**

---

### 🚀 Platform Usage Flow

Through the web application, you can test every stage of the solution, simulating both the **investor** and **organization** experiences.

#### 👤 As an Investor:
- Register on the platform.  
- View **available organizations** and their respective projects.  
- **Donate** to projects from different regions of the world, interacting directly with the smart contract.

#### 🏢 As an Organization:
- Register a **new project**, which will automatically be **stored on the blockchain**.  
- Check the **history of received transactions**.  
- Manage project statuses and track received contributions.

---

This integrated approach between **frontend, backend, and blockchain** represents the **full vision of DonateChain** — a decentralized platform that connects donors and organizations in a transparent and traceable way.

<div align="center">
<img src="assets/donateChain.png" width="600">
</div>
