## Table of Contents

<details>
  <summary><a href="#1-introduction">1. Introduction</a></summary>
</details>

<details>
  <summary><a href="#2-application-overview">2. Application Overview</a></summary>
  <ul>
    <li>
      <a href="#21-project-scope">2.1. Project Scope</a>
      <ul>
        <li><a href="#211-porter-5-forces-model">2.1.1. Porter's 5 Forces Model</a></li>
        <li><a href="#212-swot-analysis-of-partner-institution">2.1.2. SWOT Analysis of Partner Institution</a></li>
        <li><a href="#213-solution">2.1.3. Solution</a></li>
        <li><a href="#214-value-proposition-canvas">2.1.4. Value Proposition Canvas</a></li>
        <li><a href="#216-business-model-canvas">2.1.5. Business Model Canvas</a></li>
      </ul>
    </li>
    <li><a href="#22-personas">2.2. Personas</a></li>
  </ul>
</details>

<details>
  <summary><a href="#3-application-project">3. Application Project</a></summary>
  <ul>
    <li><a href="#31-high-fidelity-prototype">3.1. High-Fidelity Prototype</a></li>
  </ul>
</details>

<details>
  <summary><a href="#4-conclusions-and-future-work">4. Conclusions and Future Work</a></summary>
</details>

<details>
  <summary><a href="#5-references">5. References</a></summary>
</details>

# 1. Introduction

The *DonateChain* platform aims to transform the way social projects receive support on a global scale. Through the use of blockchain technology and stablecoins, the system seeks to make the donation process simpler, faster, and more transparent. With just a few clicks, anyone can contribute to a social cause while precisely tracking how the donated funds are allocated and used.

All transactions carried out on the platform are recorded in a public and secure system, ensuring trust, traceability, and transparency throughout the entire donation process. Furthermore, the application addresses one of the main challenges of international donations: the donor can send funds using the stablecoin of their choice, such as USDC or USDT, while the recipient organization receives the amount directly in its digital wallet, in the stablecoin corresponding to the local currency — such as BRZ in the case of Brazil.

This model eliminates currency conversion processes, banking bureaucracy, and intermediary fees, ensuring that the maximum possible value of the donation reaches its final destination. In this way, *DonateChain* establishes a global environment for supporting social causes, where each donation is direct, auditable, and focused on generating real social impact.

# 2. Application Overview

## 2.1. Project Scope

### 2.1.1. Porter's 5 Forces Model

*DonateChain* is positioned at the intersection of technology (blockchain, bridges, stablecoins) and the donation/NGO market. According to The Giving Block’s Annual Report, more than US$ 1 billion in cryptocurrency was donated to social causes in 2024, and about 70% of the largest institutions listed by Forbes already accept crypto donations—demonstrating real growth and demand for transparency and innovation in this sector. This scenario offers technical advantages, such as on-chain tracking and fast transactions, but also presents critical dependencies—such as stablecoin issuers, cross-chain infrastructure, and regulatory and security risks.

<div align="center">

<sub>Figure 1 - Porter's 5 Forces Model</sub>

<img src="assets/five-forces.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

**Competitor Rivalry – Moderate**<br>
The market already includes major players such as The Giving Block, Giveth, Gitcoin, Every, and Binance Charity, making competition intense. Differentiation mainly relies on reputation, partnerships, fees, and security. Since many features are easily replicable, competitive advantage depends on trust, compliance, and regional presence. Focusing on local integration (e.g., PIX + BRZ), partnerships with national exchanges, and on-chain transparency can position DonateChain as a regional leader in crypto donations across Brazil and Latin America.

**Threat of new entrants – Moderate**<br>
Launching new blockchain-based donation platforms is technically accessible due to the availability of SDKs and white-label solutions. However, gaining trust, ensuring regulatory compliance (AML/KYC), and obtaining liquidity in local stablecoins are significant barriers. Platforms like The Giving Block already have strong partnerships and brand presence, making entry challenging. Starting in regional niches, such as Brazil, by leveraging local stablecoins (like BRZ from Transfero), can reduce friction and create a competitive advantage.

**Threat of substitute products – High**<br>
The main alternatives are traditional donation methods (bank transfers, credit cards, and platforms such as GoFundMe, Catarse, and Giveth). While these methods are familiar, they involve high fees and low transparency. According to the World Bank (2025), the global average remittance cost is around 6%, highlighting the opportunity for cheaper, more traceable blockchain solutions. DonateChain’s competitive edge lies in cost reduction, full transparency of transactions, and ease of use.

