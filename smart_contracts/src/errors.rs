//! Arquivo: errors.rs
//! Função: Definir os erros personalizados que o contrato pode retornar durante operações.
//!         Facilita o tratamento e a comunicação clara de falhas para os usuários e chamadas externas.
//! Importância: Essencial para garantir robustez e clareza no manuseio de exceções e validações.
//! Responsável: Desenvolvedor 3

/// Enum que representa os possíveis erros do contrato
#[derive(scale::Encode, scale::Decode, Debug, PartialEq, Eq)]
#[cfg_attr(feature = "std", derive(scale_info::TypeInfo))]
pub enum ContractError {
    /// Erro ao tentar doar valor inválido (ex: zero)
    InvalidDonationAmount,
    /// Acesso negado por falta de permissão
    UnauthorizedAccess,
    /// Saldo insuficiente para operação
    InsufficientBalance,
    /// Organizaçao não encontrada no storage
    OrganizationNotFound,
    /// Erro genérico sem detalhe específico
    UnknownError,
}

impl core::fmt::Display for ContractError {
    fn fmt(&self, f: &mut core::fmt::Formatter<'_>) -> core::fmt::Result {
        match self {
            ContractError::InvalidDonationAmount => write!(f, "Valor de doação inválido"),
            ContractError::UnauthorizedAccess => write!(f, "Acesso não autorizado"),
            ContractError::InsufficientBalance => write!(f, "Saldo insuficiente"),
            ContractError::OrganizationNotFound => write!(f, "Organização não encontrada"),
            ContractError::UnknownError => write!(f, "Erro desconhecido"),
        }
    }
}
