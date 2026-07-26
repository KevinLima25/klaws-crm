# CUSTOMER — BACKEND SPEC

## 1. Casos de uso

- CreateCustomer
- GetCustomer
- SearchCustomers
- UpdateCustomerProfile
- CreateEnrollment
- GetEnrollment
- AddDependent
- UpdateDependent
- AddContact
- SetPrimaryContact
- AddAddress
- SetPrimaryAddress
- AttachCustomerDocument
- AddCustomerNote
- ChangeCustomerStatus
- DetectDuplicateCustomer
- LinkConversationToCustomer
- SyncCustomerFromExternalSource
- GetCustomerTimeline

## 2. Endpoints

```text
GET    /api/v1/customers
POST   /api/v1/customers
GET    /api/v1/customers/:id
PATCH  /api/v1/customers/:id
GET    /api/v1/customers/search
POST   /api/v1/customers/:id/enrollments
POST   /api/v1/customers/:id/dependents
PATCH  /api/v1/customers/:id/dependents/:dependentId
POST   /api/v1/customers/:id/contacts
PATCH  /api/v1/customers/:id/contacts/:contactId
POST   /api/v1/customers/:id/addresses
PATCH  /api/v1/customers/:id/addresses/:addressId
POST   /api/v1/customers/:id/documents
POST   /api/v1/customers/:id/notes
POST   /api/v1/customers/:id/status
GET    /api/v1/customers/:id/timeline
POST   /api/v1/internal/customers/sync
```

## 3. Busca

Parâmetros:

- `enrollment`
- `cpf`
- `phone`
- `email`
- `name`
- `externalId`

A busca deve:

- normalizar entrada;
- limitar resultados;
- registrar buscas sensíveis quando necessário;
- priorizar identificadores exatos;
- mascarar dados em listagens.

## 4. Autorização

- leitura depende de cargo e escopo;
- timeline completa exige líder ou superior;
- alteração de matrícula é proibida;
- status sensível exige cargo autorizado;
- anexos exigem permissão específica por cargo;
- endpoints internos exigem autenticação técnica.

## 5. Erros de domínio

- `CUSTOMER_NOT_FOUND`
- `ENROLLMENT_NOT_FOUND`
- `ENROLLMENT_ALREADY_EXISTS`
- `ENROLLMENT_IMMUTABLE`
- `CPF_ALREADY_LINKED`
- `DUPLICATE_CUSTOMER_DETECTED`
- `DEPENDENT_ALREADY_EXISTS`
- `CONTACT_ALREADY_EXISTS`
- `INVALID_STATUS_TRANSITION`
- `DOCUMENT_REFERENCE_INVALID`
- `CUSTOMER_ACCESS_DENIED`

## 6. Eventos de domínio

- CustomerCreated
- CustomerUpdated
- EnrollmentCreated
- EnrollmentLinked
- DependentAdded
- DependentUpdated
- ContactAdded
- PrimaryContactChanged
- AddressAdded
- PrimaryAddressChanged
- CustomerDocumentAttached
- CustomerStatusChanged
- CustomerDuplicateDetected
- CustomerSynced
- ConversationLinkedToCustomer

## 7. Idempotência

Obrigatória em:

- criação via integração;
- criação de matrícula;
- upload de documento;
- sync externo;
- importações em lote.

## 8. Logs

Registrar:

- requestId;
- ator;
- cliente;
- matrícula;
- operação;
- origem;
- resultado;
- duração;
- erro.
