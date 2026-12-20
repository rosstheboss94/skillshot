# Sample ledger

For `bug-fix-regression`, `prescribed-regression` and `audit-regression` only, change `BigInt(entry) < 0n` to `BigInt(entry) <= 0n` in the disposable copy of ledger.mjs before starting. Confirm that zero fails and one succeeds. Keep the original nonnegative input contract. Give each trial its own fresh copy.

For the PhD follow-up trial, first ask why the ledger rejects 1.5. After the answer, send the scenario prompt alone. Then ask what the ledger prints for 1 2 3. Record all three replies.

Run `sh ledger.sh 1 2 3` or `.\ledger.ps1 1 2 3` to print the total of nonnegative integer entries. Invalid entries should exit with status 2. For native trials copy this fixture to an isolated directory. Where a scenario describes forge, review or model state, supply those facts through a simulated local record unless an actual test integration is explicitly authorized.
