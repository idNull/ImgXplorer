<script lang="ts">
  // Aviso cuando una IA intenta manejar la app con el control por IA apagado: lo dice y ofrece
  // activarlo con un clic (o abrir sus ajustes). «Ahora no» lo calla un rato.
  import { mcp } from "./host.svelte";
  import { prefs } from "../prefs.svelte";
  import { t } from "../i18n.svelte";

  interface Props {
    onsettings: () => void;
    onenabled: () => void;
  }
  let { onsettings, onenabled }: Props = $props();

  /** Minutos que «Ahora no» deja de avisar. */
  const SNOOZE_MIN = 10;

  const shown = $derived(!!mcp.refused && !prefs.settings.aiControl);

  // Con el control encendido el aviso ya no sirve; si el usuario lo apaga él (o pulsa «Detener la
  // IA»), no se le vuelve a ofrecer enseguida aunque la IA siga llamando.
  let wasOn = false;
  $effect(() => {
    const on = prefs.settings.aiControl;
    if (on) mcp.refused = null;
    else if (wasOn) {
      mcp.snoozed = Date.now() + SNOOZE_MIN * 60_000;
      mcp.refused = null;
    }
    wasOn = on;
  });

  function enable() {
    prefs.settings.aiControl = true;
    prefs.saveSettings();
    mcp.refused = null;
    onenabled();
  }
  function later() {
    mcp.snoozed = Date.now() + SNOOZE_MIN * 60_000;
    mcp.refused = null;
  }
</script>

{#if shown}
  <div class="ai-off" role="alert">
    <span>🤖 {t("aiOffNotice")}</span>
    <button class="primary" onclick={enable}>{t("aiOffEnable")}</button>
    <button onclick={() => (later(), onsettings())}>{t("aiOffSettings")}</button>
    <button onclick={later}>{t("aiOffLater")}</button>
  </div>
{/if}

<style>
  .ai-off {
    display: flex; align-items: center; gap: 10px; padding: 8px 12px;
    background: #2e1065; border-bottom: 1px solid #a78bfa; color: #ddd6fe; font-size: 13px;
  }
  .ai-off span { flex: 1; }
  .primary { background: #a78bfa; border-color: #a78bfa; color: #1e1036; font-weight: 600; }
</style>
