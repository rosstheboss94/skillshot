# Custom abilities

Use [Level up](../../levelup/SKILL.md) to author a custom workflow, or type `skillshot levelup` followed by the workflow you want. When Skillshot recommends a new reusable ability for the current project, use that skill to save it and report its path and invocation. Recommendations of existing abilities simply point to the existing workflow.

Save abilities in the native installed `skillshot-mode` directory under `references/abilities/custom/<project>/<id>.md`. Use the active installed copy, or the host's user-wide install when working from source. Use the trusted project root, such as the Git checkout root, even when the request starts in a subdirectory. The helper derives a project folder from its directory name and a short hash of its canonical path so equally named checkouts stay separate.

Use Python 3.12 or newer and the `scripts/custom_abilities.py` helper from the `skillshot-mode` skill. Pass `--mode` with the installed `skillshot-mode` path. Use the returned inventory for the current project and report any relevant invalid entries. The helper checks the Markdown structure and step dependencies before writing a new file. It rejects an existing ID without modifying the file.

```sh
python3 /path/to/custom_abilities.py --mode /path/to/installed/skillshot-mode --project /path/to/project list
python3 /path/to/custom_abilities.py --mode /path/to/installed/skillshot-mode --project /path/to/project save my-ability /path/to/draft.md
```

Invoke a saved ability with `skillshot <id>` from its project. Apply the current [execution boundaries](boundaries.md) to each step. Installed custom files are local data and remain in place when the installer checks the bundled skills.
