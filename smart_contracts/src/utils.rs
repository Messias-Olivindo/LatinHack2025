//! Arquivo: utils.rs
//! Função: Contém funções auxiliares gerais que suportam outras partes do contrato,
//!         como validações, conversões e helpers para manipulação de dados.
//! Importância: Facilita a reutilização de código, reduz repetição e mantém o contrato limpo.
//! Responsável: Desenvolvedor 3

use ink_env::AccountId;
use ink_env::Balance;

pub struct Utils {}

impl Utils {
    /// Valida se o valor passado é positivo (maior que zero)
    pub fn is_positive_amount(amount: Balance) -> bool {
        amount > 0
    }

    /// Verifica se um AccountId é válido (não zero)
    pub fn is_valid_account(account: &AccountId) -> bool {
        // Considera válido se não for o AccountId padrão zerado
        account != &AccountId::default()
    }

    /// Função auxiliar para converter Balance para formato legível (opcional)
    pub fn format_balance(amount: Balance) -> String {
        // Exemplo simples: converte para string com divisão por 10^12 (token com 12 casas decimais)
        let major = amount / 1_000_000_000_000;
        let minor = amount % 1_000_000_000_000;
        format!("{}.{}", major, minor)
    }
}
