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

A análise SWOT é uma ferramenta estratégica que permite avaliar o ambiente interno e externo de uma organização, identificando forças e fraquezas internas, bem como oportunidades e ameaças externas. Essa análise é fundamental para compreender os fatores que podem influenciar o desepenho do *Nome*, desde a adoção por doadores e organizações até desafios regulatórios e tecnológicos. Ao mapear esses elementos, é possível direcionar estratégias que fortaleçam vantagens competitivas, minimizem riscos e aproveitem oportunidades emergentes no mercado.

<div align="center">

<sub>Figure 2 - Swot Analysis Model</sub>

<img src="assets/swot-analysis.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

**Strengths:**<br>
- Transparência total: todas as transações são registradas on-chain, permitindo auditoria pública e maior confiança dos doadores.
- Baixo custo de transação: uso de stablecoins e bridges reduz taxas em comparação a remessas e doações internacionais tradicionais.
- Rapidez e acessibilidade: doações internacionais são processadas em minutos, sem intermediários bancários.
- Foco regional estratégico: integração com PIX e stablecoin BRZ oferece vantagem competitiva no Brasil e América Latina.
- Inovação e rastreabilidade: relatórios de impacto e comprovantes automáticos agregam valor às ONGs e aumentam engajamento.

**Weaknesses:**<br>
- Dependência de infraestrutura externa: emissores de stablecoins, bridges e provedores de liquidez são pontos críticos.
- Barreiras regulatórias: incertezas sobre legislação de cripto e exigências de compliance (AML/KYC).
- Confiança inicial limitada: o público geral ainda associa criptomoedas a riscos e volatilidade.
- Necessidade de educação digital: ONGs e doadores podem ter pouca familiaridade com o uso de criptoativos.
- Baixa diferenciação técnica: funcionalidades podem ser rapidamente replicadas por concorrentes maiores.

**Opportunities:**<br>
- Crescimento global: segundo relatórios como o The Giving Block Annual Report (2025), o volume de doações em cripto ultrapassou US$ 1 bilhão e continua crescendo.
- Expansão regional: poucos players atuam com foco no Brasil e América Latina, o que abre espaço para liderança local.
- Adoção de stablecoins locais: o uso do BRZ e parcerias com exchanges nacionais podem facilitar o acesso e reduzir barreiras.
- Parcerias estratégicas: integração com ONGs, exchanges e plataformas de crowdfunding tradicionais pode ampliar alcance e credibilidade.
- Demanda por transparência e rastreabilidade: governos e doadores valorizam soluções que comprovem o destino dos recursos.

**Threats:**<br>
- Concorrência consolidada: players como The Giving Block, Gitcoin e Binance Charity já têm reputação e parcerias globais.
- Riscos regulatórios: mudanças nas regras para stablecoins e VASPs podem restringir operações.
- Volatilidade de mercado: instabilidade em ativos digitais pode afetar confiança dos usuários.
- Dependência tecnológica: falhas em bridges ou provedores podem interromper operações.
- Preferência por canais tradicionais: parte dos doadores ainda opta por meios convencionais (bancos, cartões, PIX).

### 2.1.3. Solution

Esta seção apresenta a proposta de solução desenvolvida para enfrentar os principais desafios identificados no processo de doações internacionais. O foco está em criar um sistema que una eficiência técnica, segurança e transparência, utilizando a tecnologia blockchain como base para rastrear transações, automatizar operações e reduzir custos.

**Problem to be solved:** <br> 
Dificuldade em realizar doações internacionais de forma rápida, transparente e com baixo custo. O modelo atual depende de intermediários financeiros, enfrenta altas taxas de conversão cambial e falta de rastreabilidade sobre o uso dos recursos.

**Available data:** <br> 
Foram analisadas informações de plataformas de doações em cripto, como The Giving Block e Gitcoin, dados sobre custos de remessas internacionais do World Bank e uso de stablecoins como USDC, USDT e BRZ, além de diretrizes regulatórias sobre transações digitais.

**Proposed solution:** <br> 
Desenvolvimento de uma plataforma baseada em tecnologia blockchain e smart contracts que permite doações internacionais com stablecoins. O sistema registra todas as transações em rede pública, garantindo transparência, segurança e rastreabilidade.

**How to use the solution:** <br> 
O doador acessa a plataforma, seleciona uma ONG cadastrada, escolhe a stablecoin de preferência e confirma a transação via carteira digital. A organização recebe automaticamente o valor na stablecoin equivalente à moeda local.

**Expected benefits:** <br>
Redução de custos e tempo de transação, aumento da transparência no uso dos recursos, fortalecimento da confiança entre doadores e organizações e incentivo ao uso de tecnologias financeiras mais acessíveis e seguras.

**Success criteria and how it will be evaluated:** <br>
A solução será considerada bem-sucedida se demonstrar funcionamento correto dos contratos inteligentes, redução significativa nas taxas e prazos de doação, e validação positiva por parte de usuários e ONGs em testes de usabilidade.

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

