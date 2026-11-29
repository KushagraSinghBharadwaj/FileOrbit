# FileOrbit

**Your files. One orbit. Endless possibilities.**

FileOrbit is a Windows desktop file-conversion and productivity application built with Tauri 2, Rust, React, and TypeScript.

It combines a futuristic 3D radial interface with Windows desktop integration for accessible file operations.

## Features

- Futuristic 3D radial interface with interactive hover effects.
- Windows Explorer integration.
- Native Rust-powered file conversion for supported formats.
- PDF and image compression.
- Compact, transparent, always-on-top desktop interface.
- Single-instance handling for supported files opened through Windows.

## Technology

- Tauri 2
- Rust
- React 19
- TypeScript
- Vite

## Development Requirements

- Windows 10 or Windows 11
- Node.js and npm
- Rust toolchain
- Microsoft C++ Build Tools
- WebView2 Runtime

## Getting Started

Clone the repository:

```bash
git clone https://github.com/KushagraSinghBharadwaj/FileOrbit.git
cd FileOrbit
npm install
npm run tauri dev
```

Build the desktop application:

```bash
npm run tauri build
```

## Project Structure

- `src/` - React and TypeScript frontend
- `src-tauri/` - Rust backend and Tauri configuration
- `branding/` - Branding assets
- `scripts/` - Supporting conversion scripts
- `tools/` - Development utilities

## Project Status

The core conversion engine, Windows desktop integration, and 3D interface have been implemented and tested. Release packaging has been built and validated against the project installer-size target. Microsoft Store submission preparation remains in progress.

## License

See [LICENSE](LICENSE).
