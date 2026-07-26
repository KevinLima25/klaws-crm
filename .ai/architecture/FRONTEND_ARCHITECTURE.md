# KLAWS CRM — FRONTEND ARCHITECTURE

```yaml
document:
  id: FRONTEND_ARCHITECTURE
  version: 1.0.0
  status: APPROVED
  owner: KLAWS Engineering
  framework: Next.js App Router
  language: TypeScript
  ui: Tailwind CSS + shadcn/ui
  scope: Cartão de Todos Campinas Sul
  last_updated: 2026-07-23
dependencies:
  - ../foundation/00_PROJECT_CONSTITUTION.md
  - ../foundation/01_ENGINEERING_STANDARDS.md
  - ../foundation/03_CODING_GUIDELINES.md
  - ../foundation/05_API_CONVENTIONS.md
  - ../foundation/06_FRONTEND_CONVENTIONS.md
  - ../foundation/08_SECURITY_GUIDELINES.md
  - BACKEND_ARCHITECTURE.md
  - DATABASE.md
```

## 1. Objetivo

Este documento define a arquitetura oficial do frontend do KLAWS CRM.

Ele estabelece:

- organização do projeto Next.js;
- limites entre UI, estado, dados e regras de negócio;
- composição de layouts;
- autenticação;
- autorização por cargo;
- componentes;
- formulários;
- tratamento de erros;
- acessibilidade;
- design system;
- realtime;
- testes;
- observabilidade;
- critérios de aceitação.

O frontend deve refletir as regras já definidas pelo backend e pelo banco de dados. Ele não pode inventar permissões, contornar validações nem se tornar fonte oficial de regra de negócio.

## 2. Princípios permanentes

1. Server Components são o padrão.
2. Client Components são usados apenas quando interação, estado local, browser APIs ou realtime exigirem.
3. O frontend não implementa autorização como camada única.
4. Permissões são exclusivamente por cargo.
5. Não existem exceções individuais por usuário.
6. `SUPER ADMIN` é perfil técnico, não cargo operacional.
7. A matrícula é o identificador operacional central e imutável.
8. A timeline completa de auditoria é restrita a líderes ou superiores.
9. O frontend não acessa diretamente credenciais administrativas.
10. Toda ação crítica deve passar pelo backend.
11. A IA deixa de atuar quando um funcionário assume a conversa.
12. O frontend deve ser modular, previsível, testável e acessível.

## 3. Visão geral

```mermaid
flowchart LR
    U[Usuário] --> N[Next.js App Router]
    N --> SC[Server Components]
    N --> CC[Client Components]
    SC --> API[Backend APIs]
    CC --> API
    API --> S[(Supabase)]
    CC --> RT[Realtime autorizado]
    RT --> S
    N --> DS[Design System]
```

## 4. Estrutura de diretórios

```text
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── layout.tsx
│   ├── (app)/
│   │   ├── dashboard/
│   │   ├── communication/
│   │   ├── customers/
│   │   ├── employees/
│   │   ├── reports/
│   │   ├── settings/
│   │   └── layout.tsx
│   ├── api/
│   ├── error.tsx
│   ├── global-error.tsx
│   ├── loading.tsx
│   ├── not-found.tsx
│   └── layout.tsx
├── modules/
│   ├── auth/
│   ├── dashboard/
│   ├── communication/
│   ├── customers/
│   ├── employees/
│   ├── reports/
│   └── settings/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── feedback/
│   └── data-display/
├── hooks/
├── lib/
├── services/
├── stores/
├── types/
├── styles/
└── tests/
```

## 5. Organização por módulo

Cada módulo deve conter apenas o necessário para sua responsabilidade.

```text
modules/communication/
├── components/
├── hooks/
├── services/
├── schemas/
├── types/
├── utils/
├── constants/
└── tests/
```

Regras:

- componentes específicos ficam dentro do módulo;
- componentes genéricos ficam em `components`;
- regras de autorização não ficam em componentes;
- acesso a dados não ocorre diretamente em elementos visuais;
- tipos de domínio não devem ser duplicados;
- schemas de validação devem ser centralizados.

## 6. App Router

O projeto utiliza o App Router.

Padrões obrigatórios:

