//! Arquivo: lib.rs
//! Função: Ponto de entrada principal do smart contract Ink!.
//!         Define a estrutura do contrato, integra módulos, declara a storage principal, métodos públicos, eventos e macros Ink!.
//! Importância: Orquestra o funcionamento do contrato e expõe a API para os usuários finais.
//! Responsável: Desenvolvedor 1

#![cfg_attr(not(feature = "std"), no_std, no_main)]

// Declaração dos módulos
mod errors;

#[ink::contract]
mod donation_platform {
    use ink::prelude::string::String;
    use ink::prelude::vec::Vec;
    use ink::storage::Mapping;
    use crate::errors::ContractError;

    // Constantes de validação e segurança
    const MAX_NAME_LENGTH: usize = 100;
    const MAX_DONATION_HISTORY: usize = 100;
    const MIN_DONATION_AMOUNT: Balance = 1;

    /// Evento emitido quando uma doação é recebida
    #[ink(event)]
    pub struct DonationReceived {
        #[ink(topic)]
        pub from: AccountId,
        #[ink(topic)]
        pub to: AccountId,
        pub amount: Balance,
        pub message: Option<String>,
    }

    /// Evento emitido quando uma organização realiza um saque
    #[ink(event)]
    pub struct Withdrawal {
        #[ink(topic)]
        pub org: AccountId,
        pub amount: Balance,
    }

    /// Evento emitido quando uma organização se registra
    #[ink(event)]
    pub struct OrganizationRegistered {
        #[ink(topic)]
        pub org: AccountId,
        pub name: String,
    }

    /// Dados de uma doação individual
    #[derive(Debug, Clone, PartialEq, Eq)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    #[derive(scale::Encode, scale::Decode)]
    pub struct DonationData {
        pub from: AccountId,
        pub amount: Balance,
        pub timestamp: u64,
    }

    /// Dados completos de uma organização
    #[derive(Debug, Clone, PartialEq, Eq, Default)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    #[derive(scale::Encode, scale::Decode)]
    pub struct OrganizationData {
        pub name: String,
        pub balance: Balance,
        pub donations: Vec<DonationData>,
    }

    #[ink(storage)]
    pub struct DonationPlatform {
        /// Mapa que associa contas das organizações aos seus dados
        organizations: Mapping<AccountId, OrganizationData>,
        /// Lista de todas as organizações registradas (para iteração)
        organization_list: Vec<AccountId>,
    }

    impl DonationPlatform {
        /// Construtor: inicializa a storage principal do contrato
        #[ink(constructor)]
        pub fn new() -> Self {
            Self {
                organizations: Mapping::default(),
                organization_list: Vec::new(),
            }
        }

        /// Registra uma nova organização na plataforma
        /// Apenas a própria conta pode se registrar como organização
        #[ink(message)]
        pub fn register_organization(&mut self, name: String) -> Result<(), ContractError> {
            // Valida comprimento do nome
            if name.is_empty() || name.len() > MAX_NAME_LENGTH {
                return Err(ContractError::InvalidOrganizationName);
            }

            let caller = self.env().caller();

            // Verifica se é nova organização
            let is_new = self.organizations.get(&caller).is_none();
            let mut org_data = self.organizations.get(&caller).unwrap_or_default();
            org_data.name = name.clone();
            self.organizations.insert(caller, &org_data);

            // Adiciona à lista se for nova organização
            if is_new {
                self.organization_list.push(caller);
            }

            // Emite evento de registro
            self.env().emit_event(OrganizationRegistered {
                org: caller,
                name,
            });

            Ok(())
        }

        /// Método para doação: permite a quem chamar doar certa quantia para uma organização
        /// Deve ser chamado com `payable` para transferir fundos
        #[ink(message, payable)]
        pub fn donate(
            &mut self,
            to: AccountId,
            message: Option<String>,
        ) -> Result<(), ContractError> {
            let from = self.env().caller();
            let amount = self.env().transferred_value();
            let timestamp = self.env().block_timestamp();

            // Valida quantidade
            if amount < MIN_DONATION_AMOUNT {
                return Err(ContractError::InvalidDonationAmount);
            }

            // Verifica se organização existe
            if self.organizations.get(&to).is_none() {
                return Err(ContractError::OrganizationNotFound);
            }

            // Atualiza saldo com proteção contra overflow
            let mut org_data = self.organizations.get(&to).unwrap();
            org_data.balance = org_data.balance
                .checked_add(amount)
                .ok_or(ContractError::OverflowError)?;

            // Adiciona ao histórico (com limite de tamanho)
            if org_data.donations.len() >= MAX_DONATION_HISTORY {
                org_data.donations.remove(0); // Remove doação mais antiga (FIFO)
            }
            org_data.donations.push(DonationData {
                from,
                amount,
                timestamp,
            });

            self.organizations.insert(to, &org_data);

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
            self.organizations
                .get(&org)
                .map(|data| data.balance)
                .unwrap_or(0)
        }

        /// Permite que a própria conta da organização realize saque do saldo disponível
        /// Transfere os fundos para a conta da organização
        #[ink(message)]
        pub fn withdraw(&mut self, amount: Balance) -> Result<(), ContractError> {
            let caller = self.env().caller();

            // Valida que o chamador é uma organização registrada
            if self.organizations.get(&caller).is_none() {
                return Err(ContractError::UnauthorizedAccess);
            }

            // Verifica saldo suficiente
            let mut org_data = self.organizations.get(&caller).unwrap();
            if amount > org_data.balance {
                return Err(ContractError::InsufficientBalance);
            }

            // Transfere os fundos ANTES de atualizar o saldo
            if self.env().transfer(caller, amount).is_err() {
                return Err(ContractError::TransferFailed);
            }

            // Atualiza saldo após saque bem-sucedido (com proteção contra underflow)
            org_data.balance = org_data.balance
                .checked_sub(amount)
                .ok_or(ContractError::OverflowError)?;
            self.organizations.insert(caller, &org_data);

            // Emite evento de saque
            self.env().emit_event(Withdrawal { org: caller, amount });

            Ok(())
        }

        /// Retorna os dados completos de uma organização
        #[ink(message)]
        pub fn get_organization_data(&self, org: AccountId) -> Option<OrganizationData> {
            self.organizations.get(&org)
        }

        /// Retorna o histórico de doações recebidas por uma organização
        #[ink(message)]
        pub fn get_donation_history(&self, org: AccountId) -> Option<Vec<DonationData>> {
            self.organizations.get(&org).map(|data| data.donations)
        }

        /// Verifica se uma organização está registrada
        #[ink(message)]
        pub fn is_organization_registered(&self, org: AccountId) -> bool {
            self.organizations.get(&org).is_some()
        }

        /// Lista todas as organizações registradas na plataforma
        #[ink(message)]
        pub fn list_organizations(&self) -> Vec<AccountId> {
            self.organization_list.clone()
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[ink::test]
        fn test_new_contract() {
            let contract = DonationPlatform::new();
            let default_account = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>().alice;
            assert_eq!(contract.get_balance(default_account), 0);
        }

        #[ink::test]
        fn test_register_organization() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Registra organização
            let result = contract.register_organization(String::from("ONG Teste"));
            assert!(result.is_ok());

            // Verifica se está registrada
            assert!(contract.is_organization_registered(accounts.alice));

            // Verifica dados
            let org_data = contract.get_organization_data(accounts.alice);
            assert!(org_data.is_some());
            assert_eq!(org_data.unwrap().name, "ONG Teste");
        }

        #[ink::test]
        fn test_register_organization_invalid_name_empty() {
            let mut contract = DonationPlatform::new();

            // Tenta registrar com nome vazio
            let result = contract.register_organization(String::from(""));
            assert_eq!(result, Err(ContractError::InvalidOrganizationName));
        }

        #[ink::test]
        fn test_register_organization_invalid_name_too_long() {
            let mut contract = DonationPlatform::new();

            // Cria nome muito longo (> MAX_NAME_LENGTH)
            let long_name = "a".repeat(MAX_NAME_LENGTH + 1);
            let result = contract.register_organization(long_name);
            assert_eq!(result, Err(ContractError::InvalidOrganizationName));
        }

        #[ink::test]
        fn test_register_multiple_organizations() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Registra primeira org
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG 1")).unwrap();

            // Registra segunda org
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            contract.register_organization(String::from("ONG 2")).unwrap();

            // Lista todas
            let orgs = contract.list_organizations();
            assert_eq!(orgs.len(), 2);
            assert!(orgs.contains(&accounts.alice));
            assert!(orgs.contains(&accounts.bob));
        }

        #[ink::test]
        fn test_donate_success() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Registra organização
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            // Faz doação
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<ink::env::DefaultEnvironment>(1000);
            let result = contract.donate(accounts.alice, Some(String::from("Boa causa")));
            assert!(result.is_ok());