**Bargaining power of customers – High**<br>
Customers include donors and beneficiary organizations. Donors have many options (PIX, PayPal, crowdfunding, or other DApps), while NGOs seek immediate liquidity and accounting integration. Platforms like Donorbox and The Giving Block demonstrate that simple and reliable solutions attract more institutions. To reduce customer power, DonateChain must offer exclusive benefits, such as direct receipt in local stablecoins, impact dashboards, and transaction proofs, thereby adding value and building loyalty.

**Supplier Bargaining Power – Moderate**<br>
The main suppliers are stablecoin issuers (USDC, USDT, BRZ) and infrastructure providers (bridges, exchanges, and on/off-ramp services like Coinbase Commerce and BitPay). Since a few issuers control most of the global liquidity (CoinMarketCap, 2025), there is significant dependence on these entities. Changes in compliance policies or currency stability can directly impact the system. Mitigation strategies include diversifying stablecoins, using multiple bridges (such as Hop Exchange and Connext), and forming strategic partnerships with local liquidity providers.

### 2.1.2. SWOT Analysis of Partner Institution

The SWOT analysis is a strategic tool used to evaluate the internal and external environment of an organization, identifying internal strengths and weaknesses as well as external opportunities and threats. This analysis is essential to understand the factors that can influence DonateChain’s performance — from donor and organization adoption to regulatory and technological challenges. By mapping these elements, it becomes possible to guide strategies that strengthen competitive advantages, minimize risks, and leverage emerging opportunities in the market.

<div align="center">

<sub>Figure 2 - Swot Analysis Model</sub>

<img src="assets/swot-analysis.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

**Strengths:**<br>
- **Full transparency:** all transactions are recorded on-chain, allowing public auditing and increasing donor trust.
- **Low transaction cost:** the use of stablecoins and bridges reduces fees compared to traditional international transfers and donations.
- **Speed and accessibility:** international donations are processed within minutes, with no banking intermediaries.
- **Strategic regional focus:** integration with PIX and the BRZ stablecoin provides a competitive edge in Brazil and Latin America.
- **Innovation and traceability:** automated impact reports and receipts add value for NGOs and boost engagement.

**Weaknesses:**<br>
- **Dependence on external infrastructure:** stablecoin issuers, bridges, and liquidity providers are critical points of reliance.
- **Regulatory barriers:** uncertainties regarding crypto legislation and compliance requirements (AML/KYC).
- **Limited initial trust:** the general public still associates cryptocurrencies with risk and volatility.
- **Need for digital education:** NGOs and donors may have limited familiarity with using crypto assets.
- **Low technical differentiation:** functionalities can be quickly replicated by larger competitors.

**Opportunities:**<br>
- **Global growth:** according to reports such as The Giving Block Annual Report (2025), crypto donations have surpassed US$ 1 billion and continue to grow.
- **Regional expansion:** few players focus on Brazil and Latin America, creating room for local leadership.
- **Adoption of local stablecoins:** using BRZ and forming partnerships with national exchanges can improve access and reduce barriers.
- **Strategic partnerships:** integration with NGOs, exchanges, and traditional crowdfunding platforms can expand reach and credibility.
- **Demand for transparency and traceability:** governments and donors increasingly value solutions that prove how funds are used.

**Threats:**<br>
- **Established competition:** players like The Giving Block, Gitcoin, and Binance Charity already hold strong reputations and global partnerships.
- **Regulatory risks:** changes in rules for stablecoins and VASPs could restrict operations.
- **Market volatility:** instability in digital assets can affect user confidence.
- **Technological dependence:** failures in bridges or service providers could disrupt operations.
- **Preference for traditional channels:** some donors still favor conventional methods (banks, credit cards, PIX).

### 2.1.3. Solution

This section presents the proposed solution developed to address the main challenges identified in the international donation process. The focus is on creating a system that combines technical efficiency, security, and transparency, using blockchain technology as the foundation to track transactions, automate operations, and reduce costs.

**Problem to be solved:** <br> 
Difficulty in making international donations quickly, transparently, and at a low cost. The current model depends on financial intermediaries, faces high currency conversion fees, and lacks traceability regarding how resources are used.

