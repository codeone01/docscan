# Skill: testing-tdd

## Quando Usar

Use ao alterar parsing, validacao, upload, PDF ou estados criticos de UI.

## Objetivo

Garantir confianca nas regras de document intelligence.

## Regras Obrigatorias

- Testar funcoes puras antes de UI quando possivel.
- Cobrir sucesso, erro e documento desconhecido.
- Nao testar detalhes internos frageis.
- Rodar comandos disponiveis antes de finalizar.

## Passo A Passo

1. Defina casos de entrada e saida.
2. Escreva teste para `analyzeDocument`.
3. Implemente ou ajuste regra.
4. Cubra regressao.

## Checklist

- [ ] Nota fiscal, contrato e formulario cobertos.
- [ ] Campos obrigatorios validados.
- [ ] Erros de arquivo considerados.

## Estado Atual

Testes automatizados nao foram identificados. Recomendacao: Vitest para `src/lib` e React Testing Library para UI.

## Evite

- Snapshot grande de tela inteira.
- Testes dependentes de hora sem controlar data.
