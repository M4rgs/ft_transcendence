
#!/bin/bash
set -e

# Always run from the directory containing docker-compose.yml
cd "$(dirname "$0")"

# Database configuration
BOOKING_SERVICE="booking-db"
BOOKING_USER="booking_admin"
BOOKING_DB="booking_db"

WORKER_SERVICE="worker-db"
WORKER_USER="worker_admin"
WORKER_DB="worker_db"

WORKER_ID=2

echo "================================"
echo "       MOQAF DATABASE SEED"
echo "================================"

# ---------------------------------------
# 1. Insert 30 bookings
# ---------------------------------------

echo "[1/2] Inserting 30 bookings..."

docker compose exec -T "$BOOKING_SERVICE" \
    psql -v ON_ERROR_STOP=1 \
    -U "$BOOKING_USER" \
    -d "$BOOKING_DB" \
    -v worker_id="$WORKER_ID" <<'SQL'

WITH data AS (
    SELECT
        ARRAY[
            'Electrical repair',
            'Plumbing',
            'Installation',
            'Maintenance',
            'Emergency repair'
        ] AS services,

        ARRAY[
            'Khouribga',
            'Casablanca',
            'Agadir',
            'Marrakech',
            'Beni Mellal'
        ] AS locations,

        ARRAY[100, 150, 200, 250, 350, 500] AS prices,

        ARRAY[
            'Fixing broken equipment',
            'Home maintenance',
            'New installation',
            'Urgent repair'
        ] AS descriptions,

        ARRAY[
            'Excellent service!',
            'Very professional worker.',
            'Great work and fast service.',
            'Highly recommended!',
            'Good quality and communication.',
            'Satisfied with the result.'
        ] AS reviews
),

generated AS (
    SELECT
        (1 + floor(random() * 38))::bigint AS customer_id,

        CASE floor(random() * 4)::int
            WHEN 0 THEN 'NEW-REQUEST'
            WHEN 1 THEN 'IN-PROGRESS'
            WHEN 2 THEN 'COMPLETED'
            ELSE 'CANCELLED'
        END AS status,

        CASE floor(random() * 3)::int
            WHEN 0 THEN 'NORMAL'
            WHEN 1 THEN 'URGENT'
            ELSE 'EMERGENCY'
        END AS urgency,

        d.services[1 + floor(random() * 5)::int] AS service,
        d.services[1 + floor(random() * 5)::int] AS selected_service,
        d.locations[1 + floor(random() * 5)::int] AS location,
        d.prices[1 + floor(random() * 6)::int]::double precision AS price,
        d.descriptions[1 + floor(random() * 4)::int] AS description,
        d.reviews[1 + floor(random() * 6)::int] AS review_text

    FROM generate_series(1, 30)
    CROSS JOIN data d
),

scheduled AS (
    SELECT *,
        CASE
            WHEN status IN ('COMPLETED', 'CANCELLED')
                THEN NOW() - (1 + floor(random() * 30)::int) * INTERVAL '1 day'
            ELSE NOW() + floor(random() * 30)::int * INTERVAL '1 day'
        END AS scheduled_at
    FROM generated
),

timestamps AS (
    SELECT *,
        CASE
            WHEN status IN ('COMPLETED', 'CANCELLED')
                THEN scheduled_at - (1 + floor(random() * 5)::int) * INTERVAL '1 day'
            ELSE NOW() - floor(random() * 10)::int * INTERVAL '1 day'
        END AS created_at
    FROM scheduled
)

INSERT INTO bookings (
    customer_id,
    worker_id,
    address_type,
    currency,
    description,
    location,
    price,
    scheduled_at,
    selected_service,
    service,
    status,
    urgency,
    created_at,
    accepted_at,
    completed_at,
    cancelled_at,
    review_rating,
    review_text
)

SELECT
    customer_id,
    :worker_id,
    'HOME',
    'MAD',
    description,
    location,
    price,
    scheduled_at,
    selected_service,
    service,
    status,
    urgency,
    created_at,

    CASE
        WHEN status IN ('IN-PROGRESS', 'COMPLETED')
            THEN created_at + INTERVAL '1 hour'
        ELSE NULL
    END,

    CASE
        WHEN status = 'COMPLETED'
            THEN scheduled_at + INTERVAL '1 hour'
        ELSE NULL
    END,

    CASE
        WHEN status = 'CANCELLED'
            THEN created_at + INTERVAL '1 hour'
        ELSE NULL
    END,

    CASE
        WHEN status = 'COMPLETED'
            THEN (3 + floor(random() * 3))::double precision
        ELSE NULL
    END,

    CASE
        WHEN status = 'COMPLETED'
            THEN review_text
        ELSE NULL
    END

FROM timestamps;

SQL

echo "30 bookings inserted successfully."

# ---------------------------------------
# 2. Insert 15 earnings
# ---------------------------------------

echo "[2/2] Inserting 15 earnings..."

docker compose exec -T "$WORKER_SERVICE" \
    psql -v ON_ERROR_STOP=1 \
    -U "$WORKER_USER" \
    -d "$WORKER_DB" \
    -v worker_id="$WORKER_ID" <<'SQL'

INSERT INTO earnings (amount, earned_at, worker_id)

SELECT
    (ARRAY[100, 150, 200, 250, 300, 350, 500])
        [1 + floor(random() * 7)::int],

    NOW() - floor(random() * 180)::int * INTERVAL '1 day',

    :worker_id

FROM generate_series(1, 15);

SQL

echo "15 earnings inserted successfully."


# ---------------------------------------
# 3. Verification
# ---------------------------------------

echo
echo "================================"
echo "          VERIFICATION"
echo "================================"

echo
echo "Bookings by status:"

docker compose exec -T "$BOOKING_SERVICE" \
    psql -U "$BOOKING_USER" -d "$BOOKING_DB" \
    -c "SELECT status, COUNT(*) FROM bookings WHERE worker_id = $WORKER_ID GROUP BY status ORDER BY status;"

echo
echo "Customer IDs:"

docker compose exec -T "$BOOKING_SERVICE" \
    psql -U "$BOOKING_USER" -d "$BOOKING_DB" \
    -c "SELECT DISTINCT customer_id FROM bookings WHERE worker_id = $WORKER_ID ORDER BY customer_id;"

echo
echo "Reviews:"

docker compose exec -T "$BOOKING_SERVICE" \
    psql -U "$BOOKING_USER" -d "$BOOKING_DB" \
    -c "SELECT id, customer_id, review_rating, review_text FROM bookings WHERE worker_id = $WORKER_ID AND status = 'COMPLETED';"

echo
echo "Future completed bookings (should be 0):"

docker compose exec -T "$BOOKING_SERVICE" \
    psql -U "$BOOKING_USER" -d "$BOOKING_DB" \
    -c "SELECT COUNT(*) FROM bookings WHERE worker_id = $WORKER_ID AND status = 'COMPLETED' AND scheduled_at > NOW();"

echo
echo "Earnings:"

docker compose exec -T "$WORKER_SERVICE" \
    psql -U "$WORKER_USER" -d "$WORKER_DB" \
    -c "SELECT COUNT(*) AS total, SUM(amount) AS total_amount FROM earnings WHERE worker_id = $WORKER_ID;"

echo
echo "================================"
echo "   DATABASE SEEDING COMPLETED"
echo "================================"

