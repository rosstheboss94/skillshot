# Architectural decisions

## ADR 001 · Native skill folders with sibling references

Accepted. Considered a custom runtime, three parallel plugin trees and native folders. Native folders preserve ordinary explicit invocation, one source per skill and the least platform-dependent maintenance. Shared resources are bundled under their owning skill so installation preserves relative paths. Copy the connected library as a unit. Platform updates may require adapter changes without changes to the shared instructions.

## ADR 002 · Optional TOML role preferences

Accepted. YAML matches skill frontmatter and the proposal, but standalone YAML parsing would require a dependency. TOML uses Python's standard library and supports strict typed configuration. Internal routing consumes data only. Native model settings belong to the host, and the resolver treats runtime capability facts as separate inputs. No auto-generated global rules or model slugs.

## ADR 003 · Evidence checks without an agent runner

Accepted. Considered a hosted judge and an automatic multi-provider runner. Use local structure tests, auditable scenario traces and an optional observed-evidence importer. Keep provider execution native so test data, authentication, approvals and billing remain within the host. Simulated results establish evaluation mechanics and gate coverage. Live trials establish observed behavior.

## ADR 004 · Attribute upstream, defer outbound license

Accepted for local development. Retain both upstream MIT notices with the source and installed references. Maintainer approval is required to choose a license for original Skillshot work before public distribution. No new license grant is implied.
