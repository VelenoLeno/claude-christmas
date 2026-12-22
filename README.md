# Christmas for Claude Code

A mod that decorates Claude Code in the terminal:

- **String lights above the prompt**: one row of colored bulbs with five light shows that fade into each other: sparkle, parade, comet, two by two and waves.
- **A small welcome scene** in place of the logo: a fir with blinking ornaments, three presents and a little guy in a Santa hat who waves.
- **Soft snow** behind the conversation. It only shows in empty space, never over text.

This is an unofficial fan project, not made by Anthropic.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install christmas --marketplace VelenoLeno/claude-christmas
```

Answer `y` to add the marketplace, then press Enter to install it for all your sessions.

Or from a shell:

```
claude plugin install christmas --marketplace VelenoLeno/claude-christmas
```

In the desktop app, click + next to the prompt box, then Plugins, Add marketplace with `VelenoLeno/claude-christmas`, then Add plugin. The decorations themselves are drawn in the terminal.

## Good to know

- Click the lights to skip to the next light show.
- `ctrl+x ctrl+a`, or the `[-]`, hides and pauses the lights.
- The animations keep playing while the terminal is in the background. Reduce motion in `/config` stops all of them.
- The background snow and the moving welcome scene need the fullscreen layout.
- The animation uses some CPU: about 5% of one core on the Mac it was made on.

## Turn it off

```
claude plugin disable christmas@claude-christmas
```

## License

[MIT](LICENSE)
