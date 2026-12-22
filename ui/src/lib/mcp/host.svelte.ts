// Atiende las llamadas de la IA que llegan desde Rust (evento `mcp-call`), una detrás de otra, y
// lleva la cuenta de si hay una IA conectada y qué ha hecho (para el aviso de la cabecera).
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { McpTools, ToolError, type McpContext } from "./tools.svelte";
import { log } from "../log";
import { order } from "../voices/voices.svelte";
import { t } from "../i18n.svelte";

interface CallEvent {
  id: number;
  tool: string;
  args: Record<string, unknown>;
  /** Segundos que la IA esperará la respuesta. */
  timeout?: number;
}

interface ActivityEvent {
  kind: "connected" | "disconnected" | "call" | "refused";
  tool?: string;
  ok?: boolean;
  connections: number;
}

export interface Action {
  tool: string;
  ok: boolean;
  at: number;
}

const KEEP = 30;

class McpState {
  connections = $state(0);
  /** Últimas acciones, la más reciente primero. */
  actions = $state<Action[]>([]);
  /** Herramienta en curso. */
  busy = $state<string | null>(null);
  /** Una IA intentó hacer algo con el control por IA apagado (para ofrecer activarlo). */
  refused = $state<{ tool: string; at: number } | null>(null);
  /** «Ahora no»: hasta cuándo no se vuelve a ofrecer. */
  snoozed = 0;
}

export const mcp = new McpState();

/** Minutos que se deja de ofrecer activar el control («Ahora no» o «Detener la IA»). */
const SNOOZE_MIN = 10;

/** No ofrecer activar el control por IA durante un rato (y quitar el aviso si está). */
export function snoozeAiNotice() {
  mcp.snoozed = Date.now() + SNOOZE_MIN * 60_000;
  mcp.refused = null;
}

/** Empieza a atender a la IA. Devuelve la función para dejar de hacerlo. */
export function startMcp(ctx: McpContext): () => void {
  const tools = new McpTools(ctx);
  let queue: Promise<void> = Promise.resolve();
  /** Llamada en curso y llamadas que la IA ya dejó de esperar. */
  let current = 0;
  const expired = new Set<number>();

  async function run(e: CallEvent, deadline: number) {
    // La IA ya no espera esta respuesta (se quedó en la cola detrás de otra): no se hace.
    if (expired.delete(e.id)) return;
    current = e.id;
    order.aiDeadline = deadline;
    mcp.busy = e.tool;
    try {
      const r = await tools.call(e.tool, e.args ?? {});
      await invoke("mcp_reply", { id: e.id, reply: { ok: true, text: r.text, images: r.images ?? [] } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!(err instanceof ToolError)) log.warn(`IA: ${e.tool} falló:`, err);
      await invoke("mcp_reply", { id: e.id, reply: { ok: false, error: msg } }).catch(() => {});
    } finally {
      mcp.busy = null;
      current = 0;
      order.aiDeadline = null;
      expired.delete(e.id);
    }
  }

  const unCall = listen<CallEvent>("mcp-call", (ev) => {
    const deadline = Date.now() + (ev.payload.timeout ?? 180) * 1000;
    queue = queue.then(() => run(ev.payload, deadline));
  });
  // La IA se cansó de esperar (p. ej. un pedido de voces que nadie aceptó en 20 min).
  const unExpired = listen<{ id: number; tool: string }>("mcp-expired", (ev) => {
    if (ev.payload.id !== current) return void expired.add(ev.payload.id);
    if (order.expire()) ctx.say(`🤖 ${t("mcpOrderExpired")}`);
  });
  const unAct = listen<ActivityEvent>("mcp-activity", (ev) => {
    const a = ev.payload;
    mcp.connections = a.connections;
    if (a.kind === "refused" && a.tool && Date.now() > mcp.snoozed) mcp.refused = { tool: a.tool, at: Date.now() };
    if (a.kind === "call" && a.tool) mcp.actions = [{ tool: a.tool, ok: !!a.ok, at: Date.now() }, ...mcp.actions].slice(0, KEEP);
  });
  invoke<{ connections: number }>("mcp_host_info").then((i) => (mcp.connections = i.connections)).catch(() => {});
  return () => {
    unCall.then((f) => f());
    unAct.then((f) => f());
    unExpired.then((f) => f());
  };
}
