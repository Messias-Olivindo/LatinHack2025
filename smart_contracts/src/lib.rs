//! Arquivo: lib.rs
//! Função: Ponto de entrada principal do smart contract Ink!.
//!         Define a estrutura do contrato, integra módulos, declara a storage principal, métodos públicos, eventos e macros Ink!.
//! Importância: Orquestra o funcionamento do contrato e expõe a API para os usuários finais.
//! Responsável: Desenvolvedor 1

#![cfg_attr(not(feature = "std"), no_std)]

// Declaração dos módulos
mod storage;
mod donation;
mod access_control;
mod errors;
mod events;
mod utils;

#[ink::contract]
mod donation_platform {
    use ink::prelude::string::String;
    use ink_env::AccountId;
    use ink_env::Balance;

    // Importar módulos criados
    use crate::{
        storage::Storage,
        donation::Donation,
        access_control::AccessControl,
        errors::ContractError,
        events::{DonationReceived, Withdrawal, OrganizationRegistered},
    };

    #[ink(storage)]
    pub struct DonationPlatform {
        storage_data: Storage,
    }

    impl DonationPlatform {
        /// Construtor: inicializa a storage principal do contrato
        #[ink(constructor)]
        pub fn new() -> Self {
            Self {
                storage_data: Storage::new(),
            }
        }

        /// Registra uma nova organização na plataforma
        /// Apenas a própria conta pode se registrar como organização
        #[ink(message)]
        pub fn register_organization(&mut self, name: String) -> Result<(), ContractError> {
            let caller = self.env().caller();

            // Define a organização no storage
            self.storage_data.set_organization(&caller, name.clone());

            // Emite evento de registro
            self.env().emit_event(OrganizationRegistered {
                org: caller,
                name,
            });

            Ok(())
        }

        /// Método para doação: permite a quem chamar doar certa quantia para uma organização
        #[ink(message)]
        pub fn donate(
            &mut self,
            to: AccountId,
            amount: Balance,
            message: Option<String>,
        ) -> Result<(), ContractError> {
            let from = self.env().caller();
            let timestamp = self.env().block_timestamp();

            // Processa a doação atualizando storage e validando regras
            Donation::process_donation(&mut self.storage_data, from, to, amount, timestamp)?;

            // Emite evento para transparência e monitoramento off-chain
            self.env().emit_event(DonationReceived {
                from,
                to,
                amount,
                message,
            });

            Ok(())
        }

        /// Consulta o saldo acumulado da organização
        #[ink(message)]
        pub fn get_balance(&self, org: AccountId) -> Balance {
            self.storage_data.get_balance(&org)
        }

        /// Permite que a própria conta da organização realize saque do saldo disponível
        #[ink(message)]
        pub fn withdraw(&mut self, amount: Balance) -> Result<(), ContractError> {
            let caller = self.env().caller();

            // Valida que o chamador é a própria conta da organização para autorizar saque
            AccessControl::ensure_organization_account(&self.storage_data, caller, caller)?;

            // Verifica saldo suficiente
            let current_balance = self.storage_data.get_balance(&caller);
            if amount > current_balance {
                return Err(ContractError::InsufficientBalance);
            }

            // Atualiza saldo após saque
            self.storage_data.set_balance(&caller, current_balance - amount);

            // Emite evento de saque
            self.env().emit_event(Withdrawal { org: caller, amount });

            Ok(())
        }

        /// Retorna os dados completos de uma organização
        #[ink(message)]
        pub fn get_organization_data(&self, org: AccountId) -> Option<crate::storage::OrganizationData> {
            self.storage_data.get_organization_data(&org)
        }

        /// Retorna o histórico de doações recebidas por uma organização
        #[ink(message)]
        pub fn get_donation_history(&self, org: AccountId) -> Option<ink::prelude::vec::Vec<crate::storage::DonationData>> {
            self.storage_data.get_organization_data(&org).map(|data| data.donations)
        }

        /// Verifica se uma organização está registrada
        #[ink(message)]
        pub fn is_organization_registered(&self, org: AccountId) -> bool {
            AccessControl::is_registered_organization(&self.storage_data, org)
        }

        /// Lista todas as organizações registradas na plataforma
        #[ink(message)]
        pub fn list_organizations(&self) -> ink::prelude::vec::Vec<AccountId> {
            self.storage_data.get_all_organizations()
        }
    }
}
