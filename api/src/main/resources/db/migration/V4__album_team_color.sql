alter table albums
    add column color_from varchar(7) not null default '#38bdf8',
    add column color_to varchar(7) not null default '#0ea5e9';
