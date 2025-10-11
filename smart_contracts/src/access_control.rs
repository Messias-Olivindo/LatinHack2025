//! Arquivo: access_control.rs
//! Função: Controlar o acesso baseado na conta da organização, que possui autoridade exclusiva sobre suas operações restritas.
//! Importância: Garante que somente a conta da organização possa executar ações sensíveis como saque e atualizações.
//! Responsável: Desenvolvedor 2

use ink_env::AccountId;
use crate::errors::ContractError;
use crate::storage::Storage;

pub struct AccessControl {}

impl AccessControl {
    /// Verifica se a conta do chamador é a mesma da organização registrada.
    /// Ou seja, valida se o chamador tem permissão para operar a organização.
    pub fn ensure_organization_account(
        storage: &Storage,
        caller: AccountId,
        org: AccountId,
    ) -> Result<(), ContractError> {
        if caller == org && storage.organizations.get(&org).is_some() {
            Ok(())
        } else {
            Err(ContractError::UnauthorizedAccess)
        }
    }

    /// Verifica se uma organização está registrada na plataforma.
    pub fn is_registered_organization(storage: &Storage, org: AccountId) -> bool {
        storage.organizations.get(&org).is_some()
    }
}
