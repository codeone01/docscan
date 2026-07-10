# AGENTS.md - DocScan

## Objetivo

Demo Next.js de document intelligence local: extrair campos estruturados de texto/PDF pesquisavel, validar dados e exportar JSON sem backend.

## Como Rodar

```bash
npm install
npm run dev
```

URL: `http://127.0.0.1:3014`

## Validacao

```bash
npm run lint
npm run typecheck
npm run build
```

Testes automatizados nao foram identificados.

## Estrutura

```txt
src/app/page.tsx      UI, upload, textarea, resultados, JSON.
src/lib/docscan.ts    Parser, tipos, samples, validacao.
src/lib/pdf.ts        Extracao de texto de PDFs pesquisaveis.
public/pdf.worker.min.mjs
```

## Regras De Modificacao

- Nao criar backend ou OCR nesta demo sem pedido explicito.
- Nao mover parsing para componentes.
- Preserve Zod, TypeScript estrito e tratamento de erro.
- Nao instalar dependencias sem justificativa.
- Nao alterar outros projetos.

## Seguranca E LGPD

- CPF, CNPJ, e-mail, telefone e documentos podem ser dados pessoais.
- Nao logar conteudo de documentos.
- Nao enviar dados para APIs externas.
- Nao usar HTML bruto com texto do usuario.
- Mensagens de erro devem ser genericas e seguras.

## UX/UI

- Mobile first.
- Upload, erro de arquivo, resultado vazio e sucesso precisam ficar claros.
- Preserve contraste, foco visivel e botoes com area de toque confortavel.

## Performance

- Evite releitura desnecessaria de arquivos.
- Mantenha PDF.js isolado em `src/lib/pdf.ts`.
- Nao adicionar bibliotecas grandes sem necessidade.

## Checklist

- [ ] Mudanca pequena e focada.
- [ ] Lint/typecheck/build executados.
- [ ] Sem dados pessoais em logs.
- [ ] Responsividade preservada.
- [ ] README atualizado se o comportamento mudou.
