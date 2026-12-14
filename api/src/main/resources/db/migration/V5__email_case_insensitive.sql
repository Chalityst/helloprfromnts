-- Emails are case-insensitive: the API stores them lowercased and looks them up
-- ignoring case. Enforce that in the database too.

-- Lowercase existing emails wherever that doesn't collide with another account.
update users u
set email = lower(u.email)
where u.email <> lower(u.email)
  and not exists (select 1 from users o where o.id <> u.id and lower(o.email) = lower(u.email));

-- Accounts that differ only by email case must be merged by hand first.
do $$
begin
    if exists (select 1 from users group by lower(email) having count(*) > 1) then
        raise exception 'Some accounts share an email that differs only in letter case. '
            'Resolve them first: select email from users where lower(email) in '
            '(select lower(email) from users group by 1 having count(*) > 1)';
    end if;
end $$;

create unique index uq_users_email_lower on users (lower(email));