**Available data:** <br> 
Information from crypto donation platforms such as The Giving Block and Gitcoin was analyzed, along with data on international remittance costs from the World Bank and the use of stablecoins such as USDC, USDT, and BRZ, as well as regulatory guidelines for digital transactions.

**Proposed solution:** <br> 
Development of a platform based on blockchain technology and smart contracts that enables international donations using stablecoins. The system records all transactions on a public network, ensuring transparency, security, and traceability.

**How to use the solution:** <br> 
The donor accesses the platform, selects a registered NGO, chooses the preferred stablecoin, and confirms the transaction through a digital wallet. The organization automatically receives the amount in the stablecoin equivalent to its local currency.

**Expected benefits:** <br>
Reduction in transaction costs and processing time, increased transparency in the use of resources, strengthened trust between donors and organizations, and encouragement of the use of more accessible and secure financial technologies.

**Success criteria and how it will be evaluated:** <br>
The solution will be considered successful if it demonstrates the correct functioning of smart contracts, a significant reduction in donation fees and processing times, and positive validation from users and NGOs in usability testing.

### 2.1.4. Value Proposition Canvas

 The Value Proposition Canvas below addresses two main segments of DonateChain: (1) NGOs — represented by the persona “Lucas Andrade” — and (2) International Donors (individuals). For each segment, we detail the Jobs, Pains, and Gains (Customer Profile) and map how the value proposition responds with Products & Services, Pain Relievers, and Gain Creators (Value Map).

<div align="center">

<sub>Figure 3 - Value Proposition Canvas NGO Focus</sub>

<img src="assets/Canvas 1_ NGO Segment.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

---
<div align="center">

<sub>Figure 4 - Value Proposition Canvas International Donor Focus</sub>

<img src="assets/Canvas 1_ NGO Segment.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

**Target Segments**
- NGO (manager: persona “Lucas Andrade”)
- Donor (international individual)

## Customer Profile — NGO

**Customer Jobs:**  
- Ensure predictable funding inflow for projects.  
- Receive international donations with local liquidity (BRL/BRZ) and low friction.  
- Provide transparent reporting to boards, auditors, and donors.  
- Reduce operational costs (fees, exchange rates, intermediaries).  
- Comply with governance and regulatory requirements (KYC/AML).  
- Integrate donations into financial/ERP systems and impact reports.  

**Pains:**  
- High fees and delays in international donation transfers.  
- Lack of traceability and difficulty proving how funds are used.  
- Banking bureaucracy and currency exchange barriers.  
- Donor distrust due to low transparency.  
- Limited technical knowledge of crypto and wallets among staff.  
- Complex integration with internal processes (accounting/reports).  

**Gains:**  
- Fast receipt in local stablecoin (e.g., BRZ) with lower cost.  
- Public on-chain audit and automatic receipts.  
- Increased credibility and fundraising potential with global donors.  
- Impact dashboard and transaction history for accountability.  
- Simple integration with internal workflows (exports, APIs).  
- Reduced exchange rate risk and predictable cash flow.  

## Value Map — NGO

**Products & Services:**  
- DonateChain web platform for NGO registration, listing, and receiving donations.  
- Donation smart contract (record, balance, history, withdrawal).  
- Integration with stablecoins (USDC/USDT) and local stablecoin (BRZ).  
- Impact dashboard and exportable reports.  
- Basic compliance module (registration, verification, audit trails).  
- Documentation/user guide and support.  

**Pain Relievers:**  
- Eliminates intermediaries and reduces fees/delays with on-chain donations.  
- Immutable public record of donations and withdrawals (auditable proof).  
- Direct conversion to local stablecoin, avoiding exchange bureaucracy.  
- Simplified flows and guided UX for non-technical teams.  
- APIs/exports for accounting and reporting.  

**Gain Creators:**  
- Transparency that strengthens reputation and donor trust.  
- Global fundraising in donors’ preferred currencies.  
- Metrics and dashboards showing near real-time impact.  
- Automatic notifications and donation receipts.  
- Foundation for local partnerships (e.g., PIX via on/off-ramps).  

## Customer Profile — Donor

**Customer Jobs:**  
- Donate safely and quickly to trustworthy causes.  
- Choose preferred currency/network and track fund usage.  
- Obtain receipts and history for personal or tax benefits.  
- Minimize fees and friction in international transfers.  

