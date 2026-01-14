# Fokus - Distraction-Free Writing for Obsidian

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-support-yellow?style=flat&logo=buy-me-a-coffee)](https://buymeacoffee.com/twissmueller)
[![Obsidian Downloads](https://img.shields.io/badge/dynamic/json?logo=obsidian&color=%23483699&label=downloads&query=%24%5B%22focus%22%5D.downloads&url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json)](https://obsidian.md/plugins?id=focus)

**Fokus** is an Obsidian plugin that enables a clean, immersive focus mode for distraction-free writing. With a single command, hide all UI elements and concentrate solely on your current note.

## Features

- **Full-Screen Focus Mode** - Hides all UI chrome (sidebars, ribbons, status bar, tabs) to show only your active note
- **Keyboard Shortcuts** - Toggle with `Cmd/Ctrl+Shift+F` or exit with `Escape`
- **Readable Line Width Control** - Override Obsidian's line width setting independently in focus mode
- **Configurable Top Padding** - Adjust the top margin to work with your system's titlebar
- **Cross-Platform** - Works on desktop (Windows, macOS, Linux) and mobile
- **Theme Compatible** - Designed to work with Obsidian themes

## Screenshots

| Normal View | Focus Mode |
|-------------|------------|
| ![Normal](screenshots/normal.png) | ![Focus](screenshots/focus.png) |

*Add your own screenshots to a `screenshots` folder*

## Installation

### From Obsidian Community Plugins

1. Open Obsidian Settings
2. Go to **Community Plugins** and disable **Safe Mode**
3. Click **Browse** and search for "Fokus"
4. Click **Install**, then **Enable**

### Manual Installation

1. Download `main.js`, `styles.css`, and `manifest.json` from the [latest release](https://github.com/twissmueller/obsidian-plugin-fokus/releases)
2. Create a folder named `fokus` in your vault's `.obsidian/plugins/` directory
3. Copy the downloaded files into the `fokus` folder
4. Reload Obsidian and enable the plugin in Settings > Community Plugins

## Usage

### Toggle Focus Mode

- **Command Palette**: Open command palette (`Cmd/Ctrl+P`) and search for "Fokus-Modus umschalten"
- **Keyboard Shortcut**: Press `Cmd/Ctrl+Shift+F` (default)
- **Exit**: Press `Escape` to exit focus mode

### What Gets Hidden

When focus mode is active, the following UI elements are hidden:

- Left and right sidebars
- Ribbon (icon toolbar)
- Status bar
- Tab headers
- View headers
- All non-active tabs/panes

## Settings

Access settings via **Settings > Fokus**

| Setting | Description | Default |
|---------|-------------|---------|
| **Readable Line Length Override** | When enabled, forces readable line width behavior in focus mode regardless of Obsidian's global setting | Enabled |
| **Top Padding** | Distance from the top of the screen in pixels. Adjust if content overlaps with your system's titlebar | 28px |

### Custom CSS Customization

You can override the top padding via CSS snippets:

```css
body {
  --fokus-top-padding: 40px;
}
```

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Toggle Focus Mode | `Cmd/Ctrl+Shift+F` |
| Exit Focus Mode | `Escape` |

## Compatibility

- **Obsidian Version**: 0.15.0 or higher
- **Platforms**: Desktop (Windows, macOS, Linux) and Mobile (iOS, Android)

## Development

```bash
# Clone the repository
git clone https://github.com/twissmueller/obsidian-plugin-fokus.git

# Install dependencies
npm install

# Build for development (watch mode)
npm run dev

# Build for production
npm run build
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Support

If you find this plugin useful and want to support its development:

<a href="https://buymeacoffee.com/twissmueller" target="_blank">
  <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60">
</a>

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with the [Obsidian Plugin API](https://github.com/obsidianmd/obsidian-api)
- Inspired by distraction-free writing tools

---

Made with focus by [Tobias Wissmueller](https://buymeacoffee.com/twissmueller)
