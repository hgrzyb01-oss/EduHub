# Deployment gate — NaukaPRO 1.2.2

Do not deploy automatically. This PR must not be merged or deployed until reviewed.

## Isolated verification
- Actions runs the Firestore security workflow on pull requests to main. It uses no production secrets, uses read-only repository permissions and runs the emulator for project `demo-naukapro`.
- From the repository root, run `npm ci` and `npm run test:security` (Node 22 and a compatible JDK; CI uses Temurin 25).
- The rules suite refuses a non-local Firestore endpoint and uses only simulated users and synthetic data.
- Tests verify owner/admin/guest boundaries, protected role/plan/aiQuota, license versioning, public catalog, audit logs, server-time activity slots, multiple clients and slot rotation.
- Unit tests verify UTC rollover, 90-day reporting window and invalid historical data.
- The production Hosting workflow remains unchanged and is not triggered by this test workflow.

## Limitations and production checklist
- Activity writes are separate from progress saves; an invalid clock, offline write crossing midnight, or rejected activity cannot falsely mark an already successful progress save as failed.
- Only a current UTC slot with a server timestamp is writable. This prevents backdating; it does not prevent artificial activity today or prove actual learning time.
- Existing production rules previously allowed arbitrary custom profile fields. Do not trust existing activitySlots or activityDays if present: inspect and remove untrusted historical activity fields with an authorized administrative migration before enabling reports.
- The 90 rotating slots limit logical reporting to 90 UTC days. Old timestamps on inactive profiles can remain physically stored: a separate privileged cleanup job or TTL-compatible data model is required for strict physical deletion. Do not describe the buffer as guaranteed deletion.
- Additional write per successful sync; measure cost before scale.
- Admin summaries use the same validated activity history; days before 1.2.2 may be incomplete. Existing admin read access is preserved.
- Check browser/PWA and two-device synchronization manually, including sign-out and UTC midnight. Review any existing role/plan/quota initialization and public content access requirements.
- Only after explicit publication approval: verify production rules still match the supplied baseline, deploy rules first, then app. Rollback rules must not allow protected fields.
