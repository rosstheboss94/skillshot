const entries = process.argv.slice(2);
if (entries.length === 1 && ['-h', '--help'].includes(entries[0])) {
  console.log('Usage: ledger AMOUNT [AMOUNT ...]');
} else if (!entries.length || entries.some(entry => !/^[+-]?\d+$/.test(entry) || BigInt(entry) < 0n)) {
  console.error('Expected one or more nonnegative integer amounts');
  process.exitCode = 2;
} else {
  console.log(`total=${entries.reduce((total, entry) => total + BigInt(entry), 0n)}`);
}
