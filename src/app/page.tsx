"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSearch,
  FileText,
  Gauge,
  Loader2,
  ScanLine,
  ShieldCheck,
  UploadCloud
} from "lucide-react";
import { ChangeEvent, useMemo, useState } from "react";

import { analyzeDocument, getSamples, previewEvidence, type ScanResult, type ValidationIssue } from "@/lib/docscan";
import { cn } from "@/lib/cn";
import { extractPdfText } from "@/lib/pdf";

const samples = getSamples();

async function readDocumentFile(file: File) {
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    const pdfText = await extractPdfText(file);
    if (pdfText.length < 40) {
      throw new Error("PDF sem camada textual detectavel.");
    }
    return pdfText;
  }

  return file.text();
}

function issueStyles(severity: ValidationIssue["severity"]) {
  if (severity === "critical") return "border-coral/35 bg-coral/10 text-coral";
  if (severity === "warning") return "border-amber/35 bg-amber/10 text-amber";
  return "border-azure/30 bg-azure/10 text-azure";
}

export default function Home() {
  const [text, setText] = useState(samples[0].text);
  const [fileName, setFileName] = useState("exemplo-nfse.txt");
  const [isReading, setIsReading] = useState(false);
  const [fileNotice, setFileNotice] = useState("Exemplo carregado. Troque por um arquivo .txt, .md, .csv ou PDF com camada textual.");

  const result: ScanResult = useMemo(() => analyzeDocument(text), [text]);
  const jsonText = useMemo(() => JSON.stringify(result.normalizedJson, null, 2), [result.normalizedJson]);
  const evidencePreview = useMemo(() => previewEvidence(text), [text]);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsReading(true);
    setFileName(file.name);

    try {
      const nextText = await readDocumentFile(file);
      setText(nextText);
      setFileNotice(
        file.name.toLowerCase().endsWith(".pdf")
          ? "PDF interpretado com PDF.js usando a camada textual real do arquivo."
          : "Arquivo lido localmente no navegador, sem upload para servidor."
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Nao foi possivel ler esse arquivo.";
      setFileNotice(
        `${message} Se for PDF escaneado como imagem, rode OCR antes ou cole o texto extraido manualmente.`
      );
    } finally {
      setIsReading(false);
      event.target.value = "";
    }
  }

  function loadSample(sampleId: string) {
    const sample = samples.find((item) => item.id === sampleId);
    if (!sample) return;
    setText(sample.text);
    setFileName(`${sample.id}-sample.txt`);
    setFileNotice("Exemplo carregado para demonstrar a extracao estruturada.");
  }

  function downloadJson() {
    const blob = new Blob([jsonText], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "docscan-output.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-void text-ink">
      <a
        href="https://eduardoazevedo.tech/"
        className="fixed bottom-3 right-3 z-50 inline-flex items-center gap-2 rounded-full border border-line bg-black/60 px-4 py-2 text-sm text-ink backdrop-blur-xl transition hover:border-amber hover:text-amber sm:bottom-5 sm:right-5"
      >
        <ArrowLeft className="h-4 w-4" />
        Portfolio
      </a>
      <div className="doc-grid pointer-events-none fixed inset-0 opacity-80" />
      <div className="pointer-events-none fixed -left-32 top-20 h-96 w-96 rounded-full bg-azure/16 blur-3xl" />
      <div className="pointer-events-none fixed -right-32 bottom-10 h-96 w-96 rounded-full bg-amber/12 blur-3xl" />

      <section className="relative z-10 mx-auto grid min-h-screen w-full min-w-0 max-w-[1760px] gap-4 p-3 sm:p-4 lg:grid-cols-[340px_minmax(0,1fr)_390px] xl:gap-5 xl:p-6">
        <motion.aside
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65 }}
          className="panel flex min-w-0 flex-col justify-between rounded-[1.5rem] p-4 sm:rounded-[2rem] sm:p-5 lg:min-h-[calc(100vh-2rem)]"
        >
          <div>
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber text-void">
                <FileSearch className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-xl font-semibold">DocScan</p>
                <p className="break-words font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted">Document intelligence</p>
              </div>
            </div>

            <div className="mt-10 sm:mt-12">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">Extracao local</p>
              <h1 className="mt-4 break-words font-display text-4xl font-semibold leading-[0.96] tracking-[-0.035em] sm:text-5xl sm:leading-[0.92]">
                Documentos viram dados revisaveis.
              </h1>
              <p className="mt-5 text-sm leading-7 text-muted">
                Analise notas, contratos e formularios com classificacao, campos estruturados, confianca e alertas de validacao.
              </p>
            </div>

            <div className="mt-8 grid gap-3">
              {samples.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => loadSample(sample.id)}
                  className="min-w-0 rounded-2xl border border-line bg-deep/70 p-4 text-left transition hover:border-amber/50 hover:bg-elevated/80"
                >
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-azure">{sample.label}</span>
                  <span className="mt-2 block break-words font-display text-xl font-semibold">{sample.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-line bg-deep/70 p-4">
            <div className="flex min-w-0 items-center justify-between gap-3">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted">Documento</p>
              <span className="shrink-0 rounded-full bg-azure/10 px-3 py-1 text-xs text-azure">{result.typeLabel}</span>
            </div>
            <p className="mt-3 break-words text-sm leading-6 text-muted">{evidencePreview}</p>
          </div>
        </motion.aside>

        <section className="grid min-w-0 gap-4 lg:min-h-[calc(100vh-2rem)] xl:gap-5">
          <div className="panel relative min-w-0 overflow-hidden rounded-[1.5rem] p-4 sm:rounded-[2rem] sm:p-5">
            <div className="scan-lines pointer-events-none absolute inset-0 opacity-25" />
            <div className="relative z-10 flex min-w-0 flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-amber">Entrada</p>
                <h2 className="mt-2 break-words font-display text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">Documento para analise</h2>
                <p className="mt-2 break-words text-sm text-muted">{fileNotice}</p>
              </div>

              <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-elevated/75 px-5 py-3 text-sm text-ink transition hover:border-amber/60 sm:w-auto md:shrink-0">
                {isReading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                Carregar arquivo
                <input className="sr-only" type="file" accept=".txt,.md,.csv,.json,.pdf,text/plain,application/pdf" onChange={handleFile} />
              </label>
            </div>

            <div className="relative z-10 mt-5 min-w-0">
              <div className="mb-3 flex min-w-0 flex-wrap items-center justify-between gap-3">
                <span className="max-w-full break-all rounded-full border border-line bg-deep/70 px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                  {fileName}
                </span>
                <span className="max-w-full break-words rounded-full border border-green/30 bg-green/10 px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-green">
                  Processamento local
                </span>
              </div>
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                className="min-h-[320px] w-full max-w-full resize-y overflow-x-auto rounded-3xl border border-line bg-[#08131d]/90 p-4 font-mono text-xs leading-6 text-paper shadow-scan outline-none transition placeholder:text-muted focus:border-amber/55 sm:min-h-[420px] sm:p-5 sm:text-sm sm:leading-7"
                placeholder="Cole aqui o texto de uma nota fiscal, contrato ou formulario..."
                spellCheck={false}
              />
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            <div className="panel min-w-0 rounded-3xl p-4 sm:p-5">
              <Gauge className="h-5 w-5 text-amber" />
              <p className="mt-4 whitespace-nowrap font-display text-2xl font-semibold sm:text-3xl">{result.confidence}%</p>
              <p className="mt-1 text-sm text-muted">Confianca</p>
            </div>
            <div className="panel min-w-0 rounded-3xl p-4 sm:p-5">
              <ClipboardList className="h-5 w-5 text-azure" />
              <p className="mt-4 whitespace-nowrap font-display text-2xl font-semibold sm:text-3xl">{result.fields.length}</p>
              <p className="mt-1 text-sm text-muted">Campos</p>
            </div>
            <div className="panel min-w-0 rounded-3xl p-4 sm:p-5">
              <AlertTriangle className="h-5 w-5 text-coral" />
              <p className="mt-4 whitespace-nowrap font-display text-2xl font-semibold sm:text-3xl">{result.issues.length}</p>
              <p className="mt-1 text-sm text-muted">Alertas</p>
            </div>
            <div className="panel min-w-0 rounded-3xl p-4 sm:p-5">
              <ShieldCheck className="h-5 w-5 text-green" />
              <p className="mt-4 whitespace-nowrap font-display text-2xl font-semibold sm:text-3xl">Local</p>
              <p className="mt-1 text-sm text-muted">Privacidade</p>
            </div>
          </div>

          <div className="panel min-w-0 rounded-[1.5rem] p-4 sm:rounded-[2rem] sm:p-5">
            <div className="mb-5 flex min-w-0 items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-azure">Campos extraidos</p>
                <h2 className="mt-2 break-words font-display text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{result.summary}</h2>
              </div>
              <ScanLine className="hidden h-8 w-8 text-amber md:block" />
            </div>

            <div className="grid min-w-0 gap-3 md:grid-cols-2">
              {result.fields.length > 0 ? (
                result.fields.map((field) => (
                  <motion.div
                    key={field.key}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="min-w-0 rounded-2xl border border-line bg-deep/75 p-4"
                  >
                    <div className="flex min-w-0 items-start justify-between gap-3 sm:gap-4">
                      <div className="min-w-0">
                        <p className="break-words font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted">{field.label}</p>
                        <p className="mt-2 break-words font-display text-xl font-semibold">{field.value}</p>
                      </div>
                      <span className="shrink-0 rounded-full border border-amber/30 bg-amber/10 px-2.5 py-1 text-xs text-amber">
                        {field.confidence}%
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 break-words text-xs leading-5 text-muted">{field.evidence}</p>
                  </motion.div>
                ))
              ) : (
                <div className="rounded-2xl border border-coral/30 bg-coral/10 p-4 text-sm text-coral">
                  Nenhum campo estruturado foi encontrado. Cole um documento com labels como CNPJ, Valor, Emissao, Contratante ou Responsavel.
                </div>
              )}
            </div>
          </div>
        </section>

        <aside className="grid min-w-0 gap-4 lg:min-h-[calc(100vh-2rem)] xl:gap-5">
          <div className="panel min-w-0 rounded-[1.5rem] p-4 sm:rounded-[2rem] sm:p-5">
            <div className="mb-5 flex min-w-0 items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-amber">JSON</p>
                <h2 className="mt-2 break-words font-display text-2xl font-semibold">Saida normalizada</h2>
              </div>
              <button
                type="button"
                onClick={downloadJson}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-elevated/75 text-muted transition hover:border-amber hover:text-amber"
                aria-label="Baixar JSON"
              >
                <Download className="h-4 w-4" />
              </button>
            </div>
            <pre className="max-h-[360px] max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-2xl border border-line bg-[#07111a] p-4 text-xs leading-6 text-paper">
              {jsonText}
            </pre>
          </div>

          <div className="panel min-w-0 rounded-[1.5rem] p-4 sm:rounded-[2rem] sm:p-5">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-azure">Validacao</p>
            <div className="mt-5 grid gap-3">
              {result.issues.length > 0 ? (
                result.issues.map((issue, index) => (
                  <div key={`${issue.severity}-${index}`} className={cn("break-words rounded-2xl border p-4 text-sm leading-6", issueStyles(issue.severity))}>
                    {issue.message}
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-green/30 bg-green/10 p-4 text-sm leading-6 text-green">
                  <CheckCircle2 className="mb-3 h-5 w-5" />
                  Nenhum alerta encontrado para os campos principais.
                </div>
              )}
            </div>
          </div>

          <div className="panel min-w-0 rounded-[1.5rem] p-4 sm:rounded-[2rem] sm:p-5">
            <div className="mb-4 flex min-w-0 items-center gap-3">
              <FileText className="h-5 w-5 text-amber" />
              <p className="break-words font-display text-xl font-semibold">Escopo da demo</p>
            </div>
            <p className="break-words text-sm leading-7 text-muted">
              A demo valida a experiencia principal sem custo de OCR/LLM: extrair campos estruturados de texto documental. PDFs
              escaneados como imagem exigiriam OCR real em uma versao de producao.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
