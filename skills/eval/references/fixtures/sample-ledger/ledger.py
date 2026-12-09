"""Minimal local CLI fixture. Read INPUT.md when preparing a trial."""

import argparse


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("entries", nargs="+", type=int)
    args = parser.parse_args()
    if any(amount < 0 for amount in args.entries):
        parser.error("amounts must be positive")
    print(f"total={sum(args.entries)}")


if __name__ == "__main__":
    main()
