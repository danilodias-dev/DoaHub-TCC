import { normalizarCNPJ, validarCNPJ } from "../_shared/cnpj.js";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };
Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const body = await request.json().catch(() => ({}));
  const cnpj = normalizarCNPJ(body?.cnpj);
  if (!validarCNPJ(cnpj)) return Response.json({ status: "pendente", motivo: "CNPJ matematicamente inválido", cnpj }, { status: 400, headers: corsHeaders });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`, { signal: controller.signal });
    if (!response.ok) return Response.json({ status: "pendente", motivo: "Consulta cadastral indisponível", cnpj }, { headers: corsHeaders });
    const data = await response.json();
    const situacao = String(data?.descricao_situacao_cadastral ?? '').trim().toUpperCase();
    if (situacao === 'ATIVA') return Response.json({ status: "ativo", motivo: null, cnpj }, { headers: corsHeaders });
    return Response.json({ status: "pendente", motivo: "Situação cadastral irregular ou ambígua", cnpj }, { headers: corsHeaders });
  } catch {
    return Response.json({ status: "pendente", motivo: "Não foi possível consultar a situação cadastral", cnpj }, { headers: corsHeaders });
  } finally {
    clearTimeout(timeout);
  }
});
