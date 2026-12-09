$node = Get-Command node -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $node) {
    [Console]::Error.WriteLine('Skillshot shell tools require Node.js 22 or later.')
    exit 127
}

& $node.Source (Join-Path $PSScriptRoot 'lib/tooling.mjs') 'verify-codex' @args
exit $LASTEXITCODE
