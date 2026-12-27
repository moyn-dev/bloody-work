-- One row for each phone and piece. `phone` is a random number the page makes up.
create table if not exists votes (piece text not null, phone text not null, liked integer not null, day text not null, primary key (piece, phone)) without rowid;
create index if not exists votes_liked on votes (piece) where liked = 1;
-- How many votes an address sent today. The address is mixed with a secret of the day, and both are deleted the next day.
create table if not exists secrets (day text primary key, secret text not null) without rowid;
create table if not exists sent (day text not null, address text not null, n integer not null, primary key (day, address)) without rowid;
