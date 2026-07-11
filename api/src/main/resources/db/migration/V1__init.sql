create extension if not exists vector;
create extension if not exists "uuid-ossp";

create table users (
    id              uuid primary key default uuid_generate_v4(),
    email           varchar(255) not null unique,
    password_hash   varchar(255) not null,
    display_name    varchar(255) not null,
    created_at      timestamptz not null default now()
);

create table albums (
    id              uuid primary key default uuid_generate_v4(),
    owner_id        uuid not null references users(id) on delete cascade,
    title           varchar(255) not null,
    description     text,
    cover_photo_id  uuid,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);
create index idx_albums_owner on albums(owner_id);

create table photos (
    id              uuid primary key default uuid_generate_v4(),
    album_id        uuid not null references albums(id) on delete cascade,
    owner_id        uuid not null references users(id) on delete cascade,
    storage_key     varchar(1024) not null,
    thumbnail_key   varchar(1024),
    width           integer,
    height          integer,
    byte_size       bigint,
    status          varchar(32) not null default 'PENDING',
    taken_at        timestamptz,
    created_at      timestamptz not null default now()
);
create index idx_photos_album on photos(album_id);
create index idx_photos_owner on photos(owner_id);
create index idx_photos_status on photos(status);

alter table albums
    add constraint fk_albums_cover_photo
    foreign key (cover_photo_id) references photos(id) on delete set null;

-- InsightFace buffalo_s/buffalo_sc embeddings are 512-dimensional
create table face_embeddings (
    id              uuid primary key default uuid_generate_v4(),
    photo_id        uuid not null references photos(id) on delete cascade,
    owner_id        uuid not null references users(id) on delete cascade,
    bbox_x          real not null,
    bbox_y          real not null,
    bbox_width      real not null,
    bbox_height     real not null,
    embedding       vector(512) not null,
    created_at      timestamptz not null default now()
);
create index idx_face_embeddings_photo on face_embeddings(photo_id);
create index idx_face_embeddings_owner on face_embeddings(owner_id);

-- Approximate nearest-neighbour index for cosine similarity search.
-- ivfflat needs data present to train well; fine to build early for dev, retune "lists" at scale.
create index idx_face_embeddings_ann on face_embeddings
    using ivfflat (embedding vector_cosine_ops) with (lists = 100);
