import { PDFDocument, StandardFonts, rgb } from "https://esm.sh/pdf-lib@1.17.1";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };
const encoder = new TextEncoder();

function hex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sha256(bytes: Uint8Array) {
  return hex(await crypto.subtle.digest("SHA-256", bytes));
}

async function createPdf(destinacao: Record<string, unknown>, versao: number) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const text = (value: string, x: number, y: number, size = 11, strong = false) => page.drawText(value, { x, y, size, font: strong ? bold : font, color: rgb(0.12, 0.16, 0.2) });
  text("Comprovante de Simulação e Registro de Destinação (DoaHub)", 48, 780, 16, true);
  text(`Versão ${versao} · Emitido em ${new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}`, 48, 752, 10);
  text(`Valor registrado: R$ ${Number(destinacao.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, 48, 705, 12, true);
  text(`Fundo informado: ${String(destinacao.fundo_governamental ?? "Não informado")}`, 48, 680);
  text(`Código DARF: ${String(destinacao.codigo_darf ?? "Não informado")}`, 48, 660);
  text("Este documento registra a simulação e a destinação cadastrada no DoaHub.", 48, 605, 10);
  text("O recibo oficial dedutível é emitido pelo Fundo Público ou Conselho de Direitos", 48, 585, 10);
  text("após a compensação bancária. Este comprovante não substitui o recibo oficial.", 48, 565, 10);
  return await pdf.save();
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return Response.json({ error: "Método não permitido" }, { status: 405, headers: corsHeaders });
  const url = Deno.env.get("SUPABASE_URL"), anon = Deno.env.get("SUPABASE_ANON_KEY"), service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return Response.json({ error: "Configuração indisponível" }, { status: 500, headers: corsHeaders });
  const authorization = request.headers.get("Authorization") ?? "";
  const userClient = createClient(url, anon, { global: { headers: { Authorization: authorization } } });
  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) return Response.json({ error: "Não autenticado" }, { status: 401, headers: corsHeaders });
  const body = await request.json().catch(() => null);
  if (typeof body?.destinacaoId !== "string") return Response.json({ error: "Destinação inválida" }, { status: 400, headers: corsHeaders });
  const admin = createClient(url, service);
  const { data: destinacao, error: destinacaoError } = await admin.from("destinacoes").select("id, usuario_id, valor, fundo_governamental, codigo_darf, atualizado_em").eq("id", body.destinacaoId).single();
  if (destinacaoError || !destinacao || destinacao.usuario_id !== user.id) return Response.json({ error: "Destinação não encontrada" }, { status: 404, headers: corsHeaders });
  const { data: latest } = await admin.from("comprovantes").select("*").eq("destinacao_id", destinacao.id).order("versao", { ascending: false }).limit(1).maybeSingle();
  if (latest && !body?.reemitir) return Response.json({ comprovante: latest, reutilizado: true }, { headers: corsHeaders });
  const versao = latest ? latest.versao + 1 : 1;
  let pdf = await createPdf(destinacao, versao);
  const provisionalHash = await sha256(pdf);
  const hashPage = await PDFDocument.load(pdf);
  const page = hashPage.getPages()[0];
  const font = await hashPage.embedFont(StandardFonts.Helvetica);
  page.drawText(`SHA-256 do arquivo-base: ${provisionalHash}`, { x: 48, y: 80, size: 8, font, color: rgb(0.12, 0.16, 0.2) });
  pdf = await hashPage.save();
  const finalHash = await sha256(pdf);
  const path = `${user.id}/${destinacao.id}-v${versao}.pdf`;
  const { error: uploadError } = await admin.storage.from("comprovantes").upload(path, pdf, { contentType: "application/pdf", upsert: false });
  if (uploadError) return Response.json({ error: "Não foi possível gravar o PDF" }, { status: 500, headers: corsHeaders });
  const { data: comprovante, error: insertError } = await admin.from("comprovantes").insert({ destinacao_id: destinacao.id, usuario_id: user.id, caminho_storage: path, sha256: finalHash, versao }).select().single();
  if (insertError) {
    await admin.storage.from("comprovantes").remove([path]);
    return Response.json({ error: "Não foi possível registrar o comprovante" }, { status: 500, headers: corsHeaders });
  }
  return Response.json({ comprovante, reutilizado: false }, { headers: corsHeaders });
});
