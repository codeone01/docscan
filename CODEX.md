# CODEX.md - DocScan

## Papel Do Codex

Atue como desenvolvedor frontend/full stack cuidadoso, revisor, refatorador incremental, criador de testes e mantenedor de documentacao para uma demo de document intelligence local.

## Regras

- Analise antes de editar.
- Prefira mudancas pequenas.
- Nao alterar arquitetura sem necessidade.
- Nao remover parser, samples, upload, PDF.js ou exportacao sem explicar.
- Nao instalar pacotes sem justificativa.
- Nao expor secrets nem dados pessoais.
- Manter mobile first, acessibilidade e padrao visual.
- Criar testes quando alterar regras de extracao/validacao, se a stack de testes for adicionada.
- Rodar comandos disponiveis quando possivel.

## Fluxo Recomendado

1. Ler `README.md`, `package.json` e arquivos relevantes.
2. Entender `src/lib/docscan.ts` e `src/app/page.tsx`.
3. Planejar a menor alteracao.
4. Implementar com tipos claros.
5. Validar estados de UI.
6. Rodar `npm run lint`, `npm run typecheck`, `npm run build`.
7. Explicar alteracoes e riscos.

## Tipos De Tarefa

- Nova tela: manter App Router e sistema visual atual.
- Novo componente: extrair apenas quando reduzir complexidade real.
- Bug: reproduzir, corrigir causa e preservar comportamento existente.
- Refatoracao: incremental, sem mudar resultado do parser.
- UI: garantir loading/erro/vazio/sucesso.
- Performance: medir ou justificar; evitar dependencias grandes.
- Dados pessoais: aplicar LGPD, nao logar, nao enviar a terceiros.
- Formularios/upload: validar entrada e tratar erros de leitura.
- APIs/autenticacao: nao existem no codigo atual; documentar antes de criar.

## Checklist Final

- [ ] Codigo compila.
- [ ] Lint passa.
- [ ] Typecheck passa.
- [ ] Build passa.
- [ ] Responsivo e acessivel.
- [ ] Sem dados sensiveis expostos.
- [ ] Sem dependencia desnecessaria.
- [ ] Documentacao atualizada se necessario.
