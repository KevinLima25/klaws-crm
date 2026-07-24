# KLAWS CRM — CUSTOMER MODULE

```yaml
document:
  id: CUSTOMER_MODULE
  version: 1.0.0
  status: APPROVED
  owner: KLAWS Engineering
  release: 008
  implementation_model: Vertical Slice
  last_updated: 2026-07-23
dependencies:
  - ../foundation/00_PROJECT_CONSTITUTION.md
  - DATABASE.md
  - BACKEND_ARCHITECTURE.md
  - FRONTEND_ARCHITECTURE.md
  - COMMUNICATION_MODULE.md
```

## 1. Objetivo

Definir a arquitetura funcional completa do módulo de Clientes do KLAWS CRM.

Este módulo deve centralizar:

- identificação cadastral;
- matrícula;
- titular;
- dependentes;
- contatos;
- endereços;
- documentos;
- situação cadastral;
- histórico de alterações;
- relacionamento com atendimentos;
- integrações com sistemas externos;
- permissões por cargo;
- auditoria;
- pesquisa rápida e confiável.

## 2. Princípios centrais

1. A matrícula é o identificador operacional central e imutável.
2. O CPF identifica a pessoa, mas não substitui a matrícula.
3. Um cliente pode possuir mais de um vínculo histórico, mas apenas um vínculo ativo por regra operacional configurada.
4. Alterações cadastrais devem ser auditáveis.
5. Dados pesados e documentos ficam no Google Drive.
6. O Supabase guarda dados estruturados e metadados.
7. Permissões são exclusivamente por cargo.
8. Nenhuma exceção individual de acesso é permitida.
9. Dados sensíveis devem respeitar princípio de menor privilégio.
10. Integrações externas não podem sobrescrever dados sem registro de origem.

## 3. Escopo

Incluído:

- cadastro de cliente;
- consulta por matrícula, CPF, nome e telefone;
- dados do titular;
- dependentes;
- telefones;
- e-mails;
- endereços;
- documentos;
- status cadastral;
- bloqueios;
- observações estruturadas;
- histórico;
- origem dos dados;
- relacionamento com conversas;
- auditoria;
- importação controlada;
- sincronização futura.

Fora do escopo:

- cobrança;
- conciliação;
- cancelamento automatizado;
- gestão de benefícios externos;
- prontuário;
- multi-tenant.

## 4. Entidades principais

```mermaid
erDiagram
    CUSTOMER ||--o{ CUSTOMER_ENROLLMENT : possui
    CUSTOMER_ENROLLMENT ||--o{ CUSTOMER_DEPENDENT : inclui
    CUSTOMER ||--o{ CUSTOMER_CONTACT : possui
    CUSTOMER ||--o{ CUSTOMER_ADDRESS : possui
    CUSTOMER ||--o{ CUSTOMER_DOCUMENT : possui
    CUSTOMER ||--o{ CUSTOMER_NOTE : possui
    CUSTOMER ||--o{ CUSTOMER_STATUS_HISTORY : gera
    CUSTOMER_ENROLLMENT ||--o{ CUSTOMER_INTEGRATION_REFERENCE : referencia
    CUSTOMER ||--o{ CONVERSATION : participa
```

## 5. Cliente

Representa a pessoa titular principal.

Campos conceituais mínimos:

- identificador interno;
- nome completo;
- CPF;
- data de nascimento;
- gênero, quando aplicável e permitido;
- nome social, quando aplicável;
- status geral;
- origem do cadastro;
- data de criação;
- data de atualização.

## 6. Matrícula

A matrícula deve ser tratada como:

- chave operacional imutável;
- definida pelo sistema do franqueador;
- central para busca e relacionamento;
- não reutilizável;
- não editável por usuário comum;
- auditada em qualquer tentativa de alteração.

Regras:

- matrícula não pode ser sobrescrita;
- correções devem ocorrer por procedimento administrativo controlado;
- histórico deve preservar vínculo anterior;
- integrações devem usar matrícula como referência preferencial;
- duplicidade deve bloquear importação automática.

## 7. Dependentes

Cada dependente deve possuir:

- nome;
- CPF, quando disponível;
- data de nascimento;
- parentesco;
- status;
- início do vínculo;
- fim do vínculo, quando aplicável;
- origem;
- histórico.

Dependentes não devem ser armazenados como texto livre.

## 8. Contatos

Tipos:

- telefone;
- WhatsApp;
- e-mail.

Regras:

- permitir múltiplos;
- definir principal;
- validar formato;
- registrar origem;
- registrar consentimento quando aplicável;
- impedir duplicidade lógica;
- manter histórico de alterações críticas.

## 9. Endereços

Tipos:

- residencial;
- cobrança;
- correspondência;
- outro.

Campos mínimos:

- CEP;
- logradouro;
- número;
- complemento;
- bairro;
- cidade;
- UF;
- país;
- principal;
- origem;
- validade temporal.

## 10. Documentos

O banco deve guardar apenas:

- tipo;
- nome;
- mime type;
- tamanho;
- hash;
- Google Drive file id;
- pasta;
- vínculo;
- classificação;
- data de upload;
- usuário responsável;
- status.

O arquivo binário não deve ser armazenado no Supabase.

## 11. Status cadastral

Estados mínimos:

- `active`
- `inactive`
- `blocked`
- `cancelled`
- `pending_review`
- `archived`

Mudanças exigem:

- motivo;
- ator;
- timestamp;
- origem;
- auditoria.

## 12. Pesquisa

A busca deve aceitar:

- matrícula exata;
- CPF exato;
- telefone;
- nome aproximado;
- e-mail;
- identificador externo.

Prioridade de resultado:

1. matrícula exata;
2. CPF exato;
3. telefone exato;
4. e-mail exato;
5. nome aproximado.

## 13. Histórico e auditoria

Eventos mínimos:

- cadastro criado;
- matrícula vinculada;
- contato alterado;
- endereço alterado;
- dependente incluído;
- dependente removido;
- documento anexado;
- status alterado;
- bloqueio aplicado;
- integração executada;
- duplicidade detectada;
- acesso à timeline completa.

A timeline completa deve ser restrita a líder ou superior.

## 14. Integrações

Toda integração deve registrar:

- sistema de origem;
- identificador externo;
- horário;
- payload hash;
- resultado;
- usuário técnico;
- conflitos;
- campos alterados.

Nunca sobrescrever silenciosamente.

## 15. Permissões

### Atendente

- consultar clientes autorizados;
- visualizar dados operacionais;
- atualizar contatos simples, conforme regra;
- registrar observações;
- vincular atendimento.

### Líder

- todas as permissões do atendente;
- acessar timeline completa;
- corrigir dados controlados;
- resolver duplicidades;
- alterar status permitido.

### Gestão

- relatórios;
- supervisão;
- revisão de bloqueios;
- exportações autorizadas.

### SUPER ADMIN

- acesso técnico;
- logs;
- integrações;
- manutenção;
- sem se tornar cargo operacional.

## 16. Segurança

- mascarar CPF em listagens;
- exibir dado completo apenas quando necessário;
- registrar exportações;
- registrar acesso a dados sensíveis;
- limitar busca massiva;
- impedir enumeração de clientes;
- aplicar RLS;
- proteger endpoints internos;
- validar origem de integração.

## 17. Critérios de aceitação

- busca por matrícula funciona;
- matrícula não pode ser alterada livremente;
- titular e dependentes são entidades separadas;
- documentos ficam no Google Drive;
- alterações são auditadas;
- permissões são por cargo;
- timeline completa é restrita;
- integrações registram origem;
- duplicidade não é resolvida silenciosamente;
- testes críticos passam.
