//! Arquivo: donation.rs
//! Função: Implementar a lógica principal das doações, incluindo recebimento, registro e contabilização.
//!         Responsável por validar e processar a entrada de fundos e atualizar o storage.
//! Importância: Central para o funcionamento do contrato, garante a correta manipulação das doações.
//! Responsável: Desenvolvedor 2

/// Funções principais:
/// - process_donation(from: AccountId, to: AccountId, amount: Balance) -> Result<(), ContractError>
///     Recebe uma doação de 'from' para 'to', atualiza o saldo e registra no histórico.
///     Depende de storage.rs para atualização dos dados e errors.rs para erros.
/// - get_total_donations(org: AccountId) -> Balance
///     Retorna o total acumulado de doações recebidas.
///     Usa dados armazenados em storage.rs.
/// - validate_donation(amount: Balance) -> Result<(), ContractError>
///     Valida se a doação atende critérios mínimos, como valor maior que zero.
///     Usada internamente por process_donation.

use ink_env::AccountId;
use ink_env::Balance;

use crate::storage::{Storage, DonationData};
use crate::errors::ContractError;

pub struct Donation {}

impl Donation {
    /// Recebe doação e atualiza storage com segurança
    pub fn process_donation(
        storage: &mut Storage,
        from: AccountId,
        to: AccountId,
        amount: Balance,
        timestamp: u64,
    ) -> Result<(), ContractError> {
        // Validação básica
        Self::validate_donation(amount)?;

        // Atualizar saldo da organização
        let current_balance = storage.get_balance(&to);
        storage.set_balance(&to, current_balance + amount);

        // Registrar doação no histórico
        let donation_record = DonationData { from, amount, timestamp };
        storage.add_donation_record(&to, donation_record);

        Ok(())
    }

    /// Retorna o montante total de doações para a organização
    pub fn get_total_donations(storage: &Storage, org: AccountId) -> Balance {
        storage.get_balance(&org)
    }

    /// Valida critérios básicos para doação
    fn validate_donation(amount: Balance) -> Result<(), ContractError> {
        if amount == 0 {
            return Err(ContractError::InvalidDonationAmount);
        }
        Ok(())
    }
}
