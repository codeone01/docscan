# Skill: code-quality

## Quando Usar

Use em novas implementacoes, correcoes e refatoracoes no DocScan.

## Objetivo

Manter parser, UI e utilitarios claros, tipados e faceis de evoluir.

## Regras Obrigatorias

- Responsabilidade unica por funcao/componente.
- Regras de extracao em `src/lib/docscan.ts`, nao no JSX.
- Tipos explicitos para contratos de parser e UI.
- Baixo acoplamento entre upload, PDF e analise.
- Refatoracao incremental sem mudar comportamento sem necessidade.

## Passo A Passo

1. Leia o fluxo atual.
2. Identifique duplicacao ou complexidade real.
3. Extraia funcoes pequenas.
4. Preserve nomes de dominio.
5. Rode lint/typecheck/build.

## Checklist

- [ ] Sem `any`.
- [ ] Sem duplicacao relevante.
- [ ] Nomes claros.
- [ ] Comportamento preservado.

## Boas Praticas

- Preferir `ExtractedField`, `ScanResult` e `DocumentType`.
- Separar validacao, extracao e normalizacao.

## Evite

- Reescrever `page.tsx` inteiro para ajuste pontual.
- Espalhar regex por componentes.
