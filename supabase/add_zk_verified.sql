alter table auth.users
add column if not exists zk_verified boolean not null default false;
