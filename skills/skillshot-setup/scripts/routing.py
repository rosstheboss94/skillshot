"""Validate Skillshot preferences and resolve a route without invoking a model."""

import argparse
import json
import tomllib
from pathlib import Path

DEFAULTS = Path(__file__).resolve().parents[1] / "references/defaults.toml"
ROLES = ("orchestrator", "architect", "implementer", "reviewer", "verifier",
         "researcher", "utility")
EXECUTION = {"delegation", "parallel", "independent_review"}
ROLE_KEYS = {"provider", "model", "fallback", "effort", "complexity"}


def read_config(path):
    with path.open("rb") as config_file:
        data = tomllib.load(config_file)
    if data.keys() - {"schema", "execution", "roles"}:
        raise ValueError(f"{path.name}: unknown top-level field")
    schema = data.get("schema", 1)
    if type(schema) is not int or schema != 1:
        raise ValueError(f"{path.name}: expected schema 1")
    execution = data.get("execution", {})
    roles = data.get("roles", {})
    if not isinstance(execution, dict) or execution.keys() - EXECUTION:
        raise ValueError(f"{path.name}: invalid execution keys")
    if any(type(value) is not bool for value in execution.values()):
        raise ValueError(f"{path.name}: execution flags must be booleans")
    if not isinstance(roles, dict) or roles.keys() - set(ROLES):
        raise ValueError(f"{path.name}: invalid role")
    for name, role in roles.items():
        if not isinstance(role, dict) or role.keys() - ROLE_KEYS:
            raise ValueError(f"{path.name}: unknown field for role {name}")
        for value in role.values():
            if not isinstance(value, str) or not value.strip() or any(ord(c) < 32 for c in value):
                raise ValueError(f"{path.name}: role {name} requires nonempty strings")
        if role.get("complexity", "any") not in {"any", "routine", "complex"}:
            raise ValueError(f"{path.name}: invalid complexity for {name}")
    return execution, roles


def merge(user=None, project=None):
    result = {"schema": 1, "execution": {}, "roles": {role: {} for role in ROLES}}
    for path in (DEFAULTS, user, project):
        if path is None:
            continue
        execution, roles = read_config(Path(path))
        result["execution"].update(execution)
        for name, role in roles.items():
            if "provider" in role and role["provider"] != result["roles"][name].get("provider"):
                result["roles"][name].clear()
            if "model" in role and role["model"] != result["roles"][name].get("model"):
                for key in ("effort", "fallback"):
                    result["roles"][name].pop(key, None)
            result["roles"][name].update(role)
    flags = result["execution"]
    if flags["parallel"] and not flags["delegation"]:
        raise ValueError("parallel execution requires delegation in effective preferences")
    for name, role in result["roles"].items():
        if ("fallback" in role or "effort" in role or "provider" in role) and "model" not in role:
            raise ValueError(f"role {name} requires a model")
    return result


def resolve(config, role, complexity, capabilities):
    """Return a plan only. The host still owns authorization and execution."""
    flags = config["execution"]
    preference = config["roles"][role]
    delegated = (
        role != "orchestrator" and flags["delegation"]
        and capabilities.get("delegation") is True
        and (role != "reviewer" or not flags["independent_review"]
             or capabilities.get("isolated_review") is True)
    )
    result = {
        "role": role, "status": "preference",
        "strategy": "delegated" if delegated else "current-agent",
        "provider": None, "model": None, "effort": None, "parallel": False,
        "reason": "Host choice is inherited",
    }
    if not delegated:
        result["reason"] = "Current-agent execution applies"
        return result
    result["parallel"] = flags["parallel"] and capabilities.get("parallel") is True
    if preference.get("complexity", "any") not in {"any", complexity}:
        result["reason"] = "Work complexity does not match the model preference"
        return result
    provider = capabilities.get("provider")
    if preference.get("provider", provider) != provider:
        result["reason"] = "Configured provider is unavailable"
        return result

    models = capabilities.get("models", {})
    for model in (preference.get("model"), preference.get("fallback")):
        if model is not None and model in models:
            effort = preference.get("effort")
            result.update(provider=provider, model=model,
                          effort=effort if effort in models[model] else None,
                          reason="Model available in the supplied capability snapshot")
            return result
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--user", type=Path)
    parser.add_argument("--project", type=Path)
    parser.add_argument("--role", choices=ROLES)
    parser.add_argument("--complexity", choices=("routine", "complex"), default="routine")
    parser.add_argument("--capabilities", type=Path)
    args = parser.parse_args()
    try:
        config = merge(args.user, args.project)
        if args.role:
            caps = json.loads(args.capabilities.read_text(encoding="utf-8")) if args.capabilities else {}
            if not isinstance(caps, dict) or caps.keys() - {
                "delegation", "parallel", "isolated_review", "provider", "models"
            }:
                raise ValueError("invalid capability snapshot")
            models = caps.get("models", {})
            if ("provider" in caps and not isinstance(caps["provider"], str)) or any(
                type(caps.get(flag, False)) is not bool
                for flag in ("delegation", "parallel", "isolated_review")
            ) or not isinstance(models, dict) or any(
                not isinstance(efforts, list) or any(not isinstance(e, str) for e in efforts)
                for efforts in models.values()
            ):
                raise ValueError("invalid capability snapshot types")
            report = resolve(config, args.role, args.complexity, caps)
        else:
            report = {"status": "valid", "roles": list(config["roles"])}
    except (ValueError, OSError) as error:
        parser.exit(2, f"Configuration invalid: {error}\n")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
