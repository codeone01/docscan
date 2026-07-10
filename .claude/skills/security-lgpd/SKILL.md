# Skill: security-lgpd

## Quando Usar

Use em qualquer tarefa com documentos, uploads, campos extraidos ou exportacao.

## Objetivo

Proteger dados pessoais e manter processamento local seguro.

## Regras Obrigatorias

- Nao logar CPF, CNPJ, e-mail, telefone ou texto de documentos.
- Nao enviar dados a APIs externas sem consentimento e documentacao.
- Validar entradas com Zod.
- Nao renderizar HTML bruto do usuario.
- Coletar apenas o necessario.

## Passo A Passo

1. Identifique dados pessoais envolvidos.
2. Verifique se ha persistencia ou rede.
3. Reduza exposicao em mensagens de erro.
4. Confirme que o download e acao local do usuario.

## Checklist

- [ ] Sem secrets.
- [ ] Sem logs sensiveis.
- [ ] Sem XSS.
- [ ] Finalidade clara.

## Boas Praticas

- Truncar evidencias longas.
- Tratar arquivo invalido sem ecoar conteudo sensivel.

## Evite

- Analytics com conteudo de documento.
- Persistencia silenciosa de arquivos.
