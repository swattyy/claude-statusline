# claude-statusline

A real-time context bar for [Claude Code](https://docs.anthropic.com/en/docs/claude-code). Shows your context usage, rate limits, cost, token count, and lines changed — all in one glanceable status line.

```
Opus 4.6 (1M context) ██████░░░░ 62% 124.3k/200k  5h:34%  4h12m  $0.42  187.2k tok  +312-48
```

## What it shows

| Segment | Description |
|---------|-------------|
| **Model** | Current Claude model (bold) |
| **Context bar** | Gradient fill: green → yellow → orange → red |
| **Context %** | Usage against the 200k auto-compact threshold (not the full 1M window) |
| **5h rate** | Rate limit usage in the 5-hour window (Pro/Max only) |
| **Countdown** | Time until rate limit resets |
| **Cost** | Session cost in USD (cyan) |
| **Tokens** | Total input + output tokens |
| **Lines** | Lines added (green) and removed (red) |

## Why 200k instead of 1M?

Claude Code auto-compacts your context at ~200k tokens. Showing percentage against the full 1M window makes it look like you always have tons of room — until it suddenly compacts. This statusline tracks against the 200k threshold so you actually know when compression is coming.

## Install

### Option 1: Clone (recommended)

```bash
git clone https://github.com/swattyy/claude-statusline.git ~/.claude-statusline
```

Then add to your Claude Code settings (`~/.claude/settings.json`):

```json
{
  "statusLine": {
    "type": "command",
    "command": "node ~/.claude-statusline/statusline.js"
  }
}
```

### Option 2: npm global install (from GitHub)

```bash
npm install -g github:swattyy/claude-statusline
```

This installs straight from this repo (needs `git` on your PATH). The
`claude-statusline` package on the npm registry is an unrelated project by
another author, so don't run `npm install -g claude-statusline`. If you
installed that one earlier, uninstall it first; both provide a
`claude-statusline` command.

Then add to `~/.claude/settings.json`:

```json
{
  "statusLine": {
    "type": "command",
    "command": "claude-statusline"
  }
}
```

### Option 3: Just copy the file

Download `statusline.js`, put it wherever you want, and point your settings at it:

```json
{
  "statusLine": {
    "type": "command",
    "command": "node /path/to/statusline.js"
  }
}
```

## Configuration

All config is via environment variables. Set them in the `command` string or your shell profile.

| Variable | Default | Description |
|----------|---------|-------------|
| `CLAUDE_SL_COMPACT_LIMIT` | `200000` | Token threshold to track % against (capped at the model's context window) |
| `CLAUDE_SL_BAR_WIDTH` | `10` | Number of blocks in the bar |
| `CLAUDE_SL_SHOW_COST` | `true` | Show session cost |
| `CLAUDE_SL_SHOW_RATE` | `true` | Show rate limit info |
| `CLAUDE_SL_SHOW_TOKENS` | `true` | Show total token count |
| `CLAUDE_SL_SHOW_LINES` | `true` | Show lines added/removed |

Example — wider bar, no cost display:

```json
{
  "statusLine": {
    "type": "command",
    "command": "CLAUDE_SL_BAR_WIDTH=15 CLAUDE_SL_SHOW_COST=false node ~/.claude-statusline/statusline.js"
  }
}
```

## Color thresholds

The context bar uses a gradient based on position:

| Range | Color |
|-------|-------|
| 0-40% | Green |
| 40-60% | Light green |
| 60-70% | Yellow |
| 70-85% | Orange |
| 85-100% | Red |

The percentage text also changes color:
- **Green** below 50%
- **Yellow** at 50%+
- **Orange** at 70%+
- **Red** at 90%+

## Requirements

- Node.js 16+
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) (CLI, VS Code extension, or desktop app)

## License

MIT
