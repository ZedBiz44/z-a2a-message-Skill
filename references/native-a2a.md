# Native OpenClaw A2A

Use the existing private VPS1 helper and its configured peer allowlist. Do not change credentials, gateways, models or network settings. Retain Codex primary and API backup.

```sh
node /home/node/.openclaw/workspace/skills/a2a-vps1/scripts/a2a.mjs list
node /home/node/.openclaw/workspace/skills/a2a-vps1/scripts/a2a.mjs send maggie --task 'Return three short headline ideas.' --wait 120
node /home/node/.openclaw/workspace/skills/a2a-vps1/scripts/a2a.mjs status <saved-job-number> --wait 120
```

- Omit --job for automatic daily pair/date allocation. Reuse an explicit saved --job only for that exact existing task; never choose a fresh ID to force uncertain work to resend.
- Retain job, taskID and contextId. Unrelated work gets a fresh context; an intended follow-up uses --context with the earlier contextId and a fresh job ID.
- The helper adds job/sender metadata and the no-redelegate/shared-notice boundary. The original task is saved unchanged for duplicate comparison.
- Native task polling is bounded by --wait (0 to 600 seconds, default 120), with four-second intervals. A zero wait makes one request. Pending is not failure or cancellation; check the same task later.
- completed uses the answer extracted from text artifacts. pending/uncertain preserve the job; failed/rejected/canceled/completed-empty need a brief failure report. input-required/auth-required need the missing input or approval.
- Return the full result through the original native task. Do not create a new A2A task to send an answer.
- Save a received native task's notice content/destination/receipt in your private ~/.openclaw/state/a2a-received/<job-number>.json, separately from outgoing helper jobs. Create the directory with mode 0700, files with 0600, and use a per-job exclusive lock plus atomic rename. Check an existing confirmed receipt before posting again. The native task retains the complete work result.
- The shared skill's default-DM/explicit-destination rules replace the older own-work-channel-only delivery restrictions. Verify native send receipts; do not silently substitute the caller's bot.
- The existing helper enforces private peer URLs, directed outbound credentials, response bounds, durable per-job state and duplicate/conflict checks. Keep these restrictions. Never print credentials or read a token into task text.
- A stale lock requires the technical owner to verify no process is active before removing it. Do not delete jobs or automatically break live locks.
