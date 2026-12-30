# INF.03 / INF.04 Firestore rules — candidate only

Based on the full rules supplied by the project owner. Insert the following block
inside `match /databases/{database}/documents`, alongside (not instead of)
`match /users/{uid}`. Reuse the existing `isOwner(uid)`. Do not deploy before
emulator tests and integration. No change to the current MED.14 rules.

```firestore
match /users/{uid}/courseProgress/{course}/items/{itemId} {
  function validCourse() {
    return course in ['inf03', 'inf04'];
  }
  function validItem(d) {
    return itemId.matches('^[A-Za-z0-9_-]{1,128}$')
      && d.keys().hasAll(['attempts', 'correct', 'updatedAt'])
      && d.keys().hasOnly(['attempts', 'correct', 'updatedAt'])
      && d.attempts is int && d.attempts >= 1
      && d.attempts <= 9007199254740991
      && d.correct is int && d.correct >= 0
      && d.correct <= d.attempts
      && d.updatedAt == request.time;
  }
  allow read: if isOwner(uid) && validCourse();
  allow create: if isOwner(uid) && validCourse()
    && validItem(request.resource.data)
    && request.resource.data.attempts == 1;
  allow update: if isOwner(uid) && validCourse()
    && validItem(request.resource.data)
    && request.resource.data.attempts == resource.data.attempts + 1
    && (request.resource.data.correct == resource.data.correct
      || request.resource.data.correct == resource.data.correct + 1);
  allow delete: if false;
}
```

Per-question counters are learning analytics, not trusted grades. Client can
report correctness; the database rules do not verify answers or content IDs.
No guest upload, cloud reset, migration, offline queue, or automatic retry
after uncertain outcomes in this candidate. Parent user-document deletion does
not clean up its subcollections; add account deletion handling before release.

Required emulator checks: owner read/create/update/list; reject other owner
and guest reads, lists, creates and updates; reject invalid course/item,
extra fields, skipped attempts, non-integer counters, client timestamp,
counter decrease and deletion. Check existing MED.14/profile rules unchanged.
Then wire course UI only after auth is settled, block stale responses after
account changes; test two accounts, two devices and network failure. Retain
old local values until an explicit migration policy is approved.
