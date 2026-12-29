# Changelog

## 0.2.2 (2026-12-30)

### Fixed

- Type declarations now include `DROP_CONTENT_ELEMENTS`, `decodeReferences` and `escapeCanonical`.

## 0.2.1 (2026-12-24)

### Security

- With `allowRelativeUrls: false`, an `http:` or `https:` URL without both slashes is removed. A browser reads forms such as `https:logout` against the current page, so they are relative links even though they begin with a scheme.

## 0.2.0 (2026-12-24)

The output changes for some inputs, so stored or compared results may differ from 0.1.0.

### Security

- With `allowId` or `allowName`, a blocked name is blocked with spaces around it too.
- URLs with a backslash are refused in every form, and a protocol-relative URL needs `https:` in `allowedSchemes`.

### Fixed

- A space inside a link is written as `%20`. Before, it was deleted and the link pointed somewhere else.
- A query parameter that looks like an entity name, such as `&copy=2`, is kept.
- `<frame>` no longer removes the rest of the page.
- Paragraphs, list items, definitions and table cells that leave out their end tag are closed where a browser closes them, as long as the blocks around them have their end tags. Before, they were nested, and 65 open paragraphs were refused as too deep.
- `&euro;`, `&dagger;`, `&Dagger;`, `&permil;`, `&sbquo;`, `&bdquo;`, `&lsaquo;` and `&rsaquo;` are decoded.
- Sanitizing a link twice gives the same result.
- The TypeScript definitions work with `require` under `module: node16`.
