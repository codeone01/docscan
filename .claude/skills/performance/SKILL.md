# Skill: performance

## Quando Usar

Use em melhorias de carregamento, upload, PDF e renderizacao de resultados.

## Objetivo

Manter a demo rapida em desktop e mobile.

## Regras Obrigatorias

- Evitar dependencias grandes.
- Evitar processamento duplicado do mesmo arquivo.
- Manter PDF.js carregado sob demanda.
- Nao renderizar listas enormes sem necessidade.

## Passo A Passo

1. Identifique gargalo real.
2. Reduza trabalho no cliente.
3. Preserve feedback visual durante operacoes.
4. Rode build.

## Checklist

- [ ] Bundle nao cresceu sem motivo.
- [ ] PDF worker continua estatico.
- [ ] UI nao trava em entradas comuns.

## Boas Praticas

- Limitar preview/evidencia.
- Reutilizar resultados ja calculados.

## Evite

- OCR pesado no main thread.
- Bibliotecas de parsing sem necessidade.
