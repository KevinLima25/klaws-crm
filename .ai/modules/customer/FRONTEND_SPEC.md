# CUSTOMER — FRONTEND SPEC

## 1. Rotas

```text
/customers
/customers/new
/customers/[customerId]
/customers/[customerId]/edit
```

## 2. Tela de listagem

Recursos:

- busca;
- filtros;
- paginação;
- status;
- matrícula;
- CPF mascarado;
- telefone principal;
- ações autorizadas.

## 3. Tela de detalhe

Seções:

- resumo;
- matrícula;
- dados pessoais;
- contatos;
- endereços;
- dependentes;
- documentos;
- observações;
- histórico;
- atendimentos relacionados.

## 4. Componentes

- CustomerSearchBar
- CustomerFilters
- CustomerTable
- CustomerStatusBadge
- CustomerHeader
- EnrollmentCard
- CustomerProfileForm
- ContactsSection
- AddressesSection
- DependentsSection
- DocumentsSection
- NotesSection
- CustomerTimeline
- DuplicateWarning
- SensitiveDataField
- CustomerActivityPanel

## 5. Regras visuais

- matrícula em destaque;
- CPF mascarado por padrão;
- status claramente visível;
- alterações sensíveis exigem confirmação;
- duplicidade gera bloqueio visual;
- timeline completa só aparece para cargos autorizados;
- documentos exibem metadados e link controlado.

## 6. Estados

- loading;
- vazio;
- não encontrado;
- acesso negado;
- duplicidade;
- integração pendente;
- falha de upload;
- erro de sincronização;
- offline/reconnecting.

## 7. Acessibilidade

- labels;
- navegação por teclado;
- foco previsível;
- mensagens de erro associadas;
- contraste;
- status não dependem apenas de cor.

## 8. E2E

- buscar por matrícula;
- criar cliente;
- vincular matrícula;
- adicionar dependente;
- adicionar contato;
- anexar documento;
- alterar status;
- verificar timeline restrita.