- layouts aninhados;
- route groups;
- loading boundaries;
- error boundaries;
- Server Components por padrão;
- metadata por rota;
- streaming apenas quando trouxer benefício;
- navegação por `next/link`;
- redirecionamentos no servidor quando possível.

## 7. Server Components

Devem ser usados para:

- carregar dados iniciais;
- verificar sessão;
- renderizar páginas protegidas;
- obter dados que não precisam de interação imediata;
- reduzir JavaScript no cliente;
- manter credenciais e lógica sensível no servidor.

Não devem:

- usar hooks de estado;
- usar browser APIs;
- assumir papel de serviço de domínio.

## 8. Client Components

Permitidos quando houver:

- formulário interativo;
- modal;
- dropdown;
- drag-and-drop;
- atualização otimista;
- realtime;
- clipboard;
- notificações locais;
- estado transitório;
- integração com APIs do navegador.

Todo Client Component deve conter `"use client"` apenas no nível mais baixo possível.

## 9. Layout principal

O layout autenticado deve conter:

- sidebar;
- header;
- breadcrumb;
- área principal;
- centro de notificações;
- indicador de conexão;
- menu do usuário;
- contexto de sessão;
- atalhos autorizados.

```mermaid
flowchart TB
    L[Authenticated Layout]
    L --> S[Sidebar]
    L --> H[Header]
    L --> B[Breadcrumb]
    L --> M[Main Content]
    L --> N[Notifications]
    L --> U[User Menu]
```

## 10. Navegação

A navegação deve ser derivada de configuração tipada.

Exemplo conceitual:

```ts
type NavigationItem = {
  label: string
  href: string
  icon?: React.ComponentType
  requiredRoles?: string[]
  minimumRoleLevel?: number
  technicalOnly?: boolean
}
```

Regras:

- item oculto não significa acesso negado;
- autorização real ocorre no backend;
- menu deve refletir o cargo;
- `SUPER ADMIN` vê áreas técnicas;
- usuários operacionais não devem ver áreas técnicas;
- líderes podem acessar auditoria conforme regra oficial.

## 11. Autenticação

Fluxo:

```mermaid
sequenceDiagram
    participant U as Usuário
    participant F as Frontend
    participant A as Supabase Auth
    participant B as Backend

    U->>F: Envia credenciais
    F->>A: Solicita autenticação
    A-->>F: Sessão
    F->>B: Solicita perfil operacional
    B-->>F: Funcionário, cargo e departamento
    F-->>U: Abre área autorizada
```

Regras:

- sessão deve ser validada no servidor;
- páginas privadas devem redirecionar usuário não autenticado;
- usuário inativo ou suspenso não entra;
- autenticação não substitui autorização;
- dados de cargo devem vir do backend.

## 12. Autorização

O frontend deve possuir helpers para experiência de usuário, não para segurança definitiva.

Exemplo:

```ts
type PermissionContext = {
  roleCode: string
  roleLevel: number
  departmentId?: string
  isTechnical: boolean
}
```

Funções recomendadas:

```ts
canViewModule()
canPerformAction()
canViewFullAuditTimeline()
isSuperAdmin()
belongsToDepartment()
```

Restrições:

- não criar `userOverrides`;
- não criar listas de exceção por e-mail;
- não permitir edição manual de permissões individuais;
- não confiar em dados locais desatualizados para ação crítica.

## 13. Design system

Base:

- Tailwind CSS;
- shadcn/ui;
- tokens semânticos;
- componentes acessíveis;
- responsividade;
- consistência visual.

Componentes mínimos:

- Button
- Input
- Select
- Textarea
- Checkbox
- Radio
- Switch
- Dialog
- Sheet
- DropdownMenu
- Tooltip
- Tabs
- Table
- Pagination
- Badge
- Avatar
- Skeleton
- Alert
- Toast
- Command
- Calendar
- Popover

## 14. Tokens

Devem existir tokens para:

- cor de fundo;
- superfície;
- borda;
- texto primário;
- texto secundário;
- sucesso;
- atenção;
- erro;
- informação;
- foco;
- espaçamento;
- tipografia;
- raio;
- sombra.

Os componentes não devem usar valores visuais arbitrários repetidos.

## 15. Responsividade

Prioridade:

1. desktop operacional;
2. notebook;
3. tablet;
4. mobile para consultas e ações compatíveis.

Regras:

