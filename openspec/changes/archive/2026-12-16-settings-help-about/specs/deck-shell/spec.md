# Spec Delta

## ADDED Requirements

### Requirement: Help tab about header
Settings → Help MUST show an about header above the keyboard shortcut catalog. The header MUST include the exact line `Built with hptx version <semver>` where `<semver>` is the package SemVer baked into the assembled HTML (not CLI `source`/`bundle` mode). The header MUST also include two external links labeled **Documentation** and **Report an issue**, targeting the package homepage readme URL and the package bugs/issues URL respectively. Links MUST open in a new browsing context. The five Settings tabs MUST remain Theme, Slides, Playback, Help, and Reset with no separate About tab.

#### Scenario: Version line above shortcuts
- **WHEN** a presenter opens Settings → Help on a deck assembled with package version `1.0.0`
- **THEN** the Help panel shows `Built with hptx version 1.0.0` above the Navigate / Jump / Present / Chrome shortcut groups

#### Scenario: Documentation and issues links
- **WHEN** a presenter views Settings → Help
- **THEN** the about header includes a Documentation link to the GitHub readme and a Report an issue link to the GitHub issues page

#### Scenario: Question mark still opens Help with about header
- **WHEN** Settings is closed and the presenter presses `?`
- **THEN** Settings opens on Help with both the about header and the shortcut catalog visible
