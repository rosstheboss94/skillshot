$node = Get-Command node -CommandType Application -ErrorAction Stop | Select-Object -First 1
& $node.Source (Join-Path $PSScriptRoot '../bin/skillshot.mjs') version @args
exit $LASTEXITCODE
