#!/usr/bin/env node

// claude-statusline — a context-aware status bar for Claude Code
// https://github.com/swattyy/claude-statusline

let data = '';
process.stdin.on('data', chunk => data += chunk);
process.stdin.on('end', () => {
  try {
    const j = JSON.parse(data);

    // --- Config (override via env vars) ---
    const COMPACT_LIMIT = parseInt(process.env.CLAUDE_SL_COMPACT_LIMIT || '200000', 10);
    const BAR_WIDTH = parseInt(process.env.CLAUDE_SL_BAR_WIDTH || '10', 10);
    const SHOW_COST = process.env.CLAUDE_SL_SHOW_COST !== 'false';
    const SHOW_RATE = process.env.CLAUDE_SL_SHOW_RATE !== 'false';
    const SHOW_TOKENS = process.env.CLAUDE_SL_SHOW_TOKENS !== 'false';
    const SHOW_LINES = process.env.CLAUDE_SL_SHOW_LINES !== 'false';

    // --- Model ---
    const model = j.model?.display_name || '?';

    // --- Context window ---
    // Track against auto-compact threshold (default 200k), not the full context window.
    // The threshold can't exceed the window, so % and label share one denominator.
    const ctxSize = j.context_window?.context_window_size || 200000;
    const limit = Math.min(COMPACT_LIMIT, ctxSize);
    const rawPct = j.context_window?.used_percentage || 0;
    const usedTokens = Math.round(rawPct / 100 * ctxSize);
    const ctxPct = ctxSize > limit
      ? Math.min(100, Math.floor(usedTokens / limit * 100))
      : Math.floor(rawPct);

    // --- Gradient bar ---
    const filled = Math.round(ctxPct * BAR_WIDTH / 100);
    const blockColor = (i) => {
      const pos = (i + 1) / BAR_WIDTH * 100;
      if (pos <= 40) return '\x1b[32m';       // green
      if (pos <= 60) return '\x1b[38;5;118m'; // light green
      if (pos <= 70) return '\x1b[33m';       // yellow
      if (pos <= 85) return '\x1b[38;5;208m'; // orange
      return '\x1b[31m';                      // red
    };
    let bar = '';
    for (let i = 0; i < BAR_WIDTH; i++) {
      bar += i < filled ? blockColor(i) + '\u2588' : '\x1b[90m\u2591';
    }
    bar += '\x1b[0m';

    const ctxColor = ctxPct >= 90 ? '\x1b[31m'
      : ctxPct >= 70 ? '\x1b[38;5;208m'
      : ctxPct >= 50 ? '\x1b[33m'
      : '\x1b[32m';
    const tokUsedK = (usedTokens / 1000).toFixed(1);
    const limitK = (limit / 1000).toFixed(0);
    const ctxLabel = `${ctxPct}% ${tokUsedK}k/${limitK}k`;

    // --- Rate limits (5h window) ---
    let rateStr = '';
    if (SHOW_RATE) {
      const fiveH = j.rate_limits?.five_hour;
      if (fiveH) {
        const rPct = Math.floor(fiveH.used_percentage || 0);
        const rColor = rPct >= 90 ? '\x1b[31m' : rPct >= 70 ? '\x1b[33m' : '\x1b[32m';
        rateStr = ` ${rColor}5h:${rPct}%\x1b[0m`;

        if (fiveH.resets_at) {
          const remain = Math.max(0, fiveH.resets_at - Math.floor(Date.now() / 1000));
          const h = Math.floor(remain / 3600);
          const m = Math.floor((remain % 3600) / 60);
          rateStr += ` \x1b[90m${h}h${String(m).padStart(2, '0')}m\x1b[0m`;
        }
      }
    }

    // --- Cost ---
    let costStr = '';
    if (SHOW_COST) {
      const cost = j.cost?.total_cost_usd;
      if (cost != null) costStr = ` \x1b[36m$${cost.toFixed(2)}\x1b[0m`;
    }

    // --- Total tokens ---
    let tokStr = '';
    if (SHOW_TOKENS) {
      const inTok = j.context_window?.total_input_tokens || 0;
      const outTok = j.context_window?.total_output_tokens || 0;
      const totalK = ((inTok + outTok) / 1000).toFixed(1);
      tokStr = ` \x1b[90m${totalK}k tok\x1b[0m`;
    }

    // --- Lines changed ---
    let linesStr = '';
    if (SHOW_LINES) {
      const added = j.cost?.total_lines_added;
      const removed = j.cost?.total_lines_removed;
      if (added || removed) {
        linesStr = ` \x1b[32m+${added || 0}\x1b[0m\x1b[31m-${removed || 0}\x1b[0m`;
      }
    }

    process.stdout.write(
      `\x1b[1m${model}\x1b[0m ${ctxColor}${bar} ${ctxLabel}\x1b[0m${rateStr}${costStr}${tokStr}${linesStr}`
    );
  } catch (e) {
    process.stdout.write('?');
  }
});
