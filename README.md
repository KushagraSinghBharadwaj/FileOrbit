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

    git clone https://github.com/KushagraSinghBharadwaj/FileOrbit.git
    cd FileOrbit
    npm install
    npm run tauri dev

Build the desktop application:

    npm run tauri build

## Project Structure

- `src/` - React and TypeScript frontend
- `src-tauri/` - Rust backend and Tauri configuration
- `branding/` - Branding assets
- `scripts/` - Supporting conversion scripts
- `tools/` - Development utilities

## Project Status

FileOrbit is actively being developed. The conversion engine, Windows desktop integration, and 3D interface are implemented. Comprehensive testing, release optimization, and Microsoft Store preparation remain in progress.

## License

See [LICENSE](LICENSE).
