<script lang="ts">
  // Aviso cuando una IA intenta manejar la app con el control por IA apagado: lo dice y ofrece
  // activarlo con un clic (o abrir sus ajustes). «Ahora no» lo calla un rato.
  import { mcp, snoozeAiNotice } from "./host.svelte";
  import { prefs } from "../prefs.svelte";
  import { t } from "../i18n.svelte";

  interface Props {
    onsettings: () => void;
    onenabled: () => void;
  }
  let { onsettings, onenabled }: Props = $props();

  const shown = $derived(!!mcp.refused && !prefs.settings.aiControl);

  // Con el control encendido el aviso ya no sirve (y no debe volver a salir si luego se apaga), y
  // se acaba el «no avisar» de «Detener la IA» o «Ahora no»: si se vuelve a apagar, sí se avisa.
  $effect(() => {
    if (prefs.settings.aiControl) {
      mcp.refused = null;
      mcp.snoozed = 0;
    }
  });

  function enable() {
    prefs.settings.aiControl = true;
    prefs.saveSettings();
    mcp.refused = null;
    onenabled();
  }
  function later() {
    snoozeAiNotice();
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
