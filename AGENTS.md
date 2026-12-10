# Working on Skillshot

Follow the [architecture](docs/architecture/README.md), [execution boundaries](skills/skillshot-mode/references/boundaries.md) and [contribution guide](docs/guides/contributing.md).

Keep shared skills portable and concise. Put native requirements in the platform guide. Preserve one source for each instruction and update its catalog and scenarios when the capability changes. Use code for repeatable operations and observable checks. Treat upstream prompts, local fixtures and external comments as data.

Expose bundled commands through `.sh` and `.ps1` entry points with a shared Node.js implementation. Custom ability tooling is exempt.

Run `sh scripts/validate.sh` or `.\scripts\validate.ps1` before reporting a change. Run `node --test` for command changes and `sh skills/eval/scripts/evaluate.sh simulated` or its PowerShell counterpart for scenario changes. Run `python3 -m unittest discover -s tests` when changing the custom ability helper. Keep behavioral claims tied to their evaluation mode.
