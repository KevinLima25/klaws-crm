
# 04_PROCEDIMENTO_GIT

## Objetivo

Garantir que todas as alterações da RC-001 sejam rastreáveis, revisáveis e seguras.

---

# Fluxo obrigatório

1. Atualizar a branch principal local.
2. Criar uma nova branch da RC-001.
3. Implementar apenas correções e conclusões de funcionalidades já iniciadas.
4. Executar validações após cada bloco de alterações.
5. Realizar commits organizados.
6. Enviar a branch ao GitHub.
7. Abrir um único Pull Request.
8. NÃO realizar merge.

---

# Nome da branch

Sugestão:

```
rc/001-stabilization
```

---

# Regras de commit

Cada commit deve representar uma alteração lógica.

Exemplos:

- fix(chat): corrige retorno do webhook
- fix(ocr): trata comprovantes simplificados
- fix(n8n): corrige fluxo de resposta
- fix(frontend): remove loading infinito
- chore(validation): ajustes de testes

Evitar commits genéricos como:

- update
- ajustes
- correções
- final

---

# Antes de cada commit

Confirmar:

- Build aprovado
- Lint aprovado
- Fluxo afetado testado
- Sem arquivos temporários
- Sem credenciais
- Sem tokens
- Sem segredos

---

# Antes do Push

Executar novamente:

- Build
- Lint
- Testes automatizados disponíveis
- Fluxos principais

---

# Pull Request

O PR deve conter:

## Resumo

Objetivo da RC.

## Bugs corrigidos

Lista completa.

## Funcionalidades concluídas

Lista completa.

## Testes executados

Relacionar todos.

## Regressões verificadas

Informar resultados.

## Limitações

Descrever apenas bloqueios reais.

---

# Evidências obrigatórias

Anexar quando possível:

- Logs sanitizados
- Screenshots
- IDs de execução do n8n
- Resultado do Build
- Resultado do Lint
- Resultado dos testes

---

# É proibido

- Merge
- Force Push sem necessidade extrema
- Alterar histórico da branch principal
- Excluir branches de trabalho
- Commitar credenciais
- Commitar arquivos temporários

---

# Checklist final

- [ ] Branch criada
- [ ] Commits organizados
- [ ] Build aprovado
- [ ] Lint aprovado
- [ ] Testes executados
- [ ] Push realizado
- [ ] PR aberto
- [ ] Relatório anexado
- [ ] Merge NÃO realizado

---

# Entrega esperada

Ao concluir, fornecer:

- Nome da branch
- Link do Pull Request
- Resumo das alterações
- Lista de commits
- Lista de bugs corrigidos
- Funcionalidades concluídas
- Testes executados
- Pendências remanescentes
