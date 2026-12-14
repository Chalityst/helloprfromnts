-- Who owned the album when the event happened. Lets the owner keep seeing the
-- events on an album (other photographers' uploads, refused attempts, ...) after
-- the album is deleted, when it can no longer be looked up.
alter table audit_events add column album_owner_id uuid references users(id) on delete set null;

update audit_events e set album_owner_id = a.owner_id
from albums a where a.id = e.album_id and e.album_owner_id is null;

create index idx_audit_events_album_owner on audit_events(album_owner_id, id desc);
