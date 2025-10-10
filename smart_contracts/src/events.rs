//! Arquivo: events.rs
//! Função: Definir eventos que o contrato emitirá para registrar ações importantes,
//!         como doações recebidas, saques realizados e atualizações.
//!         Eventos são essenciais para transparência e monitoramento off-chain.
//! Importância: Permite aos usuários e sistemas externos acompanhar o comportamento do contrato.
//! Responsável: Desenvolvedor 3

use ink::prelude::string::String;
use ink_env::AccountId;
use ink_env::Balance;

#[ink(event)]
pub struct DonationReceived {
    #[ink(topic)]
    pub from: AccountId,
    #[ink(topic)]
    pub to: AccountId,
    pub amount: Balance,
    pub message: Option<String>,
}

#[ink(event)]
pub struct Withdrawal {
    #[ink(topic)]
    pub org: AccountId,
    pub amount: Balance,
}

#[ink(event)]
pub struct OwnershipTransferred {
    #[ink(topic)]
    pub org: AccountId,
    #[ink(topic)]
    pub previous_owner: AccountId,
    #[ink(topic)]
    pub new_owner: AccountId,
}