- tabelas complexas devem possuir alternativa responsiva;
- sidebar deve recolher;
- ações críticas permanecem acessíveis;
- nenhuma tela depende exclusivamente de hover;
- modais não podem ultrapassar viewport.

## 16. Acessibilidade

Requisitos mínimos:

- navegação por teclado;
- foco visível;
- contraste adequado;
- labels explícitos;
- `aria-*` quando necessário;
- landmarks semânticos;
- erros de formulário associados ao campo;
- mensagens não dependem apenas de cor;
- suporte a leitores de tela;
- ordem de tabulação previsível.

## 17. Formulários

Stack recomendada:

- React Hook Form;
- Zod;
- validação cliente e servidor.

Fluxo:

```mermaid
flowchart LR
    U[Usuário] --> F[Formulário]
    F --> Z[Validação Zod]
    Z --> A[Server Action / API]
    A --> B[Validação Backend]
    B --> R[Resultado]
    R --> F
```

Regras:

- validação do cliente melhora UX;
- backend valida novamente;
- erros devem ser claros;
- botão deve indicar carregamento;
- submissão duplicada deve ser bloqueada;
- formulários críticos devem exigir confirmação;
- dados sensíveis não devem permanecer em estado global.

## 18. Estado

Categorias:

| Tipo | Solução |
|---|---|
| estado local | `useState` / `useReducer` |
| dados do servidor | Server Components / fetch / biblioteca aprovada |
| estado de formulário | React Hook Form |
| estado global transitório | store leve e justificada |
| sessão | servidor + contexto mínimo |
| realtime | subscription controlada |

Não usar estado global para tudo.

## 19. Dados e cache

Regras:

- dados sensíveis não devem ser cacheados publicamente;
- cache deve respeitar autorização;
- mutações devem invalidar dados relacionados;
- listas devem ser paginadas;
- filtros devem ser serializáveis na URL quando fizer sentido;
- dados críticos devem ser atualizados após ação.

## 20. Serviços do frontend

Serviços devem encapsular chamadas HTTP.

```text
services/
├── api-client.ts
├── auth-service.ts
├── customer-service.ts
├── communication-service.ts
├── employee-service.ts
└── document-service.ts
```

O componente não deve montar URLs nem interpretar respostas brutas.

## 21. Tipagem

Regras:

- proibir `any` sem justificativa;
- usar tipos explícitos em fronteiras;
- respostas de API tipadas;
- enums ou unions para status;
- tipos compartilhados gerados quando possível;
- evitar duplicação de DTOs.

## 22. Tabelas e listagens

Toda listagem deve suportar, quando aplicável:

- paginação;
- ordenação;
- filtros;
- busca;
- estado vazio;
- carregamento;
- erro;
- atualização;
- exportação autorizada;
- ações por linha conforme cargo.

Tabelas não devem carregar milhares de registros de uma vez.

## 23. Comunicação

A tela de comunicação deve possuir:

- lista de filas;
- posição;
- conversas pendentes;
- conversa ativa;
- histórico;
- dados identificados;
- funcionário responsável;
- estado da conversa;
- anexos;
- transferência;
- encerramento;
- indicadores de entrega.

Fluxo visual:

```mermaid
flowchart LR
    Q[Filas] --> L[Lista de conversas]
    L --> C[Conversa ativa]
    C --> I[Identificação]
    C --> M[Mensagens]
    C --> A[Ações autorizadas]
```

Regra crítica:

Quando a conversa estiver em modo `human`, nenhuma ação automática da IA deve ser apresentada ou disparada.

## 24. Auditoria

A UI deve exibir níveis diferentes de histórico.

- usuário operacional: eventos funcionais necessários;
- líder ou superior: timeline completa autorizada;
- `SUPER ADMIN`: eventos técnicos e administrativos.

Toda visualização da timeline completa deve gerar auditoria.

## 25. Uploads

Regras:

- validar tamanho;
- validar MIME;
- mostrar progresso;
- impedir extensão não permitida;
- exibir falha com possibilidade de retry;
- nunca expor credencial do Drive;
- usar backend para upload ou URL controlada;
- exibir metadados, não IDs internos desnecessários.

## 26. Feedback

Padrões:

