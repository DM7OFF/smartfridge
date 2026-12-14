-- Create categories table
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create locations table (fridge, freezer, pantry)
create table if not exists locations (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Insert default locations
insert into locations (name) values ('fridge'), ('freezer'), ('pantry')
  on conflict (name) do nothing;

-- Create inventory_items table
create table if not exists inventory_items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users on delete cascade,
  product_name text not null,
  brand text,
  category_id uuid references categories,
  location_id uuid not null references locations on delete cascade,
  quantity numeric not null default 1,
  image_url text,
  nutrition jsonb,
  barcode text,
  expiration_date date,
  added_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create shopping_list table
create table if not exists shopping_list (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  quantity numeric not null default 1,
  purchased boolean not null default false,
  added_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable Row Level Security
alter table inventory_items enable row level security;
alter table shopping_list enable row level security;
alter table categories enable row level security;
alter table locations enable row level security;

-- Create policies for inventory_items
create policy "Users can view their own inventory"
  on inventory_items for select
  using (auth.uid() = user_id);

create policy "Users can insert their own inventory"
  on inventory_items for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own inventory"
  on inventory_items for update
  using (auth.uid() = user_id);

create policy "Users can delete their own inventory"
  on inventory_items for delete
  using (auth.uid() = user_id);

-- Create policies for shopping_list
create policy "Users can view their own shopping list"
  on shopping_list for select
  using (auth.uid() = user_id);

create policy "Users can insert their own shopping list items"
  on shopping_list for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own shopping list items"
  on shopping_list for update
  using (auth.uid() = user_id);

create policy "Users can delete their own shopping list items"
  on shopping_list for delete
  using (auth.uid() = user_id);

-- Create policies for categories
create policy "All users can view categories"
  on categories for select
  using (true);

-- Create policies for locations
create policy "All users can view locations"
  on locations for select
  using (true);

-- Add comment to document the schema
comment on table inventory_items is 'User fridge inventory items with expiration tracking';
comment on table shopping_list is 'User shopping list with purchased tracking';
