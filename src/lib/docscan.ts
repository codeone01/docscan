import { z } from "zod";

export type DocumentType = "invoice" | "contract" | "form" | "unknown";

export type ExtractedField = {
  key: string;
  label: string;
  value: string;
  confidence: number;
  evidence: string;
};

export type ValidationIssue = {
  severity: "info" | "warning" | "critical";
  message: string;
};

export type ScanResult = {
  type: DocumentType;
  typeLabel: string;
  confidence: number;
  summary: string;
  fields: ExtractedField[];
  issues: ValidationIssue[];
  normalizedJson: Record<string, string>;
};

export type SampleDocument = {
  id: "invoice" | "contract" | "form";
  title: string;
  label: string;
  text: string;
};

const textSchema = z.string().trim().min(40, "Envie um documento com pelo menos 40 caracteres.");

const samples: SampleDocument[] = [
  {
    id: "invoice",
    title: "Nota fiscal de servico",
    label: "NFS-e",
    text: `NOTA FISCAL DE SERVICO ELETRONICA
Numero da Nota: 2026-0418
Data de Emissao: 18/05/2026
Prestador: Atlas Automacoes Ltda
CNPJ: 12.345.678/0001-90
Tomador: Northstar Comercio Digital
CNPJ: 98.765.432/0001-10
Descricao: Desenvolvimento de automacao para atendimento com IA.
Valor dos Servicos: R$ 18.450,00
ISS: R$ 922,50
Vencimento: 28/05/2026
Email financeiro: financeiro@northstar.co`
  },
  {
    id: "contract",
    title: "Contrato de prestacao",
    label: "Contrato",
    text: `CONTRATO DE PRESTACAO DE SERVICOS
Contratante: Lumina Ventures S.A.
CNPJ: 43.210.987/0001-55
Contratada: Studio Orbit Tecnologia Ltda
CNPJ: 11.222.333/0001-44
Objeto: criacao de dashboard analytics em tempo real, integracoes e automacoes internas.
Valor total: R$ 72.000,00
Forma de pagamento: 4 parcelas mensais.
Inicio da vigencia: 01/06/2026
Termino da vigencia: 30/09/2026
Foro: Sao Paulo - SP
Contato: juridico@luminaventures.com`
  },
  {
    id: "form",
    title: "Formulario cadastral",
    label: "Cadastro",
    text: `FORMULARIO DE CADASTRO DE FORNECEDOR
Razao Social: Prisma Data Consultoria Ltda
Nome Fantasia: Prisma Data
CNPJ: 77.888.999/0001-21
Responsavel: Marina Torres
CPF: 123.456.789-09
Telefone: +55 11 98888-7777
Email: marina@prismadata.com.br
Endereco: Avenida Paulista, 1000 - Sao Paulo - SP
Banco: 341
Agencia: 1234
Conta: 98765-0`
  }
];

const patterns = {
  cnpj: /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g,
  cpf: /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g,
  email: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
  phone: /(?:\+55\s?)?(?:\(?\d{2}\)?\s?)?\d{4,5}-?\d{4}/g,
  money: /R\$\s?\d{1,3}(?:\.\d{3})*,\d{2}/g,
  date: /\b\d{2}\/\d{2}\/\d{4}\b/g
};

function compact(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function findLine(text: string, expression: RegExp) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => expression.test(line));
}

function matchFirst(text: string, expression: RegExp) {
  const match = text.match(expression);
  return match?.[0] ?? "";
}

function valueAfterLabel(text: string, labels: string[]) {
  const escaped = labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const expression = new RegExp(`(?:${escaped})\\s*:?\\s*([^\\n]+)`, "i");
  const match = text.match(expression);
  return match?.[1]?.trim() ?? "";
}

function scoreDocument(text: string, keywords: string[]) {
  const normalized = text.toLowerCase();
  return keywords.reduce((score, keyword) => (normalized.includes(keyword) ? score + 1 : score), 0);
}

