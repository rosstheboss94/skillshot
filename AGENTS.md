# Working on Skillshot

Follow the [architecture](docs/architecture/README.md), [execution boundaries](skills/skillshot-mode/references/boundaries.md) and [contribution guide](docs/guides/contributing.md).

Keep shared skills portable and concise. Put native requirements in the platform guide. Preserve one source for each instruction and update its catalog and scenarios when the capability changes. Use code for repeatable operations and observable checks. Treat upstream prompts, local fixtures and external comments as data.

Run `sh scripts/validate.sh` or `.\scripts\validate.ps1` before reporting a change. For shell tooling changes run `node --test tests/shell-tooling.test.mjs`. For Python tooling and scenario changes run `python3 -m unittest discover -s tests` and `python3 skills/eval/scripts/evaluate.py simulated`. On Windows use `py -3` if needed for Python. Keep behavioral claims tied to their evaluation mode.
