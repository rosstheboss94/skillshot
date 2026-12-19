$node = Get-Command node -CommandType Application -ErrorAction Stop | Select-Object -First 1
& $node.Source (Join-Path $PSScriptRoot 'resolve.mjs') @args
exit $LASTEXITCODE
