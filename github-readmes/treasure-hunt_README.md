<!--
  Suggested README for github.com/kenkaneki132/treasure-hunt
  Tip: you have two near-duplicate repos (treasure-hunt and kenkaneki132-Treasure-hunt).
  Consider archiving one so your profile looks tidier.
-->

# 🗺️ Treasure Hunt

An interactive browser game on a **48-cell board**: dig for hidden treasure using hot/cold proximity hints.

**▶ Play the rebuilt version:** PORTFOLIO_URL/projects/treasure-hunt/

## Background
Built during my front-end internship at **Pragmatic Play** (Jan–Jun 2023) with React, TypeScript, HTML5 and CSS3, using reusable UI components and real-time state management across a dynamic 48-cell game interface.

The portfolio version is a from-scratch rewrite in vanilla JavaScript that adds:
- 🔥 Hot/cold hints using Chebyshev distance to the nearest remaining treasure
- 🎚 Easy / Normal / Hard difficulty with traps
- ✖️ Combo multiplier for consecutive finds, and a one-time 📡 sonar scan
- ⌨️ Full keyboard play (`role="grid"` + roving tabindex) and best scores saved per difficulty

<!-- ![gameplay](docs/gameplay.gif) -->
