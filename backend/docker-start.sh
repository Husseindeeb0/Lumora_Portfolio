#!/bin/sh
# What the container runs when it starts on Render (see Dockerfile).
# Like `composer run dev` locally, it runs the web server and the queue worker together.
set -e

# Render tells the container which port to listen on.
PORT="${PORT:-80}"
sed -i "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:[0-9]*>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Cache the config, routes and events, then create or update the tables.
# Not `php artisan optimize`: it also caches Blade views, and this API has no resources/views folder.
# The Render environment variables exist only now, not while the image was built, so this cannot be in the Dockerfile.
php artisan config:cache
php artisan route:cache
php artisan event:cache
php artisan migrate --force
chown -R www-data:www-data storage bootstrap/cache

# The queue worker (DeleteImageJob) runs in the background. If it ever stops, it starts again after 5 seconds.
# --max-time restarts it every hour so its memory stays low; --sleep is how long it waits when there is no job.
(
    while true; do
        php artisan queue:work --sleep=10 --max-time=3600 || true
        sleep 5
    done
) &

# Apache in the foreground: the container lives as long as Apache does.
exec apache2-foreground
