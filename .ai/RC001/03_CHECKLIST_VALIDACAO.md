
# 03_CHECKLIST_VALIDACAO

## Objetivo

Este documento define a validação obrigatória antes da abertura do PR da RC-001.
Nenhum item pode ser marcado como concluído sem teste real.

---

# 1. Frontend

- [ ] Login
- [ ] Logout
- [ ] Navegação
- [ ] Sidebar
- [ ] Permissões por cargo
- [ ] Chat
- [ ] Upload
- [ ] Histórico
- [ ] Tratamento de erro
- [ ] Loading
- [ ] Responsividade básica

---

# 2. APIs

- [ ] Todas respondem
- [ ] Status HTTP corretos
- [ ] JSON padronizado
- [ ] Tratamento de erro
- [ ] Sem stack trace exposto

---

# 3. n8n

- [ ] Todos workflows ativos
- [ ] Webhooks respondendo
- [ ] Subworkflows funcionando
- [ ] Sem nodes desconectados
- [ ] Fluxos de erro funcionando
- [ ] Reinício do n8n validado

---

# 4. Supabase

- [ ] Conexão
- [ ] CRUD
- [ ] RLS
- [ ] Persistência
- [ ] Consultas principais
- [ ] Sem erros de permissão

---

# 5. OCR

- [ ] Imagem válida
- [ ] PDF válido
- [ ] Baixa confiança
- [ ] Comprovante simplificado
- [ ] Erro controlado
- [ ] Resposta padronizada

---

# 6. Conciliação

- [ ] XLS
- [ ] XLSX
- [ ] CSV
- [ ] Matrículas
- [ ] Divergências
- [ ] Resultado final

---

# 7. Integrações

- [ ] Google Drive
- [ ] APIs internas
- [ ] Variáveis de ambiente
- [ ] Credenciais preservadas

---

# 8. Segurança

- [ ] Secret scan
- [ ] Sem credenciais hardcoded
- [ ] Sem tokens em logs
- [ ] Sem URLs incorretas

---

# 9. Build

- [ ] Instala dependências
- [ ] Build
- [ ] Lint
- [ ] Testes automatizados
- [ ] Sem erros críticos

---

# 10. Regressão

Executar novamente os principais fluxos após todas as correções:

- [ ] Chat
- [ ] Upload
- [ ] OCR
- [ ] Conciliação
- [ ] Configuração de agentes
- [ ] Dashboard
- [ ] APIs
- [ ] Webhooks

---

## Critério de aprovação

A RC-001 somente poderá seguir para PR quando:

- todos os itens obrigatórios estiverem concluídos;
- não existir bug crítico aberto;
- os fluxos principais estiverem funcionando ponta a ponta;
- o relatório final estiver atualizado.

## Evidências

Registrar:

- screenshots relevantes;
- logs sanitizados;
- IDs de execução do n8n;
- resultado do build;
- resultado do lint;
- resultado dos testes;
- observações de regressão.
