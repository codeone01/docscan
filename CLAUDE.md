# CLAUDE.md - DocScan

## Visao Geral

DocScan e uma demo de document intelligence em Next.js. A aplicacao roda no navegador e permite colar texto ou carregar arquivos textuais/PDFs pesquisaveis para detectar tipo de documento, extrair campos estruturados, calcular confianca, validar campos obrigatorios e exportar JSON.

Estado atual: demo funcional, sem backend, sem banco, sem login e sem OCR de imagem. O parser e local em TypeScript e a leitura de PDF usa PDF.js apenas para PDFs com camada textual.

Funcionalidades prontas:
- Entrada por texto colado e upload local de `.txt`, `.md`, `.csv`, `.json` e `.pdf`.
- Deteccao de nota fiscal, contrato, formulario ou documento generico.
- Extracao de CNPJ, CPF, e-mail, telefone, valores, datas e campos por tipo.
- Validacao com alertas e download de JSON.

Pendencias identificadas:
- Testes automatizados nao foram identificados.
- OCR real, fila de processamento, templates treinaveis e persistencia sao apenas proximos passos.
- Nao ha autenticacao, autorizacao ou API externa de LLM.

## Stack Tecnica

- Framework: Next.js 14 com App Router.
- Linguagem: TypeScript estrito.
- Pacote: npm.
- UI: React 18, Tailwind CSS, Framer Motion, Lucide React.
- Validacao: Zod.
- PDF: `pdfjs-dist` e `public/pdf.worker.min.mjs`.
- Banco de dados: nao identificado.
- Autenticacao: nao identificada.
- APIs externas: nao identificadas.
- Testes: nao identificados.
- Build/deploy: `next build`; deploy pendente de confirmacao.

## Estrutura Do Projeto

```txt
src/app/
  layout.tsx       Metadados, fontes e shell HTML.
  page.tsx         UI principal, upload, textarea, resultados e exportacao.
  globals.css      Tokens visuais e estilos globais.
src/lib/
  docscan.ts       Tipos, samples, parser, extracao, validacao e normalizacao.
  pdf.ts           Extracao de texto de PDF via PDF.js.
  cn.ts            Helper para classes Tailwind.
public/
  pdf.worker.min.mjs Worker do PDF.js servido estaticamente.
```

Nao colocar regras de extracao dentro de JSX quando elas puderem ficar em `src/lib/docscan.ts`. Nao colocar assets grandes ou workers dentro de `src/app`.

## Regras Para Claude Code

- Leia `README.md`, `package.json` e arquivos relacionados antes de editar.
- Prefira mudancas pequenas e localizadas.
- Nao remova suporte a uploads, samples, validacao ou exportacao sem pedido explicito.
- Nao instalar dependencias sem justificar.
- Nao criar backend, OCR ou integracao externa como se ja existissem.
- Preserve TypeScript estrito, Zod e tratamento de erro de arquivos.
- Nao registrar conteudo de documentos, CPF, CNPJ, e-mail ou telefone em logs.
- Antes de alterar parsing, entenda `analyzeDocument`, `extractInvoice`, `extractContract`, `extractForm` e `validate`.

## Clean Code

- Componentes devem ter responsabilidade clara.
- Regras de negocio ficam em `src/lib`.
- Nomes devem refletir dominio: documento, campo, evidencia, confianca, validacao.
- Evite logica complexa dentro do JSX.
- Evite duplicacao de regex, labels e validacoes.
- Use tipos exportados quando houver contrato entre UI e parser.
- Comentarios apenas para explicar decisoes nao obvias.

## UX/UI

- Mobile first e responsivo.
- Upload e textarea devem ter estados claros de erro/sucesso.
- Resultados precisam manter legibilidade para documentos longos.
- Campos sensiveis devem ser apresentados apenas como resultado da acao local do usuario.
- Botoes precisam ter `type="button"` quando nao submetem formulario.
- Preserve foco visivel, contraste e areas de toque confortaveis.
- Animacoes devem ser leves e respeitar `prefers-reduced-motion`.

## Performance

- Nao bloquear a UI com parsing desnecessariamente pesado.
- Evite ler PDF mais de uma vez para a mesma acao.
- Mantenha PDF.js carregado dinamicamente em `src/lib/pdf.ts`.
- Nao adicionar bibliotecas grandes para tarefas que regex/TypeScript resolvem.
- Trunque evidencias e previews quando necessario para evitar UI pesada.

## Seguranca

- Nunca exponha secrets ou tokens.
- Trate arquivos como entrada nao confiavel.
- Nao use `dangerouslySetInnerHTML` para conteudo de documento.
- Valide texto com Zod antes de processar.
- Evite logs com dados pessoais.
- Downloads devem conter apenas o JSON que o usuario gerou localmente.

## LGPD

- DocScan lida com possiveis dados pessoais como CPF, CNPJ, e-mail, telefone e endereco.
- Coletar apenas o arquivo/texto que o usuario fornece.
- Nao persistir documentos sem consentimento explicito.
- Nao enviar conteudo para APIs externas sem documentar finalidade e consentimento.
- Mensagens de erro nao devem ecoar dados pessoais completos.

## TDD E Testes

Testes automatizados ainda nao foram identificados no projeto atual. Antes de implementar TDD, avaliar Vitest para `src/lib/docscan.ts` e React Testing Library para a UI.

Prioridades de teste:
- `analyzeDocument` por tipo de documento.
- Validacao de campos obrigatorios.
- PDFs sem camada textual e arquivos nao suportados.
- Estados de erro, vazio e sucesso na UI.

## Fluxo Para Nova Feature

1. Entender o fluxo atual em `page.tsx`.
2. Ler regras em `src/lib/docscan.ts`.
3. Planejar alteracao minima.
4. Ajustar tipos e schemas.
5. Implementar parser ou UI.
6. Cobrir loading, erro, vazio e sucesso.
7. Rodar `npm run lint`, `npm run typecheck` e `npm run build`.
8. Revisar LGPD, performance e acessibilidade.

## Checklist Final

- [ ] O projeto continua rodando na porta 3014?
- [ ] Upload, texto colado e samples continuam funcionando?
- [ ] Lint, typecheck e build passam?
- [ ] Nao houve exposicao de dados pessoais em logs?
- [ ] UI continua responsiva?
- [ ] README/documentacao foram atualizados quando necessario?
