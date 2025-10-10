//! Arquivo: access_control.rs
//! Função: Implementar mecanismos de controle de acesso e permissões no contrato.
//!         Garante que apenas usuários autorizados possam executar funções sensíveis, 
//!         como saques e atualizações de dados da organização.
//! Importância: Fundamental para a segurança e integridade do contrato.
//! Responsável: Desenvolvedor 2

/// Funções principais:
/// - is_organization_owner(caller: AccountId, org: AccountId) -> bool
///     Verifica se o chamador é o proprietário (dono) da organização.
/// - ensure_organization_owner(caller: AccountId, org: AccountId) -> Result<(), ContractError>
///     Valida permissão, retorna erro se não autorizado.
///     Usada para proteger funções restritas.
/// - set_organization_owner(org: AccountId, owner: AccountId)
///     Define ou atualiza o proprietário da organização no storage.
///     Depende do módulo storage.rs para persistência.
///
/// Essas funções serão utilizadas pelo lib.rs e donation.rs para validar operações sensíveis.

use ink_env::AccountId;
use crate::errors::ContractError;
use crate::storage::Storage;

pub struct AccessControl {}

impl AccessControl {
    /// Verifica se o caller é proprietário da organização
    pub fn is_organization_owner(storage: &Storage, caller: AccountId, org: AccountId) -> bool {
        // Implementar lógica para verificar proprietário da organização (ex: comparar com owner armazenado)
        // Exemplo simplificado: (deve ser ajustado conforme estrutura de dados)
        if let Some(org_data) = storage.organizations.get(&org) {
            // Supondo que OrganizationData tem campo owner: AccountId
            org_data.owner == caller
        } else {
            false
        }
    }

    /// Garante acesso para proprietário, caso contrário retorna erro
    pub fn ensure_organization_owner(
        storage: &Storage,
        caller: AccountId,
        org: AccountId,
    ) -> Result<(), ContractError> {
        if Self::is_organization_owner(storage, caller, org) {
            Ok(())
        } else {
            Err(ContractError::UnauthorizedAccess)
        }
    }

    /// Define o proprietário da organização
    pub fn set_organization_owner(storage: &mut Storage, org: AccountId, owner: AccountId) {
        if let Some(mut org_data) = storage.organizations.get(&org) {
            org_data.owner = owner;
            storage.organizations.insert(&org, &org_data);
        } else {
            // Se a organização não existir, cria com dono especificado
            let org_data = crate::storage::OrganizationData {
                owner,
                ..Default::default()
            };
            storage.organizations.insert(&org, &org_data);
        }
    }
}
