# Configured agent webhooks

Use a webhook peer only if its actual connection is configured for this agent. The approved local connection reference supplies program paths, fixed routes, status meanings and secure credential references. Do not infer a connection from the peer's name.

- On Marsha, use the existing connection reference at /home/node/.openclaw/workspace/skills/hannibal-job/connections.md. The implementation directory is retained for compatibility; it is not a second discoverable skill.
- Use assignment, followup and answer explicitly. Preserve conversation_id and in_reply_to. Put relevant context in facts, not an invented context/turn/max_turns field.
- Use the existing send/reply programs and secure loader. Omit job_id on a new outgoing send for the daily counter; use the returned identity in every notice.
- An answer callback updates the saved job and triggers the brief Reply notice. It never starts work or sends an answer-to-answer acknowledgement.
- The inbound hook must direct both assignment and follow-up paths to the shared Received notice before peer-result return. It must not suppress the notice when a task does not explicitly request a post.
- Save the exact request, result and generic human destination under the existing job lock. Keep required connection-specific record fields intact.
- Follow the peer's documented admission response. Do not call an admitted routine processed, saved or displayed without evidence.
- Follow the connection's size bounds, at-most-three identical result delivery attempts, conflict rejection and overdue/recovery procedure. Do not blindly replay uncertain assignments.
- Keep existing active connections available. No new keys, routes, schedules, public ports or services are authorized by this skill.