**Pains:**  
- Lack of transparency about donation destination and usage.  
- High fees and long processing times in traditional systems.  
- Doubts about legitimacy and compliance of institutions.  
- Complex crypto experience (wrong address, networks, fees).  

**Gains:**  
- Donate in a few clicks using existing wallets (MetaMask/Trust).  
- Receipt with on-chain hash and audit trail.  
- Lower fees and faster transactions.  
- Curated NGO information (impact, metrics, history).  

## Value Map — Donor

**Products & Services:**  
- NGO catalog with detailed pages and metrics.  
- Donation checkout supporting USDC/USDT and popular networks.  
- Wallet connect and/or guided wallet creation.  
- Accessible on-chain history and receipts.  

**Pain Relievers:**  
- Full transparency (hash, contract balance, withdrawals).  
- UI that prevents common errors (network, address, amount).  
- Verified NGO legitimacy/compliance information.  
- Clear calculation of fees and net amounts received by the NGO.  

**Gain Creators:**  
- Cause/country-based and donor preference recommendations.  
- Post-donation recognition and impact updates.  
- Exportable receipts and integration with personal tools.  



### 2.1.5 Business Model Canvas

 This Business Model Canvas describes DonateChain’s business model as an **on-chain donation platform** connecting **global donors** to **NGOs** (initially focused on **Brazil/LatAm**), offering **transparency**, **lower costs**, and **local liquidity** through **stablecoins**.

<div align="center">

<sub>Figure 5 - Business Model Canvas</sub>

<img src="assets/business-model-canvas.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

---

## Key Partners
- Stablecoin issuers and providers: **USDC, USDT, BRZ (Transfero)**.  
- On/Off-ramps and exchanges: **integrations with PIX/BRL and local liquidity**.  
- Web3 infrastructure providers: **bridges (Hop, Connext), RPCs, indexers**.  
- Wallets: **MetaMask, Trust Wallet (via WalletConnect)**.  
- NGOs and impact networks: **curation, validation, and go-to-market**.  
- Compliance and legal: **consulting for KYC/AML and regulatory requirements**.  
- Cloud/DevOps: **hosting, observability, and security**.  

---

## Key Activities
- **Development and maintenance** of the platform (frontend Next.js/TypeScript, backend Node/Express).  
- **Smart contract evolution and auditing** (Ink!/Substrate).  
- **Integrations** with wallets, bridges, stablecoins, and on/off-ramps.  
- **Curation, onboarding, and verification** of NGOs (compliance/legitimacy).  
- **Support and operations** for NGOs and donors.  
- **Risk, security, and compliance monitoring**.  
- **Partnerships, marketing, and community management**.  

---

## Key Resources
- **Technical team** (web, blockchain, security, compliance).  
- **Source code**: frontend (Next.js), backend (Express), smart contracts (Ink!).  
- **Cloud infrastructure**, monitoring, and CI/CD.  
- **Liquidity partnerships** and crypto providers.  
- **Brand, reputation, and base of NGOs/donors**.  
- **Documentation and onboarding/compliance playbooks**.  

---

## Value Propositions
- **Full transparency**: donations are recorded on-chain and auditable by anyone.  
- **Lower cost and faster international transfers**.  
- **Local liquidity**: receiving funds in BRL-pegged stablecoins (e.g., BRZ).  
- **Impact dashboard**, history, and receipts with on-chain hash verification.  
- **Simplified UX** for NGOs and donors (wallet connect, guided flows).  
- **Foundation for local partnerships (PIX)** and regional LatAm expansion.  

---

## Customer Relationships
- **Assisted onboarding support** for NGOs (documentation + human support).  
- **Self-service** for donors with contextual help.  
- **Active community** and continuous communication (impact updates, newsletter).  
- **SLA and support channels** (email, chat) according to plan.  

---

## Channels
- **Web platform** (app.donatechain).  
- **Wallet integrations** (WalletConnect).  
- **Partnerships** with NGOs, impact hubs, and local exchanges.  
- **Digital marketing**: SEO, educational content, and Web3/Impact events.  
- **APIs/exports** for NGO accounting integrations.  

---

## Customer Segments
- **NGOs in Brazil/LatAm** receiving international donations.  
- **Global crypto donors** who value transparency and efficiency.  
- **Institutional partners** (philanthropic funds, ESG companies) — expansion target.  

