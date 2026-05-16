# Feature Request: Edit & Delete Your Own Messages

## Summary

Users should be able to edit and delete messages they've sent. Edited messages display an "(edited)" marker; deleted messages are replaced in-place with a tombstone ("this message was deleted"). Both actions propagate to all clients in the room in real time.

## User stories

- As a user, I can edit a message I previously sent and everyone in the room sees the updated text immediately.
- As a user, I can delete a message I previously sent and everyone in the room sees it replaced with a deleted-message placeholder immediately.
- As a user, I cannot edit or delete messages sent by other users.
- As a user, when I refresh or rejoin the room, I see edited messages with the "(edited)" marker and deleted messages as tombstones — the state persists.

## Acceptance criteria

1. **Edit endpoint** — `PATCH /messages/{id}` accepts `{ "body": "<new text>" }`. Returns the updated message. Rejects with an appropriate error status if the requester is not the author.
2. **Delete endpoint** — `DELETE /messages/{id}` deletes the message. Returns success. Rejects with an appropriate error status if the requester is not the author.
3. **Real-time propagation** — Both actions broadcast to all websocket clients currently in the room.
4. **UI affordances**
   - On hover (or always — your call), each message you authored shows edit and delete controls.
   - Edit puts the message body into an editable input; submitting sends the PATCH.
   - Delete replaces the message in-place with a tombstone string.
   - Edited messages display an "(edited)" marker after the body.
   - Deleted messages cannot be edited again and show only the tombstone.
5. **Persistence** — Reloading the page or rejoining the room shows edits and deletions correctly. Pre-existing messages from before this feature was added must continue to render.
