# English and Greek UI catalogs

`en.json` and `el.json` map the original UI strings to translations. The original source remains readable against the pinned Chinese snapshot. This fork provides 2,477 extracted source-message translations plus setup-message additions; this is a catalog count, not a claim that arbitrary backend or model output is translated.

`npm run build:static` parses TypeScript/TSX, translates literal UI strings into generated `.localized/en` and `.localized/el` copies, and builds both exports into `out/en` and `out/el`. It fails on missing Chinese source messages or invalid template parameters. No external translation service is used at build time or runtime. Preserve `{0}`, `{1}` and other interpolation markers exactly. API paths, English protocol enums and identifiers stay unchanged; translated strings must never be used as new backend protocol values.

The Go server chooses HTML/RSC exports using the `artex_locale` preference cookie. Assets have explicit locale prefixes. The language selector reloads the same route/query, retaining authentication and task state. Direct static hosting requires equivalent routing; serving `web/out` with an ordinary file server alone is insufficient.

For development, use `ARTEX_UI_LOCALE=en npm run dev -- --hostname 127.0.0.1` or `ARTEX_UI_LOCALE=el ...`. A development process builds one locale; the selector is intended for the dual-language Go-hosted build. Restart the dev process to change locale.

Run `npm run test:i18n` to verify interpolation, JSX escaping and stable API identifiers. Database strings, source code comments, internal prompts, tool output, mock-fixture data and historical logs are not automatically translated. Please report mistranslations with the original catalog key and the intended wording.
