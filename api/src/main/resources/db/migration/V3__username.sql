alter table users add column username varchar(64);

-- Backfill existing accounts from the local part of their email so the
-- NOT NULL/UNIQUE constraints below can be added safely.
update users set username = split_part(email, '@', 1) where username is null;

alter table users alter column username set not null;
alter table users add constraint uq_users_username unique (username);
