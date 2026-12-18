-- Applied to Kohidex-dev only, after 004. Indexes recommended by database advisors.
create index if not exists kohidex_inventory_card_id_idx on kohidex_private.inventory(card_id);
create index if not exists kohidex_pulls_card_id_idx on kohidex_private.pulls(card_id);
