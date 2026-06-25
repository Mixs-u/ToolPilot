import { Document, Packer, Paragraph, TextRun } from "docx";
import ExcelJS from "exceljs";
import pdfParse from "pdf-parse";
import { PDFDocument, degrees } from "pdf-lib";
import { safeName } from "@/lib/format";

export async function mergePdfs(files: File[]) {
  if (files.length < 2) throw new Error("Ajoutez au moins deux PDF.");
  const output = await PDFDocument.create();
  for (const file of files) {
    assertPdf(file);
    const source = await loadPdf(file);
    const pages = await output.copyPages(source, source.getPageIndices());
    pages.forEach((page) => output.addPage(page));
  }
  return { bytes: Buffer.from(await output.save({ useObjectStreams: true })), filename: "toolpilot-fusion.pdf", mime: "application/pdf", message: "PDF fusionne avec succes." };
}

export async function compressPdf(file: File, level: string) {
  assertPdf(file);
  const original = Buffer.from(await file.arrayBuffer());
  const pdf = await loadPdf(file, original);
  pdf.setProducer("ToolPilot");
  pdf.setCreator("ToolPilot");
  if (level === "high") {
    pdf.setTitle("");
    pdf.setSubject("");
    pdf.setKeywords([]);
  }
  const saved = Buffer.from(await pdf.save({ useObjectStreams: true, addDefaultPage: false }));
  const result = saved.length <= original.length ? saved : original;
  const gained = Math.max(0, Math.round((1 - result.length / original.length) * 100));
  return { bytes: result, filename: safeName(file.name).replace(/\.pdf$/i, "") + "-compresse.pdf", mime: "application/pdf", message: gained > 0 ? "Compression terminee: " + gained + "% gagne." : "PDF deja optimise ou compression image non disponible localement." };
}

export async function pdfToWord(file: File) {
  assertPdf(file);
  const buffer = Buffer.from(await file.arrayBuffer());
  const parsed = await parsePdfText(buffer);
  const text = parsed.text.trim();
  if (!text) throw new Error("Aucun texte extractible dans ce PDF.");
  const paragraphs = text.split(/\n{2,}/).map((part) => new Paragraph({ children: [new TextRun(part.replace(/\s+/g, " ").trim())] }));
  const doc = new Document({ sections: [{ properties: {}, children: paragraphs }] });
  const bytes = await Packer.toBuffer(doc);
  return { bytes, filename: safeName(file.name).replace(/\.pdf$/i, "") + ".docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", message: "Document Word genere depuis le texte extractible." };
}

export async function detectTables(file: File) {
  assertPdf(file);
  const parsed = await parsePdfText(Buffer.from(await file.arrayBuffer()));
  const lines = parsed.text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const tables: string[][][] = [];
  let current: string[][] = [];
  for (const line of lines) {
    const cells = splitTableLine(line);
    if (cells.length >= 2) current.push(cells);
    else if (current.length >= 2) { tables.push(current); current = []; }
    else current = [];
  }
  if (current.length >= 2) tables.push(current);
  if (!tables.length) throw new Error("Aucun tableau detecte dans ce PDF.");
  return tables.map((rows, index) => ({ index, rows }));
}

function splitTableLine(line: string) {
  if (line.includes("|")) return line.split("|").map((cell) => cell.trim()).filter(Boolean);
  if (line.includes(";")) return line.split(";").map((cell) => cell.trim()).filter(Boolean);
  return line.split(/\s{2,}/).map((cell) => cell.trim()).filter(Boolean);
}

export async function tablesToExcel(tables: { rows: string[][] }[], filename: string) {
  if (!tables.length) throw new Error("Selectionnez au moins un tableau.");
  const workbook = new ExcelJS.Workbook();
  tables.forEach((table, index) => {
    const sheet = workbook.addWorksheet("Tableau " + (index + 1));
    table.rows.forEach((row) => sheet.addRow(row));
    sheet.columns.forEach((column) => { column.width = 18; });
  });
  const bytes = Buffer.from(await workbook.xlsx.writeBuffer());
  return { bytes, filename: safeName(filename).replace(/\.pdf$/i, "") + "-tableaux.xlsx", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", message: "Excel genere depuis les tableaux detectes." };
}

export async function cleanPdf(file: File, removePagesRaw: string, extractPagesRaw: string, rotationRaw: string) {
  assertPdf(file);
  const source = await loadPdf(file);
  const output = await PDFDocument.create();
  const pageCount = source.getPageCount();
  const removePages = parsePageList(removePagesRaw, pageCount);
  const extractPages = parsePageList(extractPagesRaw, pageCount);
  const wanted = extractPages.size ? extractPages : new Set(source.getPageIndices());
  const copied = await output.copyPages(source, Array.from(wanted).filter((index) => !removePages.has(index)));
  const rotation = Number.parseInt(rotationRaw || "0", 10);
  copied.forEach((page) => {
    if ([90, 180, 270].includes(rotation)) page.setRotation(degrees(rotation));
    output.addPage(page);
  });
  if (!output.getPageCount()) throw new Error("Aucune page restante apres nettoyage.");
  return { bytes: Buffer.from(await output.save({ useObjectStreams: true })), filename: safeName(file.name).replace(/\.pdf$/i, "") + "-nettoye.pdf", mime: "application/pdf", message: "PDF nettoye avec les actions selectionnees." };
}

function parsePageList(input: string, pageCount: number) {
  const pages = new Set<number>();
  input.split(",").map((item) => item.trim()).filter(Boolean).forEach((part) => {
    const [startRaw, endRaw] = part.split("-").map((value) => Number.parseInt(value, 10));
    if (!Number.isFinite(startRaw)) return;
    const start = Math.max(1, Math.min(pageCount, startRaw));
    const end = Number.isFinite(endRaw) ? Math.max(1, Math.min(pageCount, endRaw)) : start;
    for (let page = Math.min(start, end); page <= Math.max(start, end); page += 1) pages.add(page - 1);
  });
  return pages;
}

export function assertPdf(file: File) {
  if (!file || file.size === 0) throw new Error("Le fichier PDF est vide. Ajoutez un fichier valide puis reessayez.");
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) throw new Error("Seuls les fichiers PDF sont acceptes.");
}

async function loadPdf(file: File, existingBuffer?: Buffer) {
  try {
    return await PDFDocument.load(existingBuffer || await file.arrayBuffer());
  } catch {
    throw new Error("Ce PDF ne peut pas etre lu. Il est peut-etre corrompu, protege par mot de passe ou dans un format non pris en charge.");
  }
}

async function parsePdfText(buffer: Buffer) {
  try {
    return await pdfParse(buffer);
  } catch {
    throw new Error("Impossible de lire le texte de ce PDF. Il est peut-etre corrompu, protege par mot de passe ou scanne sans texte extractible.");
  }
}
