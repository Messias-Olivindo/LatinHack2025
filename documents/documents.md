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
    <li><a href="#31-architecture-diagram">3.1. Architecture Diagram</a></li>
    <li><a href="#32-high-fidelity-prototype">3.2. High-Fidelity Prototype</a></li>
  </ul>
</details>

<details>
  <summary><a href="#4-conclusions-and-future-work">4. Conclusions and Future Work</a></summary>
</details>

<details>
  <summary><a href="#5-references">5. References</a></summary>
</details>

# 1. Introduction

A plataforma *Nome* tem como objetivo transformar a forma como projetos sociais recebem apoio em escala global. Por meio da utilização de tecnologia blockchain e stablecoins, o sistema busca tornar o processo de doações mais simples, ágil e transparente. Com apenas alguns cliques, qualquer pessoa pode contribuir para uma causa social, acompanhando de maneira precisa a destinação e a utilização dos recursos enviados.

Todas as transações realizadas na plataforma são registradas em um sistema público e seguro, o que garante confiança, rastreabilidade e transparência em todo o fluxo de doações. Além disso, a aplicação propõe uma solução para um dos principais desafios das doações internacionais: o doador pode enviar recursos na stablecoin de sua preferência, como USDC ou USDT, enquanto a organização beneficiada recebe o valor diretamente em sua carteira digital, na stablecoin correspondente à moeda local, como o BRZ, no caso do Brasil.

Esse modelo elimina processos de conversão cambial, burocracias bancárias e taxas intermediárias, assegurando que o valor máximo possível da doação chegue ao seu destino final. Dessa forma, a *Nome* estabelece um ambiente global de apoio a causas sociais, no qual cada doação é direta, auditável e voltada à geração de impacto social real.

# 2. Application Overview

## 2.1. Project Scope

### 2.1.1. Porter's 5 Forces Model

O *Nome* posiciona-se na interseção entre tecnologia (blockchain, bridges, stablecoins) e o mercado de doações/ONGs. De acordo com o relatório anual de The Giving Block, mais de US$ 1 bilhão em cryptocurrency foram doados para causas sociais em 2024, e cerca de 70% das maiores instituições listadas pela Forbes já aceitam doações em cripto, mostrando crescimento e demanda reais por transparência e inovação nesse setor. Esse cenário oferece vantagens técnicas, como rastreamento on-chain e rapidez nas transações, mas também apresenta dependências críticas — como emissores de stablecoins, infraestrutura cross-chain — e riscos relacionados à regulação e segurança.

<div align="center">

<sub>Figure 1 - Porter's 5 Forces Model</sub>

<img src="assets/five-forces.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

**Competitor Rivalry – Moderate**<br>
O mercado já conta com grandes players, como The Giving Block, Giveth, Gitcoin, Every e Binance Charity, o que torna a concorrência intensa. A diferenciação ocorre principalmente por reputação, parcerias, taxas e segurança. Como as funcionalidades são facilmente replicáveis, a vantagem competitiva depende da confiança, do compliance e da atuação regional. Focar em integração local (ex.: PIX + BRZ), parcerias com exchanges nacionais e transparência on-chain pode posicionar a plataforma como líder regional em doações cripto no Brasil e América Latina.

**Threat of new entrants – Moderate**<br>
A entrada de novas plataformas de doação via blockchain é tecnicamente acessível, graças à disponibilidade de SDKs e soluções white-label. No entanto, conquistar confiança, garantir compliance regulatório (AML/KYC) e obter liquidez em stablecoins locais são barreiras relevantes. Plataformas como The Giving Block já têm grande presença e parcerias consolidadas, o que dificulta a entrada de novos competidores. Iniciar em nichos regionais, como o Brasil, aproveitando o uso de stablecoins locais (como o BRZ, da Transfero), pode reduzir atritos e criar vantagem competitiva.

**Threat of substitute products – High**<br>
As principais alternativas são métodos tradicionais de doação (transferências bancárias, cartões e plataformas como GoFundMe, Catarse e Giveth). Apesar da familiaridade desses meios, eles envolvem altas taxas e pouca transparência. Segundo o World Bank (2025), o custo médio global de remessas é de cerca de 6%, indicando espaço para soluções blockchain mais baratas e rastreáveis. O diferencial competitivo da plataforma está na redução de custos, transparência total das transações e simplicidade no uso.

**Bargaining power of customers – High**<br>
Os compradores incluem doadores e organizações beneficiadas. Doadores possuem várias alternativas (PIX, PayPal, crowdfunding ou outras DApps), enquanto as ONGs buscam liquidez imediata e integração contábil. Plataformas como Donorbox e The Giving Block mostram que soluções simples e confiáveis atraem mais instituições. Para reduzir o poder dos compradores, a plataforma deve oferecer benefícios exclusivos, como recebimento direto em stablecoins locais, dashboards de impacto e comprovantes, agregando valor e fidelizando usuários.

**Supplier Bargaining Power – Moderate**<br>
Os principais fornecedores são emissores de stablecoins (USDC, USDT, BRZ) e provedores de infraestrutura (bridges, exchanges e serviços de on/off-ramp como Coinbase Commerce e BitPay). Como poucos emissores concentram a maior parte da liquidez global, há dependência significativa dessas entidades (CoinMarketCap, 2025). Mudanças em políticas de compliance ou estabilidade das moedas podem impactar diretamente o sistema. A mitigação envolve diversificar stablecoins, utilizar múltiplas bridges (como Hop Exchange e Connext) e firmar parcerias estratégicas com provedores locais de liquidez.

### 2.1.2. SWOT Analysis of Partner Institution

> Preencha aqui

<div align="center">

<sub>Figure 2 - Swot Analysis Model</sub>

<img src="" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

**Strengths:**<br>

> Preencha aqui

**Weaknesses:**<br>

> Preencha aqui

**Opportunities:**<br>

> Preencha aqui

**Threats:**<br>

> Preencha aqui


### 2.1.3. Solution

**Problem to be solved:** <br> 
> Preencha aqui

**Available data:** <br> 
> Preencha aqui

**Proposed solution:** <br> 
> Preencha aqui

**How to use the solution:** <br> 
> Preencha aqui

**Expected benefits:** <br>
> Preencha aqui

**Success criteria and how it will be evaluated:** <br>
> Preencha aqui

### 2.1.4. Value Proposition Canvas

> Preencha aqui a introdução

<div align="center">

<sub>Figure 3 - Value Proposition Canvas</sub>

<img src="" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

**Customer Jobs:**<br>

> Preencha aqui

**Pains:**<br>

> Preencha aqui

**Gains:**<br>

> Preencha aqui

**Products & Services:**<br>

> Preencha aqui

**Pain Relievers:**<br>

> Preencha aqui

**Gain Creators:**<br>

> Preencha aqui


### 2.1.5 Business Model Canvas

> Preencha aqui a introdução

<div align="center">

<sub>Figure 4 - Business Model Canvas</sub>

<img src="" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

## 2.2. Personas

> Preencha aqui a introdução

<div align="center">

<sub>Figure 5 - Persona 1</sub>

<img src="" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

# 3. Application Project

## 3.1. Architecture Diagram

> Preencha aqui a introdução

<div align="center">

<sub>Figure 8 - Architecture diagram</sub>

<img src="" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

## 3.2. High-Fidelity Prototype

> Preencha aqui


# 4. Conclusions and Future Work

> Preencha aqui

# 5. References

> Preencha aqui

