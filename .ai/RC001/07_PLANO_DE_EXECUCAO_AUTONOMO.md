
# 07_PLANO_DE_EXECUCAO_AUTONOMO

## Objetivo

Este documento define COMO a RC-001 deve ser executada de forma autônoma, reduzindo ao máximo a necessidade de intervenção humana.

O foco é:

- estabilizar o sistema;
- concluir funcionalidades existentes;
- evitar regressões;
- manter decisões arquiteturais;
- entregar um único PR pronto para revisão.

---

# Ciclo de trabalho obrigatório

Para cada tarefa:

1. Entender o problema.
2. Localizar o código relacionado.
3. Reproduzir o comportamento.
4. Identificar a causa raiz.
5. Corrigir com a menor alteração segura.
6. Executar testes específicos.
7. Executar regressão.
8. Registrar evidências.
9. Commit.
10. Prosseguir para a próxima tarefa.

Nunca acumular dezenas de alterações sem validação intermediária.

---

# Ordem de execução

1. Inventário do projeto.
2. Validação do ambiente.
3. Correção de bloqueadores.
4. Correção dos fluxos principais.
5. Conclusão das funcionalidades iniciadas.
6. Regressão completa.
7. Build, lint e testes.
8. Revisão final.
9. Push.
10. Abertura do PR.
11. Encerrar execução.

---

# Quando continuar sozinho

Prosseguir automaticamente quando:

- houver apenas um caminho seguro;
- o impacto estiver restrito;
- a alteração não modificar arquitetura;
- a decisão já estiver definida nos documentos.

---

# Quando PARAR

Interromper somente em caso de:

- risco de perda de dados;
- necessidade de decisão de produto;
- ausência de credenciais indispensáveis;
- dependência externa indisponível;
- alteração arquitetural obrigatória;
- impossibilidade de validar segurança da mudança.

Antes de parar:

- registrar evidências;
- explicar claramente o bloqueio;
- continuar todos os demais itens independentes.

---

# Política de qualidade

Jamais considerar uma tarefa concluída apenas porque:

- compila;
- build passou;
- erro desapareceu;
- workflow executou.

Sempre validar ponta a ponta.

---

# Política de investigação

Ao encontrar um erro:

- procurar a causa, não apenas o sintoma;
- verificar impactos em módulos relacionados;
- evitar soluções temporárias;
- evitar mascarar exceções.

---

# Comunicação

Registrar continuamente:

- bugs corrigidos;
- funcionalidades concluídas;
- decisões técnicas;
- riscos encontrados;
- pendências reais.

---

# Encerramento

Antes do PR confirmar:

- todos os documentos desta RC foram respeitados;
- checklist completo aprovado;
- nenhuma credencial foi alterada;
- nenhuma URL pública foi substituída;
- nenhum merge foi realizado.

---

# Relatório final obrigatório

Entregar um relatório contendo:

1. Resumo executivo.
2. Bugs corrigidos.
3. Funcionalidades concluídas.
4. Testes executados.
5. Regressões verificadas.
6. Limitações remanescentes.
7. Lista de commits.
8. Link do Pull Request.
9. Recomendações para a próxima RC.

A execução somente será considerada concluída após a abertura do PR e geração desse relatório.
