-- Accounts are identified by username only, and created by an administrator
-- (no public sign-up). Emails are no longer collected or stored.

drop index if exists uq_users_email_lower;
alter table users drop column email;

-- Usernames are compared case-insensitively: stored lowercase, one per spelling.
update users u
set username = lower(u.username)
where u.username <> lower(u.username)
  and not exists (select 1 from users o where o.id <> u.id and o.username = lower(u.username));
create unique index uq_users_username_lower on users (lower(username));

alter table users
    add column role varchar(16) not null default 'PHOTOGRAPHER'
        constraint ck_users_role check (role in ('ADMIN', 'PHOTOGRAPHER')),
    -- A disabled account can't sign in, and its existing sessions stop working.
    add column disabled boolean not null default false,
    -- Set when an admin creates the account or resets its password: the user
    -- picks their own password at the next sign-in.
    add column must_change_password boolean not null default false,
    -- Tokens issued before this moment are rejected (password reset or change,
    -- account disabled): signs the user out everywhere.
    add column tokens_valid_after timestamptz,
    add column last_login_at timestamptz;

-- The existing "admin" account administers the others. If there is none, the
-- API can create one at startup from APP_BOOTSTRAP_ADMIN_PASSWORD.
update users set role = 'ADMIN' where username = 'admin';