- toast para confirmação breve;
- alert para risco;
- modal para ação irreversível;
- inline error para formulário;
- skeleton para carregamento inicial;
- banner para indisponibilidade;
- retry explícito em falhas recuperáveis.

## 27. Tratamento de erros

Arquivos obrigatórios:

- `app/error.tsx`
- `app/global-error.tsx`
- `app/not-found.tsx`

Categorias:

- erro de validação;
- não autorizado;
- proibido;
- não encontrado;
- conflito;
- indisponível;
- erro inesperado.

Mensagens não devem revelar detalhes técnicos.

## 28. Loading states

Toda tela com dependência remota deve possuir:

- estado de carregamento;
- skeleton coerente;
- prevenção de layout shift;
- feedback em mutação;
- timeout visual quando necessário.

## 29. Empty states

Estados vazios devem explicar:

- o que não existe;
- por que pode estar vazio;
- qual ação autorizada está disponível.

## 30. Realtime

Usar somente quando necessário.

Casos aprovados:

- nova mensagem;
- alteração de posição em fila;
- conversa assumida;
- status de entrega;
- atualização crítica de atendimento.

Requisitos:

- filtro por escopo;
- cleanup da subscription;
- reconexão;
- prevenção de duplicidade;
- fallback para atualização manual.

## 31. Atualização otimista

Permitida apenas quando:

- operação é simples;
- conflito é improvável;
- rollback é confiável;
- segurança não depende do resultado visual.

Não usar em:

- mudança de cargo;
- transferência crítica;
- exclusão;
- auditoria;
- alteração financeira;
- ação irreversível.

## 32. Segurança no cliente

Obrigatório:

- sem segredos em `NEXT_PUBLIC_*`;
- sanitização;
- CSP quando configurado;
- proteção contra XSS;
- validação de links;
- cookies seguros;
- evitar HTML não confiável;
- ocultar detalhes sensíveis em logs.

## 33. Observabilidade

Eventos mínimos:

- page view;
- erro de tela;
- falha de API;
- duração de carregamento;
- falha de upload;
- falha de realtime;
- ação crítica concluída;
- ação crítica negada.

Dados pessoais devem ser minimizados.

## 34. Testes

### Unitários

- helpers;
- validações;
- formatadores;
- reducers;
- regras visuais derivadas.

### Componentes

- estados;
- acessibilidade;
- permissões visuais;
- erros;
- loading;
- formulários.

### Integração

- API client;
- autenticação;
- tabelas;
- upload;
- realtime.

### E2E

- login;
- navegação por cargo;
- fila;
- atendimento;
- handoff;
- encerramento;
- auditoria;
- upload;
- áreas técnicas.

## 35. Performance

Metas:

- JavaScript mínimo;
- Server Components por padrão;
- imagens otimizadas;
- imports seletivos;
- lazy load para áreas pesadas;
- evitar dependências desnecessárias;
- virtualização em listas extensas;
- paginação;
- cache controlado.

## 36. Convenções de nomes

- componentes: `PascalCase`;
- hooks: `useCamelCase`;
- funções: `camelCase`;
- constantes: `UPPER_SNAKE_CASE`;
- arquivos de componente: `kebab-case.tsx` ou padrão único definido;
- rotas: `kebab-case`;
- tipos: `PascalCase`.

## 37. Critérios de aceitação

A arquitetura está implementada quando:

- App Router está organizado por módulos;
- Server Components são o padrão;
- páginas privadas validam sessão;
- navegação respeita cargo;
- backend continua sendo autoridade;
- não existem permissões individuais;
- design system é consistente;
- formulários validam cliente e servidor;
- telas possuem loading, erro e vazio;
- communication bloqueia IA após handoff;
- auditoria completa é restrita;
- uploads passam pelo backend;
- testes críticos passam;
- acessibilidade mínima está validada.

## 38. Proibições

É proibido:

- usar `service_role` no frontend;
- criar regra crítica somente em componente;
- conceder permissão por usuário;
- armazenar segredo no bundle;
- duplicar tipos sem necessidade;
- chamar banco diretamente de componente;
- usar `any` indiscriminadamente;
- carregar listas sem paginação;
- disparar IA após atendimento humano;
- exibir timeline completa para cargo não autorizado;
- usar URLs públicas permanentes para documentos sensíveis;
- ignorar estados de erro e carregamento.
