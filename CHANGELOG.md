# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-15

### Added

- First version of the Tanlib Niort integration: the public Tanlib (Niort) self-service bike feed, cloud only, France only.
- One device per bike station, with the available bikes and the free docks.
- Scene triggers `bikes_low` and `station_full`, scene action `get_station_availability`, dashboard widget `station_status`, and a "Test the Tanlib feed" button.
- Manifest texts and documentation in English, French, German and Spanish.

### Changed

- Updated the SDK `@gladysassistant/integration-sdk`: 0.16.1 is already the latest version.

### Removed

- The template's demo devices (weather station, plug, light, switch, motion sensor, camera), its Open-Meteo driver and its demo scene, action and widget.

[Unreleased]: https://github.com/gboulvin/gladys-tanlib-niort/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-tanlib-niort/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-tanlib-niort/releases/tag/v1.1.0
