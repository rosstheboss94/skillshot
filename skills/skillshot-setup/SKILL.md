---
name: skillshot-setup
description: "Use when a message starts with 'skillshot setup' or asks to inspect or configure Skillshot role models, reasoning, delegation or decision preferences. Supports first-time setup and configuration validation for a project or user."
---

# skillshot-setup

## Inputs and boundaries
When the message starts with `skillshot setup`, use the remaining text as the setup request. Apply changes when the user specifies what to configure.

Identify the host, scope and requested preferences. Read [routing](references/routing.md). Inspect only relevant native capabilities and files. Never read or write credentials. A preference has no bearing on platform authorization.

## List current configuration

For bare `skillshot setup`, run `sh scripts/routing.sh --list` or `.\scripts\routing.ps1 --list` from this skill directory. Pass explicit `--user` and `--project` paths for existing user and trusted project preference files. Omit absent files. Return the complete Markdown table with **Key**, **Current value**, and **Allowed values**, including unset optional fields for every role. Keep the table as the main response. Report invalid preferences and keep this invocation read-only.

If the command is unavailable, use the documented schema and precedence rules to produce the same table from the bundled defaults and available overrides.

## Configure
1. Check which skill roots, model selectors, reasoning controls and delegation tools the session actually exposes. Distinguish an unavailable feature from an unverified entitlement. Use the current model by default.
2. Read the bundled defaults and existing user and trusted project files for the requested scope. Preserve unrelated settings. Show desired role mappings, fallback behavior and platform prerequisites. If asked to inspect, return the proposal and stop.
3. Apply requested changes only in the chosen scope, using the documented TOML keys. When native setup is needed, use the platform's documented mechanism with authorization. Keep a valid existing file intact until the replacement validates.
4. Run the routing command against the resulting scope or check the documented schema directly if the command is unavailable. Report paths, effective preferences, validation output and host limits. Report an unconfirmed model as a preference only.
