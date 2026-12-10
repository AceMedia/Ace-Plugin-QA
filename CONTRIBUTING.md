# Contributing

Issues and pull requests are welcome, especially reports of a plugin the harness judged wrongly.

- Open an issue first for anything larger than a fix, so we can agree the approach.
- Keep the harness to the Python standard library, and keep it runnable without Docker.
- A new check must report SKIP when it cannot run, never PASS, and INFRA when the environment fails.
- Run `bin/ace-plugin-test --self-test` and the fixture plugin (`tests/fixture-plugin`) before opening a pull
  request; the Self-test workflow runs both.
- Never add real user data, credentials or site names to fixtures or examples.
- British English in documentation and messages.

By contributing you agree that your work is licensed under GPL-2.0-or-later, like the rest of the project.
