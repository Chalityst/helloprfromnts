-- Photographer team: besides its owner (albums.owner_id), an album can have
-- members who may upload and delete its photos.
create table album_members (
    album_id    uuid not null references albums(id) on delete cascade,
    user_id     uuid not null references users(id) on delete cascade,
    added_by    uuid references users(id) on delete set null,
    added_at    timestamptz not null default now(),
    primary key (album_id, user_id)
);
create index idx_album_members_user on album_members(user_id);

-- Usage counters behind the dashboard statistics. One row per counted event:
-- ALBUM_VIEW and PHOTO_DOWNLOAD (deduplicated per visitor in Redis before they
-- get here) and FACE_SEARCH (album_id null: a search spans every album).
create table stat_events (
    id          bigserial primary key,
    kind        varchar(32) not null,
    album_id    uuid references albums(id) on delete cascade,
    photo_id    uuid references photos(id) on delete set null,
    created_at  timestamptz not null default now()
);
create index idx_stat_events_album on stat_events(album_id, kind, created_at);
create index idx_stat_events_kind on stat_events(kind, created_at);

-- Audit log: who did what, when, from where. album_id and target_id carry no
-- foreign keys on purpose, so the record outlives what it describes; summary
-- keeps the human-readable names as they were at the time.
create table audit_events (
    id          bigserial primary key,
    actor_id    uuid references users(id) on delete set null,
    actor_name  varchar(255),
    action      varchar(64) not null,
    album_id    uuid,
    target_id   uuid,
    summary     text not null,
    ip          varchar(64),
    created_at  timestamptz not null default now()
);
create index idx_audit_events_actor on audit_events(actor_id, id desc);
create index idx_audit_events_album on audit_events(album_id, id desc);
create index idx_audit_events_target on audit_events(target_id, id desc);