---

## Cost Structure
- **R&D and personnel** (engineering, product, design, compliance).  
- **Infrastructure** (cloud, RPCs, monitoring, security).  
- **Smart contract audits** and legal/insurance consulting.  
- **Marketing, partnerships, and support**.  
- **Integration costs** with liquidity and on/off-ramp providers.  

---

## Revenue Streams
- **Service fee per transaction** (small percentage + cap).  
- **Subscription plans for NGOs** (tiers with advanced features: reports, SLA, integrations).  
- **Withdrawal/settlement fees** for conversions and local liquidity (when applicable).  
- **B2B/white-label partnerships** for institutions and campaigns.  
- **Grants and sponsorships** from the Web3/Impact ecosystem (initial phase).  

## 2.2. Personas

The creation of the persona aims to clearly represent the target audience profile of the platform. The persona below was developed based on the context of social organizations seeking to modernize their fundraising processes and make them more transparent and efficient through the use of blockchain technology and stablecoins.

<div align="center">

<sub>Figure 6 - Persona 1</sub>

<img src="assets/persona-lucas.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

The persona of Lucas Andrade represents an engaged professional focused on social impact and interested in technological innovation. His daily routine and challenges reflect the difficulties faced by many NGOs in Brazil, especially regarding bureaucracy and the lack of transparency in international donations. Based on this profile, the proposed solution seeks to address his main needs — simplicity, security, traceability, and local integration — ensuring alignment with the real demands of the target audience and contributing to the overall success of the project.

# 3. Application Project

## 3.1. High-Fidelity Prototype

The high-fidelity prototype was developed to represent the real user experience within the DonateChain platform, demonstrating the complete user flow — from registration to the completion of a donation.

For the interface development, we used V0 by Vercel, a tool that enables the automatic generation of front-end components in React with Next.js, ensuring agility and visual consistency. After designing and adjusting the layout, the prototype was implemented and deployed for navigation and interactive testing.

<div align="center">

<sub>Figure 7 - Home and Login</sub>

<img src="assets/tela-1.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

The home screen presents the core purpose of the platform: transforming global donations into local impact. The user finds quick action buttons to start a donation or register an organization. Below, there is a brief explanation of the benefits of using blockchain — emphasizing speed, transparency, and global reach.

In the following screens, the user enters basic information (name, email, and password). The focus is on simplicity and security, allowing new donors to create an account quickly and proceed to personalize their experience. Next, the user defines donation preferences by selecting the country, the desired stablecoin (such as USDC or USDT), and areas of interest (education, health, environment, etc.). This allows the system to recommend organizations aligned with the donor’s profile and values. Then, the user can either create a new digital wallet automatically or connect an existing one (for example, via MetaMask or Trust Wallet). This blockchain wallet integration ensures that all transactions are secure and auditable.

<div align="center">

<sub>Figure 8 - User Dashboard</sub>

<img src="assets/tela-2.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

After logging in, the donor accesses the main dashboard, where they can view the total amount donated, the number of supported organizations, and the complete transaction history on the blockchain. Each donation is recorded in a traceable manner, reinforcing trust and transparency.

<div align="center">

<sub>Figure 9 - Information Organization</sub>

<img src="assets/tela-3.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

Each organization has a dedicated page displaying information about its mission, background, impact, and achieved results. The user can verify amounts already received, the number of supporters, and social impact metrics before making a donation.

<div align="center">

<sub>Figure 10 - Transaction</sub>

<img src="assets/tela-4.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

On the donation screen, the donor selects the stablecoin and amount to send. The system shows real-time automatic conversion to the organization’s local currency (such as BRL via BRZ). A donation summary is displayed, including the network fee and the total amount received by the NGO.

<div align="center">

<sub>Figure 11 - Transaction Confirmation</sub>

<img src="assets/tela-5.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

After completing the donation, the user sees a success confirmation screen with the blockchain transaction hash, enabling public auditing. There is also an option to make a new donation or access the full donation history.

The prototype reflects the DonateChain project’s core values of simplicity, security, and transparency, ensuring that each stage of the user journey is intuitive and verifiable — strengthening the bond of trust between donors and social organizations.

# 4. Conclusions and Future Work