function detectType(text: string): { type: DocumentType; confidence: number } {
  const invoiceScore = scoreDocument(text, ["nota fiscal", "nf-e", "nfs-e", "tomador", "prestador", "iss", "valor dos servicos"]);
  const contractScore = scoreDocument(text, ["contrato", "contratante", "contratada", "vigencia", "foro", "parcelas"]);
  const formScore = scoreDocument(text, ["formulario", "cadastro", "responsavel", "endereco", "agencia", "conta"]);

  const scores: Array<{ type: DocumentType; score: number }> = [
    { type: "invoice", score: invoiceScore },
    { type: "contract", score: contractScore },
    { type: "form", score: formScore }
  ];

  const winner = scores.sort((a, b) => b.score - a.score)[0];
  if (!winner || winner.score === 0) {
    return { type: "unknown", confidence: 42 };
  }

  return { type: winner.type, confidence: Math.min(96, 48 + winner.score * 9) };
}

function makeField(key: string, label: string, value: string, confidence: number, evidence = value): ExtractedField | null {
  if (!value.trim()) return null;
  return {
    key,
    label,
    value: value.trim(),
    confidence,
    evidence: compact(evidence).slice(0, 160)
  };
}

function addField(fields: ExtractedField[], field: ExtractedField | null) {
  if (field) fields.push(field);
}

function baseFields(text: string) {
  const fields: ExtractedField[] = [];
  const cnpjs = Array.from(new Set(text.match(patterns.cnpj) ?? []));
  const emails = Array.from(new Set(text.match(patterns.email) ?? []));
  const phones = Array.from(new Set(text.match(patterns.phone) ?? []));

  cnpjs.forEach((cnpj, index) => addField(fields, makeField(`cnpj_${index + 1}`, index === 0 ? "CNPJ principal" : `CNPJ ${index + 1}`, cnpj, 94)));
  addField(fields, makeField("email", "E-mail", emails[0] ?? "", 92));
  addField(fields, makeField("telefone", "Telefone", phones[0] ?? "", 86));

  return fields;
}

function extractInvoice(text: string) {
  const fields = baseFields(text);
  addField(fields, makeField("numero", "Numero da nota", valueAfterLabel(text, ["Numero da Nota", "Nota", "NFS-e"]), 91));
  addField(fields, makeField("emissao", "Data de emissao", valueAfterLabel(text, ["Data de Emissao", "Emissao"]), 90));
  addField(fields, makeField("prestador", "Prestador", valueAfterLabel(text, ["Prestador"]), 88));
  addField(fields, makeField("tomador", "Tomador", valueAfterLabel(text, ["Tomador"]), 88));
  addField(fields, makeField("valor", "Valor total", valueAfterLabel(text, ["Valor dos Servicos", "Valor total"]) || matchFirst(text, patterns.money), 93));
  addField(fields, makeField("vencimento", "Vencimento", valueAfterLabel(text, ["Vencimento"]), 87));
  addField(fields, makeField("descricao", "Descricao", valueAfterLabel(text, ["Descricao"]), 82));
  return fields;
}

function extractContract(text: string) {
  const fields = baseFields(text);
  addField(fields, makeField("contratante", "Contratante", valueAfterLabel(text, ["Contratante"]), 91));
  addField(fields, makeField("contratada", "Contratada", valueAfterLabel(text, ["Contratada"]), 91));
  addField(fields, makeField("objeto", "Objeto", valueAfterLabel(text, ["Objeto"]), 84));
  addField(fields, makeField("valor", "Valor total", valueAfterLabel(text, ["Valor total", "Valor"]) || matchFirst(text, patterns.money), 92));
  addField(fields, makeField("pagamento", "Forma de pagamento", valueAfterLabel(text, ["Forma de pagamento", "Pagamento"]), 82));
  addField(fields, makeField("inicio", "Inicio da vigencia", valueAfterLabel(text, ["Inicio da vigencia", "Inicio"]), 87));
  addField(fields, makeField("termino", "Termino da vigencia", valueAfterLabel(text, ["Termino da vigencia", "Termino"]), 87));
  addField(fields, makeField("foro", "Foro", valueAfterLabel(text, ["Foro"]), 80));
  return fields;
}

