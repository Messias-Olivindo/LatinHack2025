//! Arquivo: events.rs
//! Função: Definir eventos que o contrato emitirá para registrar ações importantes.
//!         Eventos são importantes para transparência, monitoramento e auditoria off-chain.
//! Importância: Facilita acompanhamento das operações por usuários e sistemas externos.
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
pub struct OrganizationRegistered {
    #[ink(topic)]
    pub org: AccountId,
    pub name: String,
}
