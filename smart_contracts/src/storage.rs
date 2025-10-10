//! Arquivo: storage.rs
//! Função: Definir a estrutura de dados persistente que será armazenada na blockchain.
//!         Controla como as informações como saldos, registros de doações e contas são guardadas.
//! Importância: Base para toda manipulação de dados do contrato, garantindo integridade e consistência.
//! Responsável: Desenvolvedor 1

/// Funções e estruturas principais:
/// - DonationData: Estrutura que representa uma doação individual (remetente, valor, timestamp).
/// - OrganizationData: Estrutura que armazena informações da organização, saldo acumulado e histórico.
/// - Storage struct (ex: DonorBalances, OrganizationsMap): Mapas para armazenar saldos e dados persistentes.
/// - set_balance(org: AccountId, amount: Balance): Atualiza saldo da organização (usada por donation.rs).
/// - get_balance(org: AccountId) -> Balance: Retorna o saldo da organização.
/// - add_donation_record(org: AccountId, donation: DonationData): Registra uma nova doação no histórico.
///
/// Dependências: Essas funções são usadas por donation.rs e lib.rs para leitura e escrita dos dados.

use ink::storage::Mapping;
use ink::prelude::vec::Vec;
use ink_prelude::string::String;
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

/// Estrutura principal que será embutida na storage do contrato.
pub struct Storage {
    /// Mapeia contas das organizações para seus dados
    pub organizations: Mapping<AccountId, OrganizationData>,
}

impl Storage {
    /// Deve ser inicializado no construtor do contrato
    pub fn new() -> Self {
        Storage {
            organizations: Mapping::default(),
        }
    }

    pub fn set_balance(&mut self, org: &AccountId, amount: Balance) {
        let mut org_data = self.organizations.get(org).unwrap_or_default();
        org_data.balance = amount;
        self.organizations.insert(org, &org_data);
    }

    pub fn get_balance(&self, org: &AccountId) -> Balance {
        self.organizations.get(org).map(|data| data.balance).unwrap_or(0)
    }

    pub fn add_donation_record(&mut self, org: &AccountId, donation: DonationData) {
        let mut org_data = self.organizations.get(org).unwrap_or_default();
        org_data.donations.push(donation);
        self.organizations.insert(org, &org_data);
    }
}
