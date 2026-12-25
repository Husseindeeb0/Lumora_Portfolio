# The Laravel API as one container, for the demo deployment on Render (see render.yaml).
# Apache serves the API and the queue worker runs next to it (both started by docker-start.sh).
# Same PHP version as local development, so composer.lock installs exactly the same packages.
FROM php:8.5-apache

# PHP extensions the app needs:
# - pdo_pgsql: the Neon (PostgreSQL) database
# - gd with JPEG and WebP: ImageService converts every upload to WebP
# - exif: ImageService turns sideways phone photos upright
RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev libjpeg62-turbo-dev libpng-dev libwebp-dev unzip \
    && docker-php-ext-configure gd --with-jpeg --with-webp \
    && docker-php-ext-install pdo_pgsql gd exif \
    && rm -rf /var/lib/apt/lists/*

# PHP settings. Both limits stay well above our image size rule (IMAGE_MAX_FILE_SIZE_KB), so a too-big
# file reaches Laravel, which answers with a clear validation message instead of PHP dropping the upload.
# OPcache keeps the compiled code in memory; the code never changes inside a running container.
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && { \
        echo 'upload_max_filesize = 10M'; \
        echo 'post_max_size = 25M'; \
        echo 'memory_limit = 256M'; \
        echo 'expose_php = Off'; \
        echo 'opcache.enable = 1'; \
        echo 'opcache.validate_timestamps = 0'; \
    } > "$PHP_INI_DIR/conf.d/lumora.ini"

# Apache serves Laravel's public/ folder; mod_rewrite is needed by public/.htaccess.
# Render's free plan has 512 MB of memory, so Apache may run at most 4 PHP processes at once.
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf \
    && a2enmod rewrite \
    && echo 'ServerName localhost' > /etc/apache2/conf-available/server-name.conf \
    && a2enconf server-name \
    && printf '<IfModule mpm_prefork_module>\n    StartServers 2\n    MinSpareServers 1\n    MaxSpareServers 2\n    MaxRequestWorkers 4\n    MaxConnectionsPerChild 500\n</IfModule>\n' \
        > /etc/apache2/mods-available/mpm_prefork.conf

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Packages first: this layer is reused by later builds while composer.json and composer.lock do not change.
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts --no-autoloader

COPY . .

# The autoloader, then Laravel's package discovery (without the dev-only packages).
RUN composer dump-autoload --no-dev --optimize \
    && mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

# The start script; sed removes Windows line endings in case Git added them.
COPY docker-start.sh /usr/local/bin/docker-start.sh
RUN sed -i 's/\r$//' /usr/local/bin/docker-start.sh && chmod +x /usr/local/bin/docker-start.sh

CMD ["docker-start.sh"]
