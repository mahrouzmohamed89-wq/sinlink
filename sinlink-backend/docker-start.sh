#!/bin/sh
set -e

cd /var/www/html

mkdir -p storage/framework/sessions storage/framework/views storage/framework/cache storage/logs
mkdir -p storage/app/public/documents/medecins storage/app/public/documents/pharmaciens
touch storage/database.sqlite 2>/dev/null || true

# Use Render-provided APP_KEY if available, otherwise generate one.
if [ -z "$APP_KEY" ]; then
  php artisan key:generate --force
fi

# Ensure storage symlink for public files.
php artisan storage:link >/dev/null 2>&1 || true

# Run migrations on the persistent disk.
php artisan migrate --force

# Seed demo data only once (on first deploy / empty database).
if [ ! -f storage/.seeded ]; then
  php artisan db:seed --class=DonneesDemoSeeder --force && touch storage/.seeded
fi

exec php artisan serve --host=0.0.0.0 --port="${PORT:-10000}"