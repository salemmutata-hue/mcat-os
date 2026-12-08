#!/usr/bin/env bash
# Applies all migrations to a throwaway local PostgreSQL database and runs the
# RLS tests. Usage: PGHOST=... PGPORT=... PGUSER=... scripts/test-db.sh
set -euo pipefail
DB="mcat_os_test_$$"
cd "$(dirname "$0")/.."
createdb "$DB"
trap 'dropdb --if-exists "$DB"' EXIT
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f supabase/tests/auth_shim.sql
for f in supabase/migrations/*.sql; do
  echo "Applying $f"
  psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"
done
# The newest migration must be safe to re-run (Salem pastes it into the SQL editor).
newest=$(ls supabase/migrations/*.sql | tail -n 1)
echo "Re-applying $newest to check it is re-runnable"
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$newest"
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f supabase/tests/rls_test.sql
