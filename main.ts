import { Notice, Plugin, MarkdownView, Setting, PluginSettingTab, App } from 'obsidian';

// Extended types for Obsidian internals not exposed in the public API
interface WorkspaceLeafExt {
  containerEl?: HTMLElement;
  view?: {
    containerEl?: HTMLElement;
  };
}

interface WorkspaceExt {
  getMostRecentLeaf?: () => WorkspaceLeafExt | null;
  activeLeaf?: WorkspaceLeafExt | null;
}

interface MarkdownViewExt extends MarkdownView {
  leaf?: WorkspaceLeafExt;
}

export interface FocusSettings {
  /**
   * Overrides Obsidian's Readable Line Length while Focus mode is active.
   * true  → behave as if RLL is ON
   * false → behave as if RLL is OFF
   */
  overrideReadableLineLength: boolean;
  topPadding: number;  // padding in pixels
}

const DEFAULT_SETTINGS: FocusSettings = {
  overrideReadableLineLength: true,
  topPadding: 28,  // default 28px
};

export default class FocusPlugin extends Plugin {
  settings: FocusSettings;
  private rllPatched: Map<HTMLElement, boolean> = new Map();
  private rllObserver?: MutationObserver;

  async saveSettings() {
    await this.saveData(this.settings);
  }

  async onload() {
    // Load persisted settings
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());


    // Settings tab
    this.addSettingTab(new FocusSettingTab(this.app, this));

    // Extra hooks that can affect layout/width
    this.registerEvent(
      this.app.workspace.on('css-change', () => {
        if (this.isFocusModeEnabled()) this.reapplyRllSoon();
      })
    );
    this.registerDomEvent(window, 'resize', () => {
      if (this.isFocusModeEnabled()) this.reapplyRllSoon();
    });

    // Command Palette: Fokus-Modus umschalten
    this.addCommand({
      id: 'focus-toggle',
      name: 'Fokus‑Modus umschalten',
      callback: () => this.toggleFocusMode(),
      hotkeys: [{ modifiers: ['Mod', 'Shift'], key: 'f' }],
    });

    // Allow Escape key to exit focus mode
    this.registerDomEvent(document, 'keydown', (evt: KeyboardEvent) => {
      if (evt.key === 'Escape' && this.isFocusModeEnabled()) {
        this.disableFocusMode();
        evt.preventDefault();
      }
    });

    // Keep the focus host in sync when user changes active leaf
    this.registerEvent(
      this.app.workspace.on('active-leaf-change', () => {
        if (this.isFocusModeEnabled()) {
          this.updateFocusHostFromActiveLeaf();
          this.observeActiveContainer();
          this.reapplyRllSoon();
        }
      })
    );

    // Re-apply RLL override when files or layout change (e.g., reading/source toggle or pane updates)
    this.registerEvent(
      this.app.workspace.on('file-open', () => {
        if (this.isFocusModeEnabled()) {
          this.reapplyRllSoon();
        }
      })
    );
    this.registerEvent(
      this.app.workspace.on('layout-change', () => {
        if (this.isFocusModeEnabled()) {
          this.reapplyRllSoon();
        }
      })
    );

