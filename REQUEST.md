# Feature Request: Edit & Delete Your Own Messages

## Summary

Users should be able to edit and delete messages they've sent. Edited messages display an "(edited)" marker; deleted messages are replaced in-place with a tombstone ("this message was deleted"). Both actions propagate to all clients in the room in real time.

## Acceptance criteria

1. As a user, I can edit a message I previously sent and everyone in the room sees the updated text immediately.
2. As a user, I can delete a message I previously sent and everyone in the room sees it replaced with a deleted-message placeholder immediately.
3. Both actions broadcast to all websocket clients currently in the room.
