
# 02_FUNCIONALIDADES_PENDENTES

## Objetivo

Concluir exclusivamente funcionalidades que já existem no projeto e ainda não estão completas.
Não iniciar funcionalidades novas.

---

# Ordem obrigatória

1. Inventariar funcionalidades parcialmente implementadas.
2. Confirmar se existe código iniciado.
3. Finalizar implementação.
4. Validar integração.
5. Executar testes de regressão.
6. Registrar evidências.

---

# Funcionalidades prioritárias

## 1. Chat CRM

Checklist:

- Envio de texto
- Upload de até 5 arquivos
- Indicadores de carregamento
- Tratamento de erro
- Histórico
- Respostas do n8n
- Tratamento de timeout

Critério:

Todo fluxo deve responder corretamente ao usuário.

---

## 2. Upload de arquivos

Validar:

- PDF
- PNG
- JPG
- JPEG
- XLS
- XLSX
- CSV

Confirmar:

- tamanho máximo
- validação
- mensagens de erro
- múltiplos arquivos
- envio ao webhook correto

---

## 3. Agente de Comprovantes (OCR)

Confirmar:

- OCR executa
- extração correta
- baixa confiança
- comprovante simplificado
- erro de OCR
- retorno padronizado
- integração completa frontend → n8n → resposta

---

## 4. Agente de Conciliação

Validar:

- leitura de planilhas
- identificação de matrículas
- cruzamento de dados
- divergências
- resposta ao frontend

---

## 5. Configuração de Agentes

Validar:

- leitura da configuração
- atualização
- persistência no Supabase
- permissões por cargo
- telas administrativas

---

## 6. Dashboard

Finalizar apenas recursos já iniciados.

Não adicionar novos widgets.

---

## 7. Integrações

Validar:

- Supabase
- Google Drive
- n8n
- Webhooks
- APIs internas

---

# Funcionalidades que NÃO devem ser iniciadas

- novos módulos
- novas páginas
- novos agentes
- mudanças de arquitetura
- novas integrações
- melhorias estéticas sem relação com bugs

---

# Critério de conclusão

Cada funcionalidade somente poderá ser marcada como concluída quando:

- implementação finalizada;
- integração funcionando;
- testes aprovados;
- regressão inexistente;
- documentação do PR atualizada.

Ao final gerar uma tabela:

| Funcionalidade | Situação Inicial | Situação Final | Testes | Status |
|---|---|---|---|---|
