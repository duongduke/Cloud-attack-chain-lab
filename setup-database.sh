#!/usr/bin/env bash
set -euo pipefail

USER="${USER:-root}"
PASS="${PASS:-root}"
HOST="${HOST:-localhost}"
PORT="${PORT:-3306}"
DB="${DB:-security_lab}"

echo " Cloud Security Lab - Local DB Setup (No Docker)"
echo "User=$USER Host=$HOST Port=$PORT DB=$DB"

mysql -h "$HOST" -P "$PORT" -u "$USER" -p"$PASS" -e "CREATE DATABASE IF NOT EXISTS $DB;"

echo " Importing schema.sql..."
mysql -h "$HOST" -P "$PORT" -u "$USER" -p"$PASS" "$DB" < database/schema.sql

echo " Importing data.sql..."
mysql -h "$HOST" -P "$PORT" -u "$USER" -p"$PASS" "$DB" < database/data.sql

echo " Done. Test backend: curl http://localhost:5000/api/health"
