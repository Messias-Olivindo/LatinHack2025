//! Arquivo: donation.rs
//! Função: Implementar a lógica principal das doações no contrato, incluindo validação, processamento e contabilização.
//! Importância: Controle da entrada de fundos, atualização do estado do contrato e garantia das regras de negócio.
//! Responsável: Desenvolvedor 2

use ink_env::{AccountId, Balance};
use crate::storage::{Storage, DonationData};
use crate::errors::ContractError;

pub struct Donation {}

impl Donation {
    /// Processa uma doação do remetente 'from' para a organização 'to' num valor 'amount'
    /// Atualiza saldo e histórico no storage, validando a existência da organização e o valor da doação.
    pub fn process_donation(
        storage: &mut Storage,
        from: AccountId,
        to: AccountId,
        amount: Balance,
        timestamp: u64,
    ) -> Result<(), ContractError> {
        // Valida valor da doação (maior que zero)
        if amount == 0 {
            return Err(ContractError::InvalidDonationAmount);
        }

        // Garante que a organização de destino existe na plataforma
        let mut current_balance = 0;
        if storage.organizations.get(&to).is_some() {
            current_balance = storage.get_balance(&to);
        } else {
            return Err(ContractError::OrganizationNotFound);
        }

        // Atualiza saldo acumulado da organização destinatária
        storage.set_balance(&to, current_balance.checked_add(amount).ok_or(ContractError::UnknownError)?);

        // Cria e adiciona registro da doação historicamente
        let donation_record = DonationData {
            from,
            amount,
            timestamp,
        };
        storage.add_donation_record(&to, donation_record);

        Ok(())
    }

    /// Retorna o saldo total de doações para uma organização
    pub fn get_total_donations(storage: &Storage, org: AccountId) -> Balance {
        storage.get_balance(&org)
    }
}
