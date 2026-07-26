# RC - Homologação Autônoma

> Execute **um prompt por vez**, sempre na mesma sessão do
> OpenCode/Deep. Somente inicie o próximo após a conclusão completa do
> anterior.

------------------------------------------------------------------------

# PROMPT 1 --- Auditoria Técnica e Preparação da Homologação

OBJETIVO

Executar uma auditoria completa da implementação do RC antes da
homologação.

IMPORTANTE

Você NÃO deve assumir que algo funciona apenas porque existe código.

Toda afirmação deve ser baseada em evidências reais.

TAREFAS

1.  Analise completamente o projeto.
2.  Localize Frontend, Backend, APIs, Webhooks, n8n, Supabase, OCR,
    Fluxo de Chat, Fluxo de Conciliação, Banco e Variáveis de ambiente.
3.  Gere um mapa completo das dependências.
4.  Verifique imports quebrados, rotas inexistentes, endpoints sem uso,
    componentes órfãos, migrations pendentes, tabelas inconsistentes,
    erros de tipagem, build, lint e configurações.
5.  Localize TODOS os pontos que podem impedir o funcionamento completo
    do RC.
6.  NÃO altere lógica de negócio ainda.
7.  Gere relatório com problemas encontrados, severidade, impacto e
    correção sugerida.

IMPORTANTE

Não marque nada como aprovado.

Ao finalizar, aguarde o próximo prompt.

------------------------------------------------------------------------

# PROMPT 2 --- Execução Completa dos Testes e Correções

OBJETIVO

Executar TODOS os testes reais do RC.

Não utilizar testes simulados. Não criar arquivos fictícios. Não gerar
PDFs vazios. Não utilizar mocks para aprovar funcionalidades.

Utilize exclusivamente os arquivos reais disponibilizados para
homologação.

Os arquivos da pasta de testes são IMUTÁVEIS.

Antes de iniciar: - gerar inventário - tamanho - hash SHA256 - data de
modificação

Após finalizar comparar novamente todos os hashes.

Caso qualquer arquivo seja alterado: ABORTAR HOMOLOGAÇÃO.

Testar Upload, OCR, Extração, Confidence, Parser, Persistência, Banco,
APIs, Frontend, Chat, Conciliação, Tratamento de erros, Logs, Casos de
sucesso, Casos inválidos, PDFs simplificados, PDFs completos, Imagens,
Duplicidade e Integração entre módulos.

Sempre que encontrar um erro: 1. localizar causa raiz 2. corrigir 3.
executar novamente

Repita até que todos os testes passem.

Ao terminar gerar PASS ou FAIL com evidências reais.

------------------------------------------------------------------------

# PROMPT 3 --- Validação Final e Liberação para RC

OBJETIVO

Executar uma auditoria FINAL.

Assuma postura de auditor independente.

Sua missão NÃO é aprovar.

Sua missão é tentar reprovar o RC.

Somente aprove caso não existam evidências de falhas.

Execute novamente todo o fluxo: Upload → OCR → Extração → Persistência →
Banco → Frontend → Chat → Conciliação → Resposta final.

Valide desempenho, estabilidade, consistência, integridade, segurança,
hashes dos arquivos, banco, logs, APIs, build e deploy local.

Verifique se todas as correções feitas durante o Prompt 2 continuam
funcionando.

Caso encontre QUALQUER regressão, reprovar imediatamente.

Gerar relatório com: 1. Resumo executivo 2. Funcionalidades aprovadas 3.
Funcionalidades reprovadas 4. Evidências 5. Testes executados 6.
Cobertura 7. Riscos remanescentes 8. Problemas conhecidos 9.
Recomendações 10. Decisão final

A decisão final somente poderá ser:

✅ RC APROVADO PARA VALIDAÇÃO HUMANA

ou

❌ RC REPROVADO

É proibido aprovar parcialmente. É proibido assumir funcionamento sem
evidência. A homologação somente termina quando existir evidência
objetiva para cada funcionalidade testada.
