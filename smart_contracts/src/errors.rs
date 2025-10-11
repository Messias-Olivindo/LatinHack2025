//! Arquivo: errors.rs
//! Função: Definir os erros personalizados que o contrato pode retornar durante operações.
//!         Facilita o tratamento e a comunicação clara de falhas para os usuários e chamadas externas.
//! Importância: Essencial para garantir robustez e clareza no manuseio de exceções e validações.
//! Responsável: Desenvolvedor 3

#[derive(Debug, PartialEq, Eq)]
#[derive(scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(scale_info::TypeInfo))]
pub enum ContractError {
    /// Erro ao tentar doar valor inválido (ex: zero ou menor que mínimo)
    InvalidDonationAmount,
    
    /// Acesso negado por falta de permissão
    UnauthorizedAccess,
    
    /// Saldo insuficiente para operação
    InsufficientBalance,
    
    /// Organização não encontrada na plataforma
    OrganizationNotFound,
    
    /// Nome da organização inválido (vazio ou muito longo)
    InvalidOrganizationName,
    
    /// Erro na transferência de fundos
    TransferFailed,
    
    /// Overflow na operação aritmética
    OverflowError,
    
    /// Erro genérico sem detalhe específico
    UnknownError,
    
    /// Contrato está pausado
    ContractPaused,
    
    /// Limite diário de saque excedido
    DailyWithdrawalLimitExceeded,
}

impl core::fmt::Display for ContractError {
    fn fmt(&self, f: &mut core::fmt::Formatter<'_>) -> core::fmt::Result {
        match self {
            ContractError::InvalidDonationAmount => {
                write!(f, "Valor de doação inválido ou menor que o mínimo permitido")
            }
            ContractError::UnauthorizedAccess => {
                write!(f, "Acesso não autorizado")
            }
            ContractError::InsufficientBalance => {
                write!(f, "Saldo insuficiente para esta operação")
            }
            ContractError::OrganizationNotFound => {
                write!(f, "Organização não encontrada na plataforma")
            }
            ContractError::InvalidOrganizationName => {
                write!(f, "Nome da organização inválido (vazio ou muito longo)")
            }
            ContractError::TransferFailed => {
                write!(f, "Falha ao transferir fundos")
            }
            ContractError::OverflowError => {
                write!(f, "Erro de overflow/underflow na operação aritmética")
            }
            ContractError::UnknownError => {
                write!(f, "Erro desconhecido")
            }
            ContractError::ContractPaused => {
                write!(f, "Contrato está pausado")
            }
            ContractError::DailyWithdrawalLimitExceeded => {
                write!(f, "Limite diário de saque excedido")
            }
        }
    }
}