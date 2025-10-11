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
    const MAX_DONATION_HISTORY: usize = 20; // Reduzido para controle de custos de gás
    const MIN_DONATION_AMOUNT: Balance = 1;
    // Limite diário de saque removido - sem limite
    const MAX_WITHDRAWAL_PER_DAY: Balance = Balance::MAX;
    const SECONDS_PER_DAY: u64 = 24 * 60 * 60;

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

    /// Evento emitido quando uma organização é aprovada ou rejeitada
    #[ink(event)]
    pub struct OrganizationStatusChanged {
        #[ink(topic)]
        pub org: AccountId,
        #[ink(topic)]
        pub updated_by: AccountId,
        pub status: OrganizationStatus,
    }

    /// Evento emitido quando contrato é pausado ou despausado
    #[ink(event)]
    pub struct ContractPaused {
        #[ink(topic)]
        pub admin: AccountId,
        pub paused: bool,
    }

    /// Status de uma organização
    #[derive(Debug, Clone, PartialEq, Eq, Default)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    #[derive(scale::Encode, scale::Decode)]
    pub enum OrganizationStatus {
        #[default]
        Pending,    // Aguardando aprovação
        Approved,   // Aprovada
        Rejected,   // Rejeitada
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
        pub status: OrganizationStatus,
        pub last_withdrawal: Option<u64>, // Timestamp do último saque
        pub withdrawals_today: Balance,    // Quantidade sacada hoje
    }

    #[ink(storage)]
    pub struct DonationPlatform {
        /// Mapa que associa contas das organizações aos seus dados
        organizations: Mapping<AccountId, OrganizationData>,
        /// Lista de todas as organizações registradas (para iteração)
        organization_list: Vec<AccountId>,
        /// Endereço do administrador do contrato
        admin: AccountId,
        /// Indica se o contrato está pausado
        paused: bool,
    }

    impl DonationPlatform {
        /// Construtor: inicializa a storage principal do contrato
        #[ink(constructor)]
        pub fn new(admin: AccountId) -> Self {
            Self {
                organizations: Mapping::default(),
                organization_list: Vec::new(),
                admin,
                paused: false,
            }
        }

        /// Verifica se o contrato está pausado
        fn ensure_not_paused(&self) -> Result<(), ContractError> {
            if self.paused {
                Err(ContractError::ContractPaused)
            } else {
                Ok(())
            }
        }

        /// Verifica se o chamador é o admin
        fn ensure_admin(&self) -> Result<(), ContractError> {
            if self.env().caller() != self.admin {
                Err(ContractError::UnauthorizedAccess)
            } else {
                Ok(())
            }
        }

        /// Registra uma nova organização na plataforma
        /// Apenas a própria conta pode se registrar como organização
        #[ink(message)]
        pub fn register_organization(&mut self, name: String) -> Result<(), ContractError> {
            self.ensure_not_paused()?;

            // Valida comprimento do nome
            if name.is_empty() || name.len() > MAX_NAME_LENGTH {
                return Err(ContractError::InvalidOrganizationName);
            }

            let caller = self.env().caller();

            // Verifica se é nova organização
            let is_new = self.organizations.get(&caller).is_none();
            let mut org_data = self.organizations.get(&caller).unwrap_or_default();
            org_data.name = name.clone();
            org_data.status = OrganizationStatus::Pending; // Novas organizações começam como pendentes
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

        /// Aprova ou rejeita uma organização
        #[ink(message)]
        pub fn approve_organization(&mut self, org: AccountId, approved: bool) -> Result<(), ContractError> {
            self.ensure_not_paused()?;
            self.ensure_admin()?;

            let mut org_data = self.organizations.get(&org).unwrap_or_default();
            org_data.status = if approved {
                OrganizationStatus::Approved
            } else {
                OrganizationStatus::Rejected
            };
            
            self.organizations.insert(org, &org_data);

            // Emite evento de mudança de status
            self.env().emit_event(OrganizationStatusChanged {
                org,
                updated_by: self.env().caller(),
                status: org_data.status.clone(),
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
            self.ensure_not_paused()?;

            let from = self.env().caller();
            let amount = self.env().transferred_value();
            let timestamp = self.env().block_timestamp();

            // Valida quantidade
            if amount < MIN_DONATION_AMOUNT {
                return Err(ContractError::InvalidDonationAmount);
            }

            // Verifica se organização existe e está aprovada
            let mut org_data = self.organizations.get(&to).unwrap_or_default();
            if org_data.status != OrganizationStatus::Approved {
                return Err(ContractError::OrganizationNotFound);
            }

            // Atualiza saldo com proteção contra overflow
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
            self.ensure_not_paused()?;

            let caller = self.env().caller();

            // Valida que o chamador é uma organização registrada e aprovada
            let mut org_data = self.organizations.get(&caller).unwrap_or_default();
            if org_data.status != OrganizationStatus::Approved {
                return Err(ContractError::UnauthorizedAccess);
            }

            // Verifica saldo suficiente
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
            self.organizations.get(&org).map(|data| data.donations.clone())
        }

        /// Verifica se uma organização está registrada e aprovada
        #[ink(message)]
        pub fn is_organization_registered(&self, org: AccountId) -> bool {
            if let Some(org_data) = self.organizations.get(&org) {
                org_data.status == OrganizationStatus::Approved
            } else {
                false
            }
        }

        /// Lista todas as organizações registradas na plataforma
        #[ink(message)]
        pub fn list_organizations(&self) -> Vec<AccountId> {
            self.organization_list.clone()
        }

        /// Retorna organizações pendentes para aprovação
        #[ink(message)]
        pub fn list_pending_organizations(&self) -> Vec<AccountId> {
            self.organization_list
                .iter()
                .filter(|&org| {
                    if let Some(org_data) = self.organizations.get(org) {
                        org_data.status == OrganizationStatus::Pending
                    } else {
                        false
                    }
                })
                .cloned()
                .collect()
        }

        /// Retorna organizações aprovadas
        #[ink(message)]
        pub fn list_approved_organizations(&self) -> Vec<AccountId> {
            self.organization_list
                .iter()
                .filter(|&org| {
                    if let Some(org_data) = self.organizations.get(org) {
                        org_data.status == OrganizationStatus::Approved
                    } else {
                        false
                    }
                })
                .cloned()
                .collect()
        }

        /// Pausa ou despausa o contrato (apenas admin)
        /// Permite que o admin execute esta função mesmo quando o contrato está pausado
        #[ink(message)]
        pub fn pause_contract(&mut self, paused: bool) -> Result<(), ContractError> {
            // Verifica se o chamador é admin SEM verificar se o contrato está pausado
            // pois o admin precisa poder despausar o contrato
            if self.env().caller() != self.admin {
                return Err(ContractError::UnauthorizedAccess);
            }
            
            self.paused = paused;
            
            // Emite evento de pausa
            self.env().emit_event(ContractPaused {
                admin: self.env().caller(),
                paused,
            });

            Ok(())
        }

        /// Retorna o status de pausa do contrato
        #[ink(message)]
        pub fn is_contract_paused(&self) -> bool {
            self.paused
        }

        /// Retorna o admin do contrato
        #[ink(message)]
        pub fn get_admin(&self) -> AccountId {
            self.admin
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;
        use ink::env::DefaultEnvironment;

        #[ink::test]
        fn test_new_contract() {
            let admin = AccountId::from([1u8; 32]);
            let contract = DonationPlatform::new(admin);
            let default_account = ink::env::test::default_accounts::<DefaultEnvironment>().alice;
            assert_eq!(contract.get_balance(default_account), 0);
            assert_eq!(contract.get_admin(), admin);
            assert_eq!(contract.is_contract_paused(), false);
        }

        #[ink::test]
        fn test_register_organization() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra organização
            let result = contract.register_organization(String::from("ONG Teste"));
            assert!(result.is_ok());

            // Verifica que está pendente, não registrada
            assert!(!contract.is_organization_registered(accounts.alice));

            // Verifica dados
            let org_data = contract.get_organization_data(accounts.alice);
            assert!(org_data.is_some());
            let org_data_ref = org_data.as_ref().unwrap();
            assert_eq!(org_data_ref.name, "ONG Teste");
            assert_eq!(org_data_ref.status, OrganizationStatus::Pending);
        }

        #[ink::test]
        fn test_approve_organization() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra organização
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            // Aprova organização
            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            let result = contract.approve_organization(accounts.alice, true);
            assert!(result.is_ok());

            // Verifica que agora está registrada
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            assert!(contract.is_organization_registered(accounts.alice));

            // Verifica dados
            let org_data = contract.get_organization_data(accounts.alice);
            assert!(org_data.is_some());
            let org_data_ref = org_data.as_ref().unwrap();
            assert_eq!(org_data_ref.name, "ONG Teste");
            assert_eq!(org_data_ref.status, OrganizationStatus::Approved);
        }

        #[ink::test]
        fn test_register_organization_invalid_name_empty() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);

            // Tenta registrar com nome vazio
            let result = contract.register_organization(String::from(""));
            assert_eq!(result, Err(ContractError::InvalidOrganizationName));
        }

        #[ink::test]
        fn test_register_organization_invalid_name_too_long() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);

            // Cria nome muito longo (> MAX_NAME_LENGTH)
            let long_name = "a".repeat(MAX_NAME_LENGTH + 1);
            let result = contract.register_organization(long_name);
            assert_eq!(result, Err(ContractError::InvalidOrganizationName));
        }

        #[ink::test]
        fn test_register_multiple_organizations() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra primeira org
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG 1")).unwrap();

            // Registra segunda org
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            contract.register_organization(String::from("ONG 2")).unwrap();

            // Lista todas
            let orgs = contract.list_organizations();
            assert_eq!(orgs.len(), 2);
            assert!(orgs.contains(&accounts.alice));
            assert!(orgs.contains(&accounts.bob));

            // Aprova ambas
            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            contract.approve_organization(accounts.alice, true).unwrap();
            contract.approve_organization(accounts.bob, true).unwrap();

            // Verifica lista de aprovadas
            let approved_orgs = contract.list_approved_organizations();
            assert_eq!(approved_orgs.len(), 2);
        }

        #[ink::test]
        fn test_donate_success() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra e aprova organização
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            contract.approve_organization(accounts.alice, true).unwrap();

            // Faz doação
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<DefaultEnvironment>(1000);
            let result = contract.donate(accounts.alice, Some(String::from("Boa causa")));
            assert!(result.is_ok());

            // Verifica saldo
            assert_eq!(contract.get_balance(accounts.alice), 1000);
        }

        #[ink::test]
        fn test_donate_to_unregistered_org() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Tenta doar para organização não aprovada
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<DefaultEnvironment>(1000);
            let result = contract.donate(accounts.alice, None);
            assert_eq!(result, Err(ContractError::OrganizationNotFound));
        }

        #[ink::test]
        fn test_donate_to_pending_org() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra organização (ficará pendente)
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            // Tenta doar para organização pendente
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<DefaultEnvironment>(1000);
            let result = contract.donate(accounts.alice, None);
            assert_eq!(result, Err(ContractError::OrganizationNotFound));
        }

        #[ink::test]
        fn test_donate_zero_amount() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra e aprova organização
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            contract.approve_organization(accounts.alice, true).unwrap();

            // Tenta doar zero
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<DefaultEnvironment>(0);
            let result = contract.donate(accounts.alice, None);
            assert_eq!(result, Err(ContractError::InvalidDonationAmount));
        }

        #[ink::test]
        fn test_multiple_donations() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra e aprova organização
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            contract.approve_organization(accounts.alice, true).unwrap();

            // Múltiplas doações
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            
            ink::env::test::set_value_transferred::<DefaultEnvironment>(500);
            contract.donate(accounts.alice, None).unwrap();
            
            ink::env::test::set_value_transferred::<DefaultEnvironment>(300);
            contract.donate(accounts.alice, None).unwrap();
            
            ink::env::test::set_value_transferred::<DefaultEnvironment>(200);
            contract.donate(accounts.alice, None).unwrap();

            // Verifica saldo total
            assert_eq!(contract.get_balance(accounts.alice), 1000);

            // Verifica histórico (deve ter no máximo MAX_DONATION_HISTORY)
            let history = contract.get_donation_history(accounts.alice);
            assert!(history.is_some());
            assert!(history.unwrap().len() <= MAX_DONATION_HISTORY);
        }

        #[ink::test]
        fn test_withdraw_success() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra e aprova organização
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            contract.approve_organization(accounts.alice, true).unwrap();

            // Recebe doação
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<DefaultEnvironment>(1000);
            contract.donate(accounts.alice, None).unwrap();

            // Saca
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            let result = contract.withdraw(600);
            assert!(result.is_ok());

            // Verifica saldo restante
            assert_eq!(contract.get_balance(accounts.alice), 400);
        }

        #[ink::test]
        fn test_withdraw_insufficient_balance() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra e aprova organização
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            contract.approve_organization(accounts.alice, true).unwrap();

            // Tenta sacar sem saldo
            let result = contract.withdraw(1000);
            assert_eq!(result, Err(ContractError::InsufficientBalance));
        }

        #[ink::test]
        fn test_withdraw_unauthorized() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra e aprova organização
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            contract.approve_organization(accounts.alice, true).unwrap();

            // Recebe doação
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<DefaultEnvironment>(1000);
            contract.donate(accounts.alice, None).unwrap();

            // Tenta sacar de conta diferente (não organização)
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            let result = contract.withdraw(500);
            assert_eq!(result, Err(ContractError::UnauthorizedAccess));
        }

        #[ink::test]
        fn test_withdraw_unapproved_organization() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra organização (não aprova)
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            // Tenta sacar (sem aprovação)
            let result = contract.withdraw(100);
            assert_eq!(result, Err(ContractError::UnauthorizedAccess));
        }

        #[ink::test]
        fn test_withdraw_daily_limit() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra e aprova organização
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            contract.approve_organization(accounts.alice, true).unwrap();

            // Recebe doação suficiente para testar
            let donation_amount = 2_000_000; // 2 unidades
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<DefaultEnvironment>(donation_amount);
            contract.donate(accounts.alice, None).unwrap();

            // Verifica que o saldo está correto
            let balance = contract.get_balance(accounts.alice);
            assert_eq!(balance, donation_amount);

            // Tenta sacar valor dentro do saldo (sem limite diário)
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            let result = contract.withdraw(500_000); // Valor dentro do saldo
            assert!(result.is_ok());
        }

        #[ink::test]
        fn test_get_organization_data() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Organização não existe
            assert!(contract.get_organization_data(accounts.alice).is_none());

            // Registra organização
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Completa")).unwrap();

            // Verifica dados
            let data = contract.get_organization_data(accounts.alice);
            assert!(data.is_some());
            let org = data.unwrap();
            assert_eq!(org.name, "ONG Completa");
            assert_eq!(org.balance, 0);
            assert_eq!(org.donations.len(), 0);
            assert_eq!(org.status, OrganizationStatus::Pending);
        }

        #[ink::test]
        fn test_donation_history() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra e aprova organização
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG Teste")).unwrap();

            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            contract.approve_organization(accounts.alice, true).unwrap();

            // Doações de diferentes contas
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<DefaultEnvironment>(100);
            contract.donate(accounts.alice, None).unwrap();

            ink::env::test::set_caller::<DefaultEnvironment>(accounts.charlie);
            ink::env::test::set_value_transferred::<DefaultEnvironment>(200);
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
            let admin = AccountId::from([1u8; 32]);
            let contract = DonationPlatform::new(admin);
            let orgs = contract.list_organizations();
            assert_eq!(orgs.len(), 0);
        }

        #[ink::test]
        fn test_pause_contract() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Verifica que contrato não está pausado
            assert_eq!(contract.is_contract_paused(), false);

            // Tenta pausar sem ser admin (deve falhar por não ser admin)
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            let result = contract.pause_contract(true);
            assert_eq!(result, Err(ContractError::UnauthorizedAccess));

            // Pausa como admin
            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            let result = contract.pause_contract(true);
            assert_eq!(result, Ok(()));
            assert_eq!(contract.is_contract_paused(), true);

            // Tenta doar com contrato pausado
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            ink::env::test::set_value_transferred::<DefaultEnvironment>(1000);
            let result = contract.donate(accounts.alice, None);
            assert_eq!(result, Err(ContractError::ContractPaused));

            // Despausa como admin (mesmo com contrato pausado, admin pode executar pause_contract)
            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            let result = contract.pause_contract(false);
            assert_eq!(result, Ok(()));
            assert_eq!(contract.is_contract_paused(), false);

            // Agora que não está pausado, tente pausar novamente sem ser admin (deve falhar por não ser admin)
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            let result = contract.pause_contract(true);
            assert_eq!(result, Err(ContractError::UnauthorizedAccess));
        }

        #[ink::test]
        fn test_list_pending_organizations() {
            let admin = AccountId::from([1u8; 32]);
            let mut contract = DonationPlatform::new(admin);
            let accounts = ink::env::test::default_accounts::<DefaultEnvironment>();

            // Registra duas organizações
            ink::env::test::set_caller::<DefaultEnvironment>(accounts.alice);
            contract.register_organization(String::from("ONG 1")).unwrap();

            ink::env::test::set_caller::<DefaultEnvironment>(accounts.bob);
            contract.register_organization(String::from("ONG 2")).unwrap();

            // Verifica lista de pendentes
            ink::env::test::set_caller::<DefaultEnvironment>(admin);
            let pending = contract.list_pending_organizations();
            assert_eq!(pending.len(), 2);
            assert!(pending.contains(&accounts.alice));
            assert!(pending.contains(&accounts.bob));

            // Aprova uma
            contract.approve_organization(accounts.alice, true).unwrap();

            // Verifica lista de pendentes novamente
            let pending = contract.list_pending_organizations();
            assert_eq!(pending.len(), 1);
            assert!(pending.contains(&accounts.bob));
        }
    }
}