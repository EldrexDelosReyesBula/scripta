# Security Policy

## Supported versions

Scripta is a local-first web app distributed from the `main` branch. Security
fixes are made on `main` and deployed to the hosted site.

| Version | Supported |
| --- | --- |
| Latest `main` | Yes |
| Older commits or forks | Best effort only |

## Reporting a vulnerability

Please **do not** open a public issue for a security problem. Instead, report it
privately using one of these routes:

- Open a private report through
  [GitHub Security Advisories](https://github.com/EldrexDelosReyesBula/scripta/security/advisories/new).
- Email **eldrexdelosreyesbula@gmail.com** with a short description, steps to
  reproduce, and the affected browser or page.

You can expect an acknowledgement within a few days. Please give the project a
reasonable chance to fix the issue before public disclosure.

## What to include

- A clear description of the issue and its impact.
- Steps to reproduce or a small proof of concept.
- The affected route, file, or browser version if known.
- Any suggested fix, if you have one.

Do not include real manuscript text, credentials, or other private data in your
report.

## Scope

Scripta is designed to keep writing on the user's device. Relevant areas
include:

- Markdown preview sanitization and rendered HTML safety.
- Local storage boundaries and service worker caching.
- Exported HTML or Markdown files that could execute unexpected content.
- Client-side injection or cross-site scripting on any page.
- Dependency vulnerabilities that affect the built site.

Questions about how data is stored can usually be answered in
[the privacy page](https://escripta.vercel.app/privacy) or a normal issue.
