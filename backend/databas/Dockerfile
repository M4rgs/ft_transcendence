FROM postgres:17

COPY init.sql /docker-entrypoint-initdb.d/init.sql

HEALTHCHECK --interval=5s --timeout=3s --retries=10 CMD pg_isready -U "$POSTGRES_USER" -d auth_db || exit 1