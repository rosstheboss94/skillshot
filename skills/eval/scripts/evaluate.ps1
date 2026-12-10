$node = Get-Command node -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $node) {
    [Console]::Error.WriteLine('Skillshot commands require Node.js 22 or later.')
    exit 127
}

& $node.Source (Join-Path $PSScriptRoot 'evaluate.mjs') @args
exit $LASTEXITCODE
