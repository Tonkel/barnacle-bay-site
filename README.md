# Barnacle Bay: download site

A one-page site where people can see the game and download it for Windows or Mac.
The game itself lives in a separate, private repository (`barnacle-bay`). Start with [HANDOFF.md](HANDOFF.md).

- `main` is what is live. `development` is the next version of the page. Work happens on a branch off `development`.
- **Put a version of the game online:** `tools/publish.sh v1.1.0`, from `main`. The same command with an older version undoes an update.
- **Rehearse it without going online:** `tools/publish.sh --dry v1.1.0`
