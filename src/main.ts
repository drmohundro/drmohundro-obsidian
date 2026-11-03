import { Plugin, PluginSettingTab, Setting } from 'obsidian';
import { features } from './features';

interface Settings {
  enabled: Record<string, boolean>;
}

export default class DrMohundroPlugin extends Plugin {
  settings: Settings = { enabled: {} };
  private active = new Set<string>();

  async onload() {
    await this.loadSettings();
    for (const feature of features) {
      if (this.isEnabled(feature.id)) this.setFeature(feature.id, true);
    }
    this.addSettingTab(new DrMohundroSettingTab(this));
  }

  onunload() {
    for (const id of [...this.active]) this.setFeature(id, false);
  }

  isEnabled(id: string): boolean {
    const feature = features.find((f) => f.id === id);
    return this.settings.enabled[id] ?? feature?.defaultEnabled ?? false;
  }

  setFeature(id: string, on: boolean) {
    const feature = features.find((f) => f.id === id);
    if (!feature || on === this.active.has(id)) return;
    if (on) {
      feature.enable(this);
      this.active.add(id);
    } else {
      feature.disable(this);
      this.active.delete(id);
    }
  }

  async loadSettings() {
    const data = (await this.loadData()) as Partial<Settings> | null;
    this.settings = { enabled: {}, ...data };
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}

class DrMohundroSettingTab extends PluginSettingTab {
  constructor(private plugin: DrMohundroPlugin) {
    super(plugin.app, plugin);
  }

  display() {
    this.containerEl.empty();
    for (const feature of features) {
      new Setting(this.containerEl)
        .setName(feature.name)
        .setDesc(feature.description)
        .addToggle((toggle) =>
          toggle
            .setValue(this.plugin.isEnabled(feature.id))
            .onChange(async (on) => {
              this.plugin.settings.enabled[feature.id] = on;
              this.plugin.setFeature(feature.id, on);
              await this.plugin.saveSettings();
            }),
        );
    }
  }
}
