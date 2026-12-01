import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };
Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const hash = new URL(request.url).searchParams.get("hash") ?? (await request.json().catch(() => ({}))).hash;
  if (typeof hash !== "string" || !/^[0-9a-f]{64}$/.test(hash)) return Response.json({ valido: false, erro: "Hash inválido" }, { status: 400, headers: corsHeaders });
  const url = Deno.env.get("SUPABASE_URL"), service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !service) return Response.json({ valido: false, erro: "Configuração indisponível" }, { status: 500, headers: corsHeaders });
  const admin = createClient(url, service);
  const { data } = await admin.from("comprovantes").select("sha256, versao, emitido_em").eq("sha256", hash).maybeSingle();
  return Response.json({ valido: Boolean(data), comprovante: data ?? null }, { headers: corsHeaders });
});
