## 1. Instalar Rust com toolchain Nightly

Ink! requer a versão nightly do Rust para compilar WebAssembly.

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup default nightly
rustup update nightly
```


## 2. Adicionar target Wasm para Rust Nightly

Compile contratos para WebAssembly (Wasm) com esse target:

```bash
rustup target add wasm32-unknown-unknown --toolchain nightly
```


## 3. Instalar `cargo-contract`

Essa ferramenta auxilia o build, deploy e teste de contratos Ink!

```bash
cargo install cargo-contract --force
```


### Verifique se a instalação foi bem sucedida:

```bash
cargo contract --version
```

Deve exibir a versão instalada.

## 4. Instalar dependências comuns do sistema (opcional, mas recomendado)

No Linux/Ubuntu, algumas bibliotecas são necessárias:

```bash
sudo apt update
sudo apt install build-essential clang pkg-config libssl-dev llvm libudev-dev
```

No macOS, garantindo que o Xcode Command Line Tools esteja instalado:

```bash
xcode-select --install
```

## Resumo comandos para Linux/Unix

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup default nightly
rustup update nightly
rustup target add wasm32-unknown-unknown --toolchain nightly
cargo install cargo-contract --force
sudo apt update
sudo apt install build-essential clang pkg-config libssl-dev llvm libudev-dev
```

