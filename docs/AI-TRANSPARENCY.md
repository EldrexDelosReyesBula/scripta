# AI-Assisted Development Transparency

Scripta is developed with the help of AI coding assistants and agents alongside
human direction and review. This page explains what that means for the app,
the code, the documentation, and the people who use or contribute to Scripta.

## Short version

- **The product is not an AI app.** Scripta does not call an AI model, generate
  text for you, analyze your manuscript, or send your writing anywhere. It is a
  local-first Markdown editor.
- **AI is used during development.** Assistants help draft code, tests,
  documentation, templates, and review notes. A human maintainer decides what
  ships and is responsible for it.
- **AI output is reviewed and tested.** Every change is expected to pass the
  test suite and production build, follow the project's standards, and be
  checked for privacy, security, accessibility, and accuracy.
- **AI can make mistakes.** Documentation, code comments, and tests may contain
  errors. Please report anything that looks wrong or misleading using the
  project's issue tracker or discussions.

## How AI assistance is used

AI tools are used for tasks such as:

- Drafting or refactoring code in the editor, local storage, export, Markdown,
  and documentation features.
- Writing or expanding Node tests and checking edge cases.
- Drafting and editing guides, help answers, changelog entries, README
  content, and GitHub templates.
- Reviewing changes for consistency, accessibility, and missing documentation.

AI assistance does not replace:

- The maintainer's decision about product scope and local-first constraints.
- Human review of behavior, wording, security, and accessibility.
- Tests, builds, and manual checks of the running app.
- The contributor's responsibility for anything they submit.

The project keeps contributor and agent guidance in `AGENTS.md`. That file
reminds coding agents to check the installed Next.js 16 documentation before
writing framework-specific code, follow generated upgrade reminders, and respect
the local-first, documentation, testing, and privacy rules in
[STANDARDS.md](STANDARDS.md). `AGENTS.md` is development guidance, not an
end-user feature, and it does not change the privacy of the app. The changelog
in [CHANGELOG.md](../CHANGELOG.md) records shipped changes, including
documentation updates.

## What is not sent to AI tools

Scripta does not include an AI chat, writing agent, MCP connection, analytics,
or telemetry. If a maintainer or contributor uses an AI tool while working on
the project, only repository context, public documentation, or synthetic test
data should be shared. Private manuscript text, credentials, personal data,
and security reports should never be pasted into an AI tool or a public issue.

## Contributions and disclosure

Contributors may use AI tools, but they remain responsible for the change.
When AI assistance is substantial, mention it briefly in the pull request
description and explain what was checked by hand. Small autocomplete or grammar
suggestions do not need a separate note. Regardless of how a change was
written, it must follow [STANDARDS.md](STANDARDS.md), pass `npm test` and
`npm run build`, and avoid private data.

Do not add comments that credit an AI tool inside source files. Attribution
belongs in the pull request and commit history. Artificial, inaccurate, or
unreviewed documentation is treated as a bug.

## Limits and corrections

AI-assisted work is still work in progress. If you find a guide that does not
match the app, a code comment that is stale, or a behavior that contradicts the
documentation, open a documentation or bug report with the page and browser
where you saw it. The maintainer will review and correct it.

## Related pages

- [Using Scripta](guide/getting-started.md)
- [Engineering standards](STANDARDS.md)
- [Contributing](../CONTRIBUTING.md)
- [Development](DEVELOPMENT.md)
- [Testing](TESTING.md)
- [Changelog](../CHANGELOG.md)
- [Privacy policy](https://escripta.vercel.app/privacy)

## Support

Scripta is free and open source. If it helps your writing, optional support is
available through [PayPal](https://www.paypal.com/paypalme/eldrexbula).
Support does not affect data handling or unlock features.