function extractForm(text: string) {
  const fields = baseFields(text);
  addField(fields, makeField("razao_social", "Razao social", valueAfterLabel(text, ["Razao Social"]), 91));
  addField(fields, makeField("nome_fantasia", "Nome fantasia", valueAfterLabel(text, ["Nome Fantasia"]), 86));
  addField(fields, makeField("responsavel", "Responsavel", valueAfterLabel(text, ["Responsavel"]), 89));
  addField(fields, makeField("cpf", "CPF", matchFirst(text, patterns.cpf), 93));
  addField(fields, makeField("endereco", "Endereco", valueAfterLabel(text, ["Endereco"]), 82));
  addField(fields, makeField("banco", "Banco", valueAfterLabel(text, ["Banco"]), 74));
  addField(fields, makeField("agencia", "Agencia", valueAfterLabel(text, ["Agencia"]), 78));
  addField(fields, makeField("conta", "Conta", valueAfterLabel(text, ["Conta"]), 78));
  return fields;
}

function validate(type: DocumentType, fields: ExtractedField[]) {
  const issues: ValidationIssue[] = [];
  const keys = new Set(fields.map((field) => field.key));

  const requiredByType: Record<DocumentType, string[]> = {
    invoice: ["cnpj_1", "valor", "emissao"],
    contract: ["contratante", "contratada", "valor"],
    form: ["cnpj_1", "responsavel", "email"],
    unknown: []
  };

  requiredByType[type].forEach((key) => {
    if (!keys.has(key)) {
      issues.push({ severity: "warning", message: `Campo recomendado ausente: ${key.replace("_", " ")}.` });
    }
  });

  const lowConfidence = fields.filter((field) => field.confidence < 80);
  if (lowConfidence.length > 0) {
    issues.push({ severity: "info", message: `${lowConfidence.length} campo(s) precisam de revisao humana.` });
  }

  if (type === "unknown") {
    issues.push({ severity: "critical", message: "Tipo de documento nao identificado com seguranca." });
  }

  return issues;
}

function labelForType(type: DocumentType) {
  const labels: Record<DocumentType, string> = {
    invoice: "Nota fiscal",
    contract: "Contrato",
    form: "Formulario",
    unknown: "Documento generico"
  };
  return labels[type];
}

function normalize(fields: ExtractedField[]) {
  return fields.reduce<Record<string, string>>((accumulator, field) => {
    accumulator[field.key] = field.value;
    return accumulator;
  }, {});
}

export function analyzeDocument(rawText: string): ScanResult {
  const parsed = textSchema.safeParse(rawText);
  if (!parsed.success) {
    return {
      type: "unknown",
      typeLabel: "Documento invalido",
      confidence: 0,
      summary: parsed.error.issues[0]?.message ?? "Documento invalido.",
      fields: [],
      issues: [{ severity: "critical", message: parsed.error.issues[0]?.message ?? "Documento invalido." }],
      normalizedJson: {}
    };
  }

  const text = parsed.data;
  const detection = detectType(text);
  const fields =
    detection.type === "invoice"
      ? extractInvoice(text)
      : detection.type === "contract"
        ? extractContract(text)
        : detection.type === "form"
          ? extractForm(text)
          : baseFields(text);

  const confidenceFromFields =
    fields.length === 0 ? 0 : Math.round(fields.reduce((total, field) => total + field.confidence, 0) / fields.length);
  const confidence = Math.round(detection.confidence * 0.48 + confidenceFromFields * 0.52);
  const issues = validate(detection.type, fields);
  const typeLabel = labelForType(detection.type);

  return {
    type: detection.type,
    typeLabel,
    confidence,
    summary: `${typeLabel} com ${fields.length} campo(s) extraidos e ${issues.length} alerta(s) de validacao.`,
    fields,
    issues,
    normalizedJson: normalize(fields)
  };
}

export function getSamples() {
  return samples;
}

export function previewEvidence(text: string) {
  return findLine(text, /nota fiscal|contrato|formulario|cadastro|prestador|contratante/i) ?? compact(text).slice(0, 120);
}
