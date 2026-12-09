"""Verify native Codex discovery in a disposable project using app-server."""

import json
import os
import queue
import subprocess
import tempfile
import threading
import time
from pathlib import Path

from install import SOURCE, install


def read_messages(stream, received):
    for line in stream:
        received.put(json.loads(line))
    received.put(None)


def wait_response(received, request_id):
    deadline = time.monotonic() + 20
    while time.monotonic() < deadline:
        message = received.get(timeout=max(0, deadline - time.monotonic()))
        if message is None:
            raise RuntimeError("Codex app-server closed before responding")
        if message.get("id") == request_id:
            if "error" in message:
                raise RuntimeError(message["error"])
            return message["result"]
    raise RuntimeError(f"Codex app-server timed out for request {request_id}")


def discover(root, config_home):
    # Keep discovery independent of personal plugins, skills and configuration.
    env = dict(os.environ, CODEX_HOME=str(config_home))
    received = queue.Queue()
    with subprocess.Popen(
        ["codex", "app-server", "--listen", "stdio://"],
        cwd=root, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL, text=True, encoding="utf-8",
    ) as server:
        reader = threading.Thread(target=read_messages, args=(server.stdout, received), daemon=True)
        reader.start()

        def send(method, params=None, request_id=None):
            payload = {"method": method}
            if request_id is not None:
                payload["id"] = request_id
            if params is not None:
                payload["params"] = params
            server.stdin.write(json.dumps(payload) + "\n")
            server.stdin.flush()

        try:
            send("initialize", {"clientInfo": {"name": "skillshot-check", "version": "1"}}, 1)
            wait_response(received, 1)
            send("initialized")
            send("skills/list", {"cwds": [str(root)], "forceReload": True}, 2)
            return wait_response(received, 2)["data"][0]
        finally:
            server.terminate()
            server.wait(timeout=10)
            reader.join(timeout=5)


def main():
    version = subprocess.check_output(["codex", "--version"], text=True).strip()
    with tempfile.TemporaryDirectory(prefix="skillshot-codex-") as tmp:
        root = Path(tmp) / "project"
        config_home = Path(tmp) / "codex-state"
        root.mkdir()
        config_home.mkdir()
        subprocess.run(["git", "init", "-q"], cwd=root, check=True)
        install("codex", root)
        expected = {path.parent.name for path in SOURCE.glob("*/SKILL.md")}
        result = discover(root, config_home)
        discovered = {}
        for row in result["skills"]:
            path = Path(row["path"])
            if path.is_relative_to(root / ".agents/skills"):
                discovered[row["name"]] = row["enabled"] and path.is_file()
        print(json.dumps({
            "mode": "native-discovery", "version": version,
            "discovered": sorted(discovered), "loader_errors": len(result["errors"]),
        }, indent=2))
        return int(set(discovered) != expected or not all(discovered.values()) or bool(result["errors"]))


if __name__ == "__main__":
    raise SystemExit(main())
