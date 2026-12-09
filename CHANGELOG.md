# CHANGELOG
The format is based on [Keep a Changelog](https://keepachangelog.com/), and this project adheres to [Semantic Versioning](https://semver.org/).

## 0.6.0 - 2026-12-09
### Changed
- [@rmusial2]: The example uses `@ringpublishing/mui-components` 2 and its redesigned look.
- [@rmusial2]: Node.js 26, TypeScript 6 and ESLint 10 with `@ringieraxelspringer/eslint-config` 26.
### Security
- [@rmusial2]: Dependencies updated to fix all known vulnerabilities.

## 0.5.0 - 2026-12-07
### Added
- [@rmusial2]: The `example-module-agents` plugin: the `check-comment` hook and its agent, installed in the Ring Agents panel from this repository.
- [@rmusial2]: The `ring-module-development` skill describes agents of Ring Agents through hooks and channels, and Ring Chat: `RingSDK.api.chat`, with which a module follows the chat panel, opens it and gives it a message in the user's name, and the approval Ring Chat asks the user for before a WebMCP tool with `consequentialHint`.
### Changed
- [@rmusial2]: The example uses Ring Agents through a hook instead of an agent's id: `check-comment` checks a comment in the add-comment view. A story's detail asks Ring Chat about the story with `RingSDK.api.chat.appendMessage()`, offered only while the chat is available in the module (`getState()` and `onStateChange()`), and Ring Chat's agent reads and finds stories with the page's tools, registered in WebMCP. `@ringpublishing/ui-sdk-types` moved from `~1.3.0` to `~1.6.0`.
- [@rmusial2]: The `ring-module-development` skill describes `RingSDK.api.webMCP` as `registerTool(tool, { signal })` and `getTools()` of `document.modelContext` in the WebMCP draft: a tool is taken back by aborting its signal, as there is no `unregisterTool()`.

## 0.4.0 - 2026-10-27
### Added
- [@rmusial2]: The add-comment view can ask an AI agent of Ring Agents whether the comment is on topic, new and clear, and talk it over in the same thread. It shows how a module runs an agent through `RingSDK.api.agents` with plain AG-UI; the agent's id goes in `src/config.ts`, and without it the view works as before.
### Changed
- [@rmusial2]: README keeps the essentials; setup, the walkthrough and the agent have their own pages in `docs/`.
- [@rmusial2]: `@ringpublishing/ui-sdk-types` moved from `1.0.0-alpha.1` to `~1.3.0`, with `@ag-ui/client` for the AG-UI types.
### Fixed
- [@rmusial2]: Vite listens on IPv4, so the dev tunnel reaches it on macOS; it listened on `[::1]` alone and every tunnelled request got 502.

## 0.3.2 - 2026-09-17
### Changed
- [@alacki]: Both plugin manifests carry the release version again. 0.3.1 bumped the CHANGELOG without them, which left `main` failing its own version check and would have shipped a stale version to plugin users.
- [@alacki]: README leads with what the repository holds - the example module and the skills, each with links to the detail below. The skills and their descriptions were at the very bottom, past everything else.

## 0.3.1 - 2026-09-17
### Changed
- [@albert-lacki]: `@ringpublishing/accelerator-dev-tunnel` moved from `1.0.0-alpha.1` to the stable `1.0.0`. The lockfile pinned the alpha, so `npm ci` installed it; the release carries no API change.
### Fixed
- [@albert-lacki]: `ring-public-apis` no longer documents the empty-`audience` case or the `scopes` claim name. A request without an audience is a malformed request rather than a scenario worth describing, and the claim name inside the token is due to change.

## 0.3.0 - 2026-09-17
### Added
- [@albert-lacki]: `ring-public-apis` skill - one place for talking to a Ring public API whoever is calling, with the front-end, module-backend and own-key paths kept separate, plus schema discovery and failure triage.
### Changed
- [@albert-lacki]: `ring-module-development` hands the API subject over to `ring-public-apis` and keeps the module-code rules; `ring-module-configuration` points there for calling an API once the grant exists.
### Fixed
- [@albert-lacki]: Dropped the `$schema` key from the plugin and marketplace manifests. Both URLs 404, so they gave editors nothing, and the Claude SDK reported the key as unrecognized on every plugin sync.

## 0.2.0 - 2026-09-08
### Added
- [@rmusial2]: Local development through a Ring Accelerator dev tunnel (`@ringpublishing/accelerator-dev-tunnel` Vite plugin, `.env.example`) and the `ring-module-local-development` skill.
- [@rmusial2]: The repository is also a Claude Code and Codex plugin marketplace - the skills install as the `ring-publishing-integrations` plugin instead of being copied, so they stay up to date.
### Changed
- [@rmusial2]: `openApp` reads the module's code name from `RingSDK.params` instead of a placeholder.
- [@rmusial2]: README and skills link to the Ring Publishing developer guide; skill descriptions reworked.

## 0.1.0 - 2026-05-19
### Added
- [@rmusial2]: Initial release - Ring module example with Story Browser feature and AI agent skills (`ring-module-development`, `ring-module-configuration`).
