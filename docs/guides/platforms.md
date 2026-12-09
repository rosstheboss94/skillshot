# Platform compatibility

Native skill metadata follows the [Agent Skills specification](https://agentskills.io/specification). The installer only copies folders. Model selection and delegation use observed host capabilities. All three package layouts are covered by filesystem tests.

| Capability | OpenAI Codex | Cursor | Claude Code |
|---|---|---|---|
| Local discovery | Native `.agents/skills`, in the project or user home | Adapter installs to `.cursor/skills`, in the project or user home | Native `.claude/skills`, in the project or user home |
| Invocation | `$skill-name` or selector | `/skill-name` in skill menu | `/skill-name` |
| Role preferences | Shared optional TOML, interpreted when assigned | Shared optional TOML, interpreted when assigned | Shared optional TOML, interpreted when assigned |
| Native models and effort | Start with native model settings. Use native custom agents in `.codex/agents/` or the user Codex agents directory where supported | Native session and subagent model preferences. Check allowed model and effort fields on the installed surface | Native custom agent model and effort settings. Check aliases, configured access and tool schema |
| Delegation and isolation | Native subagents where enabled. Use isolated review when available | Native subagents on documented editor and CLI surfaces, subject to policy | Native custom or built-in agents where available |
| Fallback | Current model, sequential passes | Current model, sequential passes | Current model, sequential passes |
| PR monitoring | Session-bound by default. Native ongoing execution only if explicitly available and authorized | Same. Any cloud or scheduled integration requires separate setup | Same. Any background execution requires separate capability confirmation |
| Verification status | Installed and tested in the local CLI. See [verification](../research/verification.md) | Filesystem packaging tested. Native invocation unverified | Filesystem packaging tested. Native invocation unverified |

Skillshot provides no model switch interface, background service, credential store or native PR client. Cloud/web agent availability, custom agents, subagent model overrides, and forge operations must be verified on the actual target. No vendor-specific model slugs are bundled.

Platform sources checked during implementation include [Codex skill discovery](https://learn.chatgpt.com/docs/build-skills), [Codex subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents), [Cursor 2.4 skill and subagent release notes](https://cursor.com/changelog/2-4), the [pinned Cursor harness path mapping](https://github.com/cursor/plugins/blob/848dd7c4ce57b59a2a505ff9e2a972218e5d4389/pstack/docs/harness/claude-code.md), [Claude Code skills](https://code.claude.com/docs/en/skills) and [Claude Code subagents](https://code.claude.com/docs/en/sub-agents). Cursor's legacy skills documentation URL redirected during research, so the packaging path is grounded in the pinned implementation and remains native-runtime unverified.