    // Ensure class removed on unload
    this.register(() => this.disableFocusMode());
  }

  async onunload() {
    // Fallback cleanup (register() above should handle it too)
    this.disableFocusMode();
  }

  isFocusModeEnabled(): boolean {
    return document.body.classList.contains('focus-mode');
  }

  private toggleFocusMode() {
    if (this.isFocusModeEnabled()) {
      this.disableFocusMode();
    } else {
      this.enableFocusMode();
    }
  }

  private enableFocusMode() {
    if (!this.isFocusModeEnabled()) {
      document.body.classList.add('focus-mode');
      document.body.style.setProperty('--fokus-top-padding', `${this.settings.topPadding}px`);
      this.updateFocusHostFromActiveLeaf();
      this.observeActiveContainer();
      this.reapplyRllSoon();
      new Notice('Fokus‑Modus aktiviert');
    }
  }

  private disableFocusMode() {
    if (this.isFocusModeEnabled()) {
      document.body.classList.remove('focus-mode');
      document.body.style.removeProperty('--fokus-top-padding');
      this.disconnectRllObserver();
      this.restoreRllForAllPatched();
      this.removeFocusHostClassFromAll();
      new Notice('Fokus‑Modus deaktiviert');
    }
  }

  private updateFocusHostFromActiveLeaf() {
    try {
      const leaf = this.getActiveLeafCompat();
      this.setFocusHostForLeaf(leaf);
    } catch (e) {
      console.debug('Fokus: Failed to update focus host', e);
    }
  }

  applyRllOverrideToActiveLeaf() {
    if (!this.isFocusModeEnabled()) return;

    const desiredOn = !!this.settings.overrideReadableLineLength;
    const currentTargets = this.getActiveRllTargets();

    // Clean up stale entries (elements no longer in DOM)
    for (const [el] of this.rllPatched) {
      if (!document.contains(el)) {
        this.rllPatched.delete(el);
      }
    }

    // Restore elements that are no longer targets
    for (const [el, originalHad] of this.rllPatched) {
      if (!currentTargets.includes(el)) {
        if (originalHad) el.classList.add('is-readable-line-width');
        else el.classList.remove('is-readable-line-width');
        this.rllPatched.delete(el);
      }
    }

    // Patch all current targets
    for (const el of currentTargets) {
      if (!this.rllPatched.has(el)) {
        this.rllPatched.set(el, el.classList.contains('is-readable-line-width'));
      }
      if (desiredOn) el.classList.add('is-readable-line-width');
      else el.classList.remove('is-readable-line-width');
    }
  }

  private restoreRllForAllPatched() {
    this.rllPatched.forEach((originalHadClass, el) => {
      if (originalHadClass) el.classList.add('is-readable-line-width');
      else el.classList.remove('is-readable-line-width');
    });
    this.rllPatched.clear();
  }

  private reapplyTimer: number | null = null;
  reapplyRllSoon() {
    if (!this.isFocusModeEnabled()) return;
    if (this.reapplyTimer != null) {
      window.clearTimeout(this.reapplyTimer);
      this.reapplyTimer = null;
    }
    this.reapplyTimer = window.setTimeout(() => {
      this.reapplyTimer = null;
      this.applyRllOverrideToActiveLeaf();
    }, 50);
  }

  private getActiveRllTargets(): HTMLElement[] {
    const leaf = this.getActiveLeafCompat();
    const container: HTMLElement | null = leaf?.view?.containerEl ?? leaf?.containerEl ?? null;
    if (!container) return [];

    const targets: HTMLElement[] = [];
    const reading = container.querySelector('.markdown-reading-view') as HTMLElement | null;
    const source = container.querySelector('.markdown-source-view') as HTMLElement | null;
    if (reading) targets.push(reading);
    if (source) targets.push(source);

    // Some themes apply width rules on view-content; include as fallback
    const viewContent = container.querySelector('.view-content') as HTMLElement | null;
    if (viewContent) targets.push(viewContent);

    // Also include the view container itself as last resort
    const viewContainer = leaf?.view?.containerEl;
    if (viewContainer) targets.push(viewContainer);

    // De-duplicate
    return Array.from(new Set(targets));
  }

  private observeActiveContainer() {
    this.disconnectRllObserver();
    const leaf = this.getActiveLeafCompat();
    const container: HTMLElement | null = leaf?.view?.containerEl ?? leaf?.containerEl ?? null;
    if (!container) return;

    // Only observe class attribute changes, not all DOM mutations
    this.rllObserver = new MutationObserver(() => this.reapplyRllSoon());
    this.rllObserver.observe(container, {
      attributes: true,
      attributeFilter: ['class'],
      subtree: true
    });
  }

  private disconnectRllObserver() {
    if (this.rllObserver) {
      this.rllObserver.disconnect();
      this.rllObserver = undefined;
    }
  }

  private setFocusHostForLeaf(leaf: WorkspaceLeafExt | null) {
    // Remove previous hosts
    this.removeFocusHostClassFromAll();
    if (!leaf) return;
    const container: HTMLElement | null = leaf.containerEl ?? leaf.view?.containerEl ?? null;
    const tabsEl = (container ? container.closest('.workspace-tabs') : null) as HTMLElement | null;
    if (tabsEl) tabsEl.classList.add('focus-host');
  }

  private removeFocusHostClassFromAll() {
    document.querySelectorAll<HTMLElement>('.workspace-tabs.focus-host').forEach((el) => {
      el.classList.remove('focus-host');
    });
  }

  // Compatibility helper to get the active leaf across Obsidian API versions
  // Prefers getMostRecentLeaf when available, then activeLeaf property, then active MarkdownView's leaf
  private getActiveLeafCompat(): WorkspaceLeafExt | null {
    const ws = this.app.workspace as unknown as WorkspaceExt;
    try {
      if (typeof ws.getMostRecentLeaf === 'function') {
        const leaf = ws.getMostRecentLeaf();
        if (leaf) return leaf;
      }
      if (ws.activeLeaf) return ws.activeLeaf;
      const mv = this.app.workspace.getActiveViewOfType(MarkdownView) as MarkdownViewExt | null;
      if (mv?.leaf) return mv.leaf;
    } catch (e) {
      console.debug('Fokus: Failed to get active leaf', e);
    }
    return null;
  }
}


class FocusSettingTab extends PluginSettingTab {
  plugin: FocusPlugin;

  constructor(app: App, plugin: FocusPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl('h2', { text: 'Fokus – Einstellungen' });

    new Setting(containerEl)
      .setName('Readable Line Length überschreiben')
      .setDesc(
        'Wenn aktiviert, verhält sich der Fokus‑Modus so, als wäre "Readable Line Length" eingeschaltet – unabhängig von den Obsidian‑Einstellungen. Wenn deaktiviert, wird es so behandelt, als wäre es ausgeschaltet.'
      )
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.overrideReadableLineLength)
          .onChange(async (value) => {
            this.plugin.settings.overrideReadableLineLength = value;
            await this.plugin.saveSettings();
            if (this.plugin.isFocusModeEnabled()) {
              this.plugin.reapplyRllSoon();
            }
          })
      );

    new Setting(containerEl)
      .setName('Oberer Abstand')
      .setDesc('Abstand vom oberen Bildschirmrand in Pixeln (Standard: 28)')
      .addText((text) =>
        text
          .setPlaceholder('28')
          .setValue(String(this.plugin.settings.topPadding))
          .onChange(async (value) => {
            const num = parseInt(value, 10);
            if (!isNaN(num) && num >= 0) {
              this.plugin.settings.topPadding = num;
              await this.plugin.saveSettings();
              if (this.plugin.isFocusModeEnabled()) {
                document.body.style.setProperty('--fokus-top-padding', `${num}px`);
              }
            }
          })
      );

    const note = containerEl.createEl('p');
    note.setText(
      'Hinweis: Sind sowohl das Obsidian‑Setting als auch diese Option aus, wird keine 80‑Zeichen‑Begrenzung erzwungen.'
    );
    note.style.opacity = '0.8';
    note.style.marginTop = '0.5rem';
  }
}
