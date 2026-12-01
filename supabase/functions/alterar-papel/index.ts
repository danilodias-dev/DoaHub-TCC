import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return Response.json({ error: "Método não permitido" }, { status: 405, headers: corsHeaders });

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceRoleKey) return Response.json({ error: "Configuração indisponível" }, { status: 500, headers: corsHeaders });

  const authorization = request.headers.get("Authorization") ?? "";
  const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user }, error: userError } = await userClient.auth.getUser();
  if (userError || !user) return Response.json({ error: "Não autenticado" }, { status: 401, headers: corsHeaders });

  const adminClient = createClient(url, serviceRoleKey);
  const { data: caller, error: callerError } = await adminClient
    .from("usuarios").select("id, tipo").eq("id", user.id).single();
  if (callerError || caller?.tipo !== "admin") return Response.json({ error: "Acesso negado" }, { status: 403, headers: corsHeaders });

  const body = await request.json().catch(() => null);
  const targetId = body?.usuarioId;
  const novoPapel = body?.novoPapel;
  if (typeof targetId !== "string" || !["doador", "ong", "admin"].includes(novoPapel)) {
    return Response.json({ error: "Dados inválidos" }, { status: 400, headers: corsHeaders });
  }
  if (targetId === user.id) return Response.json({ error: "Um administrador não pode alterar o próprio papel" }, { status: 400, headers: corsHeaders });

  const { data: alvo, error: alvoError } = await adminClient
    .from("usuarios").select("id, tipo").eq("id", targetId).single();
  if (alvoError || !alvo) return Response.json({ error: "Usuário alvo não encontrado" }, { status: 404, headers: corsHeaders });
  if (alvo.tipo === novoPapel) return Response.json({ ok: true, papel: novoPapel, alterado: false }, { headers: corsHeaders });

  const { error: updateError } = await adminClient.from("usuarios").update({ tipo: novoPapel }).eq("id", targetId);
  if (updateError) return Response.json({ error: "Não foi possível alterar o papel" }, { status: 500, headers: corsHeaders });
  const { error: auditError } = await adminClient.from("auditoria_papeis").insert({
    administrador_id: user.id, usuario_alvo_id: targetId, papel_anterior: alvo.tipo, papel_novo: novoPapel,
  });
  if (auditError) return Response.json({ error: "Papel alterado, mas auditoria falhou" }, { status: 500, headers: corsHeaders });
  return Response.json({ ok: true, papel: novoPapel, alterado: true }, { headers: corsHeaders });
});