This work delivered a functional prototype of a donation platform that prioritizes transparency and auditability by combining a modern web stack (Next.js/TypeScript on the frontend and Node.js/Express on the backend) with smart contracts written in Ink! for the Substrate/Polkadot ecosystem. The system architecture was validated end‑to‑end using mocked data and a simulated contract service, enabling rapid iteration of user flows while the on‑chain integration matures.

On the front end, development was carried out using V0 by Vercel, an artificial intelligence–based tool that automatically generates React components and complete layouts in Next.js, following best practices in design systems and accessibility. This approach enabled the rapid creation of consistent and responsive interfaces, reducing prototyping time and ensuring visual alignment between design and implementation. The generated code was later manually refined to integrate with the application’s services and enhance the overall user experience.

On the backend, we implemented REST endpoints for organizations, donations, withdrawals, and currency conversion, accompanied by middleware for CORS, JSON parsing, request logging, and a health‑check. The contract service was intentionally mocked to emulate blockchain behavior (transaction hash, block number, gas cost, latency), which allowed the frontend to interact with realistic responses without depending on a live node. The currency service offers cached conversion between BRL and DOT using mocked rates, supporting accurate balance updates and aggregated statistics. This approach accelerated development and provided a stable base for UI/UX validation and stakeholder feedback.

On the smart contracts side, the DonationPlatform contract encapsulates core business rules: organization registration, payable donations, capped donation history, queries (balance, data, history, listing), and controlled withdrawals by the organization itself. We added events (DonationReceived, Withdrawal, OrganizationRegistered) to support on‑chain transparency and off‑chain indexing, and enforced input validation and safe arithmetic to reduce common failure modes. Unit tests (ink::test) covered both positive scenarios and error handling (invalid names, zero donations, unregistered recipients, insufficient balance), contributing to correctness and maintainability.

From an engineering standpoint, we established a reproducible build path for Ink! (Rust nightly, wasm32 target, cargo‑contract) within WSL on Windows. During compilation, we identified and resolved a missing component issue (rust‑src for the nightly toolchain), documenting the fix and reinforcing the importance of environment parity. Overall, the prototype demonstrates feasibility: the user experience, API contract, and on‑chain model are consistent, and the system is ready to replace mocked components with production‑grade integrations.

# 5. References

CIRCLE. USDC stablecoin. CoinMarketCap. Available at: [https://coinmarketcap.com/currencies/usdc/](https://coinmarketcap.com/currencies/usdc/). Accessed on: Oct. 10, 2025.

CONNEXT. Connext Network. Available at: [https://connext.network/](https://connext.network/). Accessed on: Oct. 10, 2025.

FATF. Financial Action Task Force – Guidelines for VASPs and stablecoins. Available at: [https://www.fatf-gafi.org/](https://www.fatf-gafi.org/). Accessed on: Oct. 10, 2025.

GIVETH. Giveth – Blockchain-based donation platform. Available at: [https://giveth.io/](https://giveth.io/). Accessed on: Oct. 10, 2025.

GITCOIN. Gitcoin – Crowdfunding platform for crypto projects. Available at: [https://gitcoin.co/](https://gitcoin.co/). Accessed on: Oct. 10, 2025.

HOP PROTOCOL. Hop Exchange – Technical documentation on interoperability. Available at: [https://hop.exchange/](https://hop.exchange/). Accessed on: Oct. 10, 2025.

THE GIVING BLOCK. Annual Report 2025 – Crypto philanthropy and NGO adoption. Available at: [https://thegivingblock.com/](https://thegivingblock.com/). Accessed on: Oct. 10, 2025.

THE GIVING BLOCK. List of NGOs accepting cryptocurrency donations. Available at: [https://thegivingblock.com/](https://thegivingblock.com/). Accessed on: Oct. 10, 2025.

TRANSFERO. BRZ – BRL-backed stablecoin: use and purpose. Available at: [https://www.transfero.com.br/](https://www.transfero.com.br/). Accessed on: Oct. 10, 2025.

WORLD BANK. Remittance Prices Worldwide – Average remittance costs and channel comparison. Available at: [https://remittanceprices.worldbank.org/](https://remittanceprices.worldbank.org/). Accessed on: Oct. 10, 2025.

BINANCE CHARITY. Cryptocurrency donation platform. Available at: [https://www.binance.charity/](https://www.binance.charity/). Accessed on: Oct. 10, 2025.


