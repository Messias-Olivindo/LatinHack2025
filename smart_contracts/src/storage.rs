//! Arquivo: storage.rs
//! Função: Define as estruturas de dados persistentes na blockchain para o contrato de doações.
//!         Armazena saldos, histórico de doações e informações públicas das organizações.
//! Importância: Base fundamental para consistência e integridade dos dados do contrato.
//! Responsável: Desenvolvedor 1

use ink::storage::Mapping;
use ink::prelude::vec::Vec;
use ink::prelude::string::String;
use ink_env::AccountId;
use ink_env::Balance;

#[derive(scale::Encode, scale::Decode, Clone, Debug, PartialEq, Eq)]
#[cfg_attr(feature = "std", derive(scale_info::TypeInfo))]
pub struct DonationData {
    pub from: AccountId,
    pub amount: Balance,
    pub timestamp: u64,
}

#[derive(scale::Encode, scale::Decode, Default, Clone, Debug, PartialEq, Eq)]
#[cfg_attr(feature = "std", derive(scale_info::TypeInfo))]
pub struct OrganizationData {
    pub name: String,
    pub balance: Balance,
    pub donations: Vec<DonationData>,
}

/// Estrutura principal de armazenamento do contrato
pub struct Storage {
    /// Mapa que associa contas das organizações aos seus dados
    pub organizations: Mapping<AccountId, OrganizationData>,
    /// Lista de todas as organizações registradas (para iteração)
    pub organization_list: Vec<AccountId>,
}

impl Storage {
    /// Inicializa a estrutura de armazenamento vazia
    pub fn new() -> Self {
        Self {
            organizations: Mapping::default(),
            organization_list: Vec::new(),
        }
    }

    /// Cria ou atualiza informações públicas da organização,
    /// vinculando sempre ao AccountId que representa a própria organização.
    pub fn set_organization(
        &mut self,
        org: &AccountId,
        name: String,
    ) {
        let is_new = self.organizations.get(org).is_none();
        let mut org_data = self.organizations.get(org).unwrap_or_default();
        org_data.name = name;
        self.organizations.insert(org, &org_data);

        // Adiciona à lista se for nova organização
        if is_new {
            self.organization_list.push(*org);
        }
    }

    /// Atualiza o saldo da organização no armazenamento
    pub fn set_balance(&mut self, org: &AccountId, amount: Balance) {
        let mut org_data = self.organizations.get(org).unwrap_or_default();
        org_data.balance = amount;
        self.organizations.insert(org, &org_data);
    }

    /// Retorna o saldo atual da organização (zero se não existir)
    pub fn get_balance(&self, org: &AccountId) -> Balance {
        self.organizations.get(org).map(|data| data.balance).unwrap_or(0)
    }

    /// Adiciona um registro de doação ao histórico da organização
    pub fn add_donation_record(&mut self, org: &AccountId, donation: DonationData) {
        let mut org_data = self.organizations.get(org).unwrap_or_default();
        org_data.donations.push(donation);
        self.organizations.insert(org, &org_data);
    }

    /// Recupera dados completos da organização, se existir
    pub fn get_organization_data(&self, org: &AccountId) -> Option<OrganizationData> {
        self.organizations.get(org)
    }

    /// Retorna a lista de todas as organizações registradas
    pub fn get_all_organizations(&self) -> Vec<AccountId> {
        self.organization_list.clone()
    }
}