            // Verifica saldo
            assert_eq!(contract.get_balance(accounts.alice), 1000);
        }

        #[ink::test]
        fn test_donate_to_unregistered_org() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Tenta doar para organização não registrada
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<ink::env::DefaultEnvironment>(1000);
            let result = contract.donate(accounts.alice, None);
            assert_eq!(result, Err(ContractError::OrganizationNotFound));
        }

        #[ink::test]
        fn test_donate_zero_amount() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Registra organização
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            // Tenta doar zero
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<ink::env::DefaultEnvironment>(0);
            let result = contract.donate(accounts.alice, None);
            assert_eq!(result, Err(ContractError::InvalidDonationAmount));
        }

        #[ink::test]
        fn test_multiple_donations() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Registra organização
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            // Múltiplas doações
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            
            ink::env::test::set_value_transferred::<ink::env::DefaultEnvironment>(500);
            contract.donate(accounts.alice, None).unwrap();
            
            ink::env::test::set_value_transferred::<ink::env::DefaultEnvironment>(300);
            contract.donate(accounts.alice, None).unwrap();
            
            ink::env::test::set_value_transferred::<ink::env::DefaultEnvironment>(200);
            contract.donate(accounts.alice, None).unwrap();

            // Verifica saldo total
            assert_eq!(contract.get_balance(accounts.alice), 1000);

            // Verifica histórico
            let history = contract.get_donation_history(accounts.alice);
            assert!(history.is_some());
            assert_eq!(history.unwrap().len(), 3);
        }

        #[ink::test]
        fn test_withdraw_success() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Registra e recebe doação
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<ink::env::DefaultEnvironment>(1000);
            contract.donate(accounts.alice, None).unwrap();

            // Saca
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            let result = contract.withdraw(600);
            assert!(result.is_ok());

            // Verifica saldo restante
            assert_eq!(contract.get_balance(accounts.alice), 400);
        }

        #[ink::test]
        fn test_withdraw_insufficient_balance() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Registra organização
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            // Tenta sacar sem saldo
            let result = contract.withdraw(1000);
            assert_eq!(result, Err(ContractError::InsufficientBalance));
        }

        #[ink::test]
        fn test_withdraw_unauthorized() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Registra organização e recebe doação
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<ink::env::DefaultEnvironment>(1000);
            contract.donate(accounts.alice, None).unwrap();

            // Tenta sacar de conta diferente
            let result = contract.withdraw(500);
            assert_eq!(result, Err(ContractError::UnauthorizedAccess));
        }

        #[ink::test]
        fn test_get_organization_data() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Organização não existe
            assert!(contract.get_organization_data(accounts.alice).is_none());

            // Registra organização
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Completa")).unwrap();

            // Verifica dados
            let data = contract.get_organization_data(accounts.alice);
            assert!(data.is_some());
            let org = data.unwrap();
            assert_eq!(org.name, "ONG Completa");
            assert_eq!(org.balance, 0);
            assert_eq!(org.donations.len(), 0);
        }

        #[ink::test]
        fn test_donation_history() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Registra organização
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            // Doações de diferentes contas
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<ink::env::DefaultEnvironment>(100);
            contract.donate(accounts.alice, None).unwrap();

            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.charlie);
            ink::env::test::set_value_transferred::<ink::env::DefaultEnvironment>(200);
            contract.donate(accounts.alice, None).unwrap();

            // Verifica histórico
            let history = contract.get_donation_history(accounts.alice).unwrap();
            assert_eq!(history.len(), 2);
            assert_eq!(history[0].from, accounts.bob);
            assert_eq!(history[0].amount, 100);
            assert_eq!(history[1].from, accounts.charlie);
            assert_eq!(history[1].amount, 200);
        }

        #[ink::test]
        fn test_list_organizations_empty() {
            let contract = DonationPlatform::new();
            let orgs = contract.list_organizations();
            assert_eq!(orgs.len(), 0);
        }

        #[ink::test]
        fn test_update_organization_name() {
            let mut contract = DonationPlatform::new();
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            // Registra organização
            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("Nome Antigo")).unwrap();

            // Atualiza nome
            contract.register_organization(String::from("Nome Novo")).unwrap();

            // Verifica que não duplicou na lista
            let orgs = contract.list_organizations();
            assert_eq!(orgs.len(), 1);

            // Verifica nome atualizado
            let data = contract.get_organization_data(accounts.alice).unwrap();
            assert_eq!(data.name, "Nome Novo");
        }
    }
}