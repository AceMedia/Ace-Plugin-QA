# `.ace-plugin-qa.json`

Every key is optional. `{zip}`, `{slug}` and `{version}` are substituted in commands.

| Key | Meaning |
|---|---|
| `package_checks` | Commands run in the source checkout against the ZIP, e.g. `"python3 scripts/check-release.py --zip {zip}"`. Non-zero fails. |
| `php_lint` | PHP versions to lint. Default: every version from the header's `Requires PHP` to 8.5. |
| `source_tests.standalone_list` | A file listing test names, one per line (`#` comments). Share it with the plugin's own CI rather than duplicating the list. |
| `source_tests.standalone_cmd` | Template for each name, e.g. `"php tests/{name}-test.php"`. |
| `source_tests.commands` | Further commands, e.g. `"npm test"`, `"node tests/x.js"`. |
| `activation.options` | Options that must exist after activation. |
| `activation.cron` | Cron hooks that must be scheduled after activation. |
| `activation.rest` | REST namespaces that must answer, e.g. `"/myplugin/v1"`. |
| `activation.cli` | WP-CLI argument strings that must exit 0, e.g. `"help myplugin"`. |
| `deactivation.cron_cleared` | Cron hooks that must be gone after deactivation. |
| `frontend` | `[{ "path": "/x/", "status": 200, "contains": ["..."] }]` checked with the plugin active. `/` and `/wp-login.php` are always checked. Synthetic content: a post at `/qa-sample-post/` and a page at `/qa-sample-page/`. |
| `functional` | `{ "files": [...], "env": {...}, "setup": [...], "teardown": [...] }`: `wp eval-file` tests run against the installed ZIP; `setup`/`teardown` are WP-CLI argument strings. A file entry may be `{ "file": "...", "args": ["--skip-plugins"] }`. A non-zero exit or a word `FAIL` in the output fails. |
| `a11y` | Paths for the axe-core scan. Omit for plugins with no front end (reported as a skip). |
| `multisite` | `false` to skip with a reason, `"network"` to network-activate. Default: per-site activation on two sites, or network if the header says `Network: true`. |
| `upgrade_from` | Ordered sources (private GitHub releases use `GITHUB_TOKEN`, `GH_TOKEN` or `gh auth token`) for the previous version: `{ "github_release": "AceMedia/Repo" }`, `{ "wporg": "slug" }`, or `{ "path": "dist/*.zip" }`. Without one, upgrade is a skip. |
| `uninstall.options_removed` | Options that must be gone after `wp plugin uninstall`. |
| `uninstall.options_kept` | Options the plugin deliberately keeps on uninstall. |
| `uninstall.cron_cleared` | Cron hooks that must be gone after uninstall. |

Flat ZIPs (no top folder, the `wp-scripts plugin-zip` default) are supported: WordPress names the folder after
the ZIP file, so the slug is the file name without its version. The upgrade check fails if the previous release
installs into a different folder, because sites would then not upgrade in place.
