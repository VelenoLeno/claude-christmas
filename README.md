# Christmas for Claude Code

A mod that decorates Claude Code in the terminal:

- **A little guy above the prompt** with 20 animated winter routines: he builds a snowman, goes ice fishing, toasts marshmallows, feeds a reindeer and more. A caption in the snow says what he is up to.
- **A cabin** with colored lights and a smoking chimney.
- **A night postcard** in place of the welcome logo.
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

- Click the scene to skip to the next routine.
- `ctrl+x ctrl+a`, or the `[-]`, hides and pauses the little guy.
- Reduce motion in `/config` stops all the movement.
- The background snow and the moving postcard need the fullscreen layout. Small windows get a single row of lights.
- While it is on screen the animation uses some CPU: about 8% of one core on the Mac it was made on.

## Turn it off

```
claude plugin disable christmas@claude-christmas
```

## License

[MIT](LICENSE)
