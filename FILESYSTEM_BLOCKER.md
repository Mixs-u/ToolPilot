# Workspace filesystem blocker

Codex could create root-level files in this workspace, but every attempt to create a subdirectory under `C:\Users\MOMO\Documents\ToolPilot` failed or hung:

- `New-Item -ItemType Directory`
- `.NET Directory.CreateDirectory`
- `cmd.exe /c mkdir`
- `git apply` with nested paths
- `node bootstrap-toolpilot.mjs`

Creating directories in `%TEMP%` works, so the issue is specific to this shared workspace path.

Retest after switching to unrestricted filesystem access on 2026-06-24: the original `ToolPilot` folder still refuses subdirectory creation, but a replica at `C:\Users\MOMO\Desktop\ToolPilot-replica` works normally.

The complete ToolPilot application files are embedded in `bootstrap-toolpilot.mjs`. Once directory creation works in this folder, run:

```bash
node bootstrap-toolpilot.mjs
pnpm install
pnpm dev
```

No fake data or mocked successful payment flow is included. Missing Supabase or Stripe configuration is surfaced explicitly in the generated app.
