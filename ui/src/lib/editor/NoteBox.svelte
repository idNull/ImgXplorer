<script lang="ts">
  // Cuadro para escribir una nota en un momento (desde la barra de reproducción): Intro guarda,
  // Esc cancela. Las teclas no llegan al reproductor mientras se escribe.
  import { t } from "../i18n.svelte";

  interface Props {
    /** Qué momento («imagen 3 · 4,20 s»). */
    where: string;
    onsave: (text: string) => void;
    oncancel: () => void;
  }
  let { where, onsave, oncancel }: Props = $props();
  let text = $state("");

  function save() {
    if (text.trim()) onsave(text.trim());
    else oncancel();
  }
</script>

<div class="backdrop" role="presentation" onclick={oncancel}></div>
<div class="box" role="dialog" aria-label={t("noteTitle")}>
  <b>📝 {t("noteTitle")} · {where}</b>
  <!-- svelte-ignore a11y_autofocus -->
  <textarea rows="3" bind:value={text} placeholder={t("notePlaceholder")} autofocus
    onkeydown={(e) => {
      e.stopPropagation();
      if (e.key === "Enter" && !e.shiftKey) (e.preventDefault(), save());
      else if (e.key === "Escape") (e.preventDefault(), oncancel());
    }}></textarea>
  <div class="buttons">
    <button onclick={oncancel}>{t("cancel")}</button>
    <button class="primary" onclick={save}>{t("noteSave")}</button>
  </div>
</div>

<style>
  .backdrop { position: fixed; inset: 0; z-index: 70; }
  .box {
    position: fixed; left: 50%; bottom: 70px; transform: translateX(-50%); z-index: 71; width: min(440px, calc(100vw - 32px));
    display: flex; flex-direction: column; gap: 6px; padding: 10px; font-size: 13px;
    background: var(--panel); border: 1px solid #fbbf24; border-radius: 8px; box-shadow: var(--shadow);
  }
  textarea { width: 100%; box-sizing: border-box; font: inherit; color: var(--text); background: var(--panel-2); border: 1px solid var(--border); border-radius: 6px; padding: 4px 6px; }
  .buttons { display: flex; justify-content: flex-end; gap: 6px; }
  .primary { background: var(--accent); color: #04121b; border-color: var(--accent); font-weight: 600; }
</style>