A criação da persona tem como objetivo representar de forma clara o perfil do público-alvo da plataforma. A persona abaixo foi desenvolvida com base no contexto de organizações sociais que buscam modernizar seus processos de captação de recursos e torná-los mais transparentes e eficientes por meio da tecnologia blockchain e das stablecoins.

<div align="center">

<sub>Figure 5 - Persona 1</sub>

<img src="assets/persona-lucas.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

A persona de Lucas Andrade sintetiza o perfil de um profissional engajado, com foco em impacto social e interesse em inovação tecnológica. Sua rotina e desafios refletem as dificuldades enfrentadas por diversas ONGs no Brasil, especialmente quanto à burocracia e falta de transparência nas doações internacionais. Com base nesse perfil, a solução proposta busca atender às suas principais demandas — simplicidade, segurança, rastreabilidade e integração local — garantindo aderência às reais necessidades do público e contribuindo para o sucesso do projeto.

# 3. Application Project

## 3.1. High-Fidelity Prototype

O protótipo de alta fidelidade foi desenvolvido com o objetivo de representar a experiência real do usuário dentro da plataforma DonateChain, demonstrando o fluxo completo de uso — desde o cadastro até a conclusão de uma doação.

Para o desenvolvimento da interface, utilizamos V0 da Vercel, uma ferramenta que permite a geração automática de componentes front-end em React com Next.js, garantindo agilidade e consistência visual. Após o design e ajustes de layout, o protótipo foi implementado e deployado para navegação e testes interativos.

<div align="center">

<sub>Figure 6 - Home and Login</sub>

<img src="assets/tela-1.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

A tela inicial apresenta a proposta central da plataforma: transformar doações globais em impacto local. O usuário encontra botões de ação rápida para iniciar uma doação ou cadastrar uma organização. Abaixo, há uma explicação sobre os benefícios do uso da blockchain — destacando velocidade, transparência e alcance global. 

Nas seguintes telas, o usuário insere suas informações básicas (nome, e-mail e senha). O foco é na simplicidade e segurança do processo, permitindo que novos doadores criem uma conta rapidamente e avancem para a personalização da experiência. Logo após, o usuário define suas preferências de doação, escolhendo o país, a stablecoin desejada (como USDC ou USDT) e áreas de interesse (educação, saúde, meio ambiente, etc.). Isso permite que o sistema recomende organizações alinhadas ao perfil e aos valores do doador. Em seguida, o usuário pode criar uma nova carteira digital automaticamente ou conectar uma já existente (por exemplo, via Metamask ou Trust Wallet). Essa integração com carteiras blockchain garante que as transações sejam seguras e auditáveis.

<div align="center">

<sub>Figure 7 - User Dashboard</sub>

<img src="assets/tela-2.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

Após o login, o doador acessa seu painel principal, onde pode visualizar o total doado, número de organizações apoiadas e o histórico completo de transações na blockchain. Cada doação é registrada de forma rastreável, fortalecendo a confiança e a transparência.

<div align="center">

<sub>Figure 8 - Information Organization</sub>

<img src="assets/tela-3.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

Cada organização possui uma página dedicada, com informações sobre sua missão, histórico, impacto e resultados alcançados. O usuário pode verificar valores já recebidos, número de apoiadores e métricas de impacto social antes de realizar uma doação.

<div align="center">

<sub>Figure 9 - Transaction</sub>

<img src="assets/tela-4.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

Nesta tela, o doador escolhe a stablecoin de envio e o valor desejado. O sistema mostra em tempo real a conversão automática para a moeda local da organização (como BRL via BRZ). Um resumo da doação é exibido, incluindo taxa de rede e total recebido pela ONG.

<div align="center">

<sub>Figure 10 - Transaction Confirmation</sub>

<img src="assets/tela-5.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

Após realizar a doação, o usuário visualiza a confirmação de sucesso com o hash da transação na blockchain, permitindo auditoria pública. Há também a opção de realizar uma nova doação ou acessar o histórico completo.

O protótipo reflete a proposta de simplicidade, segurança e transparência do projeto DonateChain, garantindo que cada etapa da jornada do usuário seja intuitiva e auditável — fortalecendo o elo de confiança entre doadores e organizações sociais.

# 4. Conclusions and Future Work

> Preencha aqui

# 5. References

> Preencha aqui


</div>

<div align="center">

<sub>Figure 6 - </sub>

<img src="assets/tela-2.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

<div align="center">

<sub>Figure 6 - </sub>

<img src="assets/tela-3.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

<div align="center">

<sub>Figure 6 - </sub>

<img src="assets/tela-4.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>

<div align="center">

<sub>Figure 6 - </sub>

<img src="assets/tela-5.png" width="100%">

<sup>Source: Material produced by the authors (2025)</sup>

</div>


# 4. Conclusions and Future Work

> Preencha aqui

# 5. References

> Preencha aqui

