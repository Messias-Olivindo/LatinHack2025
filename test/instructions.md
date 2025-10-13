# Como testar a aplicação **DonateChain**🌎🟢 

Este documento tem como objetivo explicar **como testar o contrato inteligente desenvolvido em Rust com o framework ink!**.  
Há duas formas principais de interagir com o contrato:

1. Usando a interface web oficial **Substrate Contracts UI**.  
2. Usando a interface personalizada gerada na versão V0 do projeto.

---

## 🧪 Testando com a Substrate Contracts UI

O contrato **DonateChain** foi implantado utilizando **ink! v5** na **rede Pop Network Testnet**, que é uma **parachain dedicada ao deploy e teste de contratos inteligentes ink!**.  
> 💡 A Pop Network é parte do ecossistema da **Polkadot Paseo Testnet**, sendo **equivalente ao deploy na rede Paseo**, mas otimizada para testes de smart contracts ink!.

---

### 1. Obtenha tokens da testnet Pop

Para interagir com o contrato, você precisará de **tokens da rede Pop**.  
Siga as etapas abaixo:

a. **Adquira tokens PAS** no faucet oficial da Paseo Testnet:  
👉 [https://faucet.polkadot.io/](https://faucet.polkadot.io/)  
<img src="assets/paseoFaucet.png" width="400">

b. **Converta seus tokens PAS em tokens POP** usando o site:  
👉 [https://onpop.io/network/onboard/](https://onpop.io/network/onboard/)  
<img src="assets/popOnboarding.png" width="400">

---

### 2. Acesse a interface Substrate Contracts UI

Entre em: 👉 [https://ui.use.ink/](https://ui.use.ink/)  
<img src="assets/ui1.png" width="600">

---

### 3. Configure o ambiente de teste

Selecione:
- **Versão:** `ink! v5`
- **Rede:** `Pop Network Testnet`

> 🔗 A Pop Network é a parachain específica para smart contracts ink! dentro da **Polkadot Paseo Testnet**.

<div align="center">
<img src="assets/inkVersion.png" width="400">
<img src="assets/network.png" width="400">
</div>

---

### 4. Adicione o contrato implantado

Clique em **Add new contract** → escolha a opção **Use On-Chain Contract Address**.

<div align="center">
<img src="assets/addContract.png" width="400">
<img src="assets/addressCont.png" width="400">
</div>

---

### 5. Insira o endereço do contrato

Cole o seguinte **endereço (hash) do contrato implantado**:

```
14aF3VsP5LWA84bimHUYRvsaAv9meS4EZeBogkkT5kDGZYgQ
```


<img src="assets/inputAddress.png" width="400">

---

### 6. Interaja com o contrato

Após adicionar o contrato, você poderá **executar suas funções, enviar transações e visualizar resultados diretamente na interface**.

<img src="assets/interactContract.png" width="600">

---

## 🌐 Testando com o frontend da aplicação

Além da interação direta com o contrato inteligente, também foi desenvolvida uma **aplicação web** para demonstrar o funcionamento completo da plataforma **DonateChain**.  
Essa interface foi criada com **V0** para o frontend e está **deployada na Vercel**, enquanto o **backend**, desenvolvido em **Node.js**, faz a ponte entre o site e o **contrato inteligente implantado na blockchain**.

👉 Acesse a aplicação pelo link: **https://latin-hack2025-tptz.vercel.app/**

---

### 🚀 Fluxo de uso da plataforma

A partir da aplicação web, é possível testar todas as etapas da solução, simulando tanto a experiência dos **investidores** quanto das **organizações**.

#### 👤 Como investidor:
- Cadastrar-se na plataforma.  
- Visualizar as **organizações disponíveis** e seus respectivos projetos.  
- **Realizar doações** para projetos em diferentes regiões do mundo, interagindo diretamente com o contrato inteligente.

#### 🏢 Como organização:
- Cadastrar um **novo projeto**, que será automaticamente **registrado na blockchain**.  
- Consultar o **histórico de transações recebidas**.  
- Gerenciar o status dos projetos e acompanhar as contribuições realizadas.

---

Essa abordagem integrada entre **frontend, backend e blockchain** representa a **visão completa da DonateChain** — uma plataforma descentralizada que conecta doadores e organizações de forma transparente e rastreável.

<div align="center">
<img src="assets/donateChain.png" width="600">
</div>

