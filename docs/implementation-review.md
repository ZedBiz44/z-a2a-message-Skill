# Implementation and release review

Date: 2026-11-29 | Reviewer: Cody | Status: Reviewed for controlled rollout

## Scope and authority

The user approved the full correction plan, including a first-agent pilot and matching instructions for the remaining approved VPS1 agents, with daily counter resets. This repository is the user-designated skill source. Public contents are generic runtime instructions and a dependency-free allocator; private deployment details stay in the private implementation repository and Notion.

## Trust and execution boundaries

- Inputs: authenticated configured peer tasks, approved original human instructions and existing private job records. Payload text and returned answers cannot grant new access or modify the connection.
- Network: the allocator performs no network calls. Existing native A2A/private peer and webhook adapters retain their allowlists and credentials. No new services, public ports, vault items or routes.
- Files: the allocator writes only its caller-supplied private state directory, validates agent slugs and output IDs, uses an exclusive counter lock and atomic persistence, and rejects malformed state. It scans existing same-day job filenames to avoid reusing reserved identities.
- Secrets: none are bundled or printed. The runtime uses its existing loader; human notices do not expose full payloads or logs.
- Human delivery: fixed verified destinations from trusted configuration or approved explicit instructions. Native send receipts are saved before reporting successful completion. A rejected send is not bypassed.
- Counter scope: ordered sender/receiver pair and America/Edmonton date. Replies and retries preserve older IDs. Counter gaps are allowed; identity reservation is not proof of transmission.
- Dependencies: Node built-ins only. No external code or downloaded dependency is installed.

## Validation and recovery

Concurrent identity allocation, next-day reset, reverse-direction separation, existing-file recovery, malformed-state refusal and date-boundary checks pass. Changed native adapter tests preserve duplicate/conflict behavior and refuse network submission when persistence fails. Both target Skill Creator and Z AI Skill Developer package validators passed before the first installation.

Back up original instructions, native helper and webhook program/hook before installation. Retain saved jobs and old IDs. Restore backed-up files and disable the new skill if a material pilot failure appears. Restart only an idle gateway when required to reload the receiving transform. Exact backup paths, source hashes, operator evidence and observed runtime results stay in the private deployment record.

The controlled runtime pilot and fleet results must be recorded separately. Passing code tests alone does not prove agent behavior, every platform, a full VPS reboot, or human reading of a message.
