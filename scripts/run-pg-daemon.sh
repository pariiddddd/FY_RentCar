#!/bin/sh
mkdir -p /mnt/pgdata
if ! mountpoint -q /mnt/pgdata; then
  mount -o loop /mnt/host/d/.pgdata.img /mnt/pgdata
fi

mkdir -p /mnt/pgdata/data
mkdir -p /run/postgresql
chown -R postgres:postgres /run/postgresql /mnt/pgdata
chmod 0700 /mnt/pgdata/data

if [ ! -d "/mnt/pgdata/data/base" ]; then
  su - postgres -c "initdb -D /mnt/pgdata/data"
  echo "listen_addresses = '*'" >> /mnt/pgdata/data/postgresql.conf
  echo "host all all all trust" >> /mnt/pgdata/data/pg_hba.conf
  su - postgres -c "pg_ctl -D /mnt/pgdata/data -l /tmp/initpg.log start"
  sleep 2
  su - postgres -c "psql -c \"CREATE USER fyrent_user WITH SUPERUSER PASSWORD 'fyrent_password';\""
  su - postgres -c "psql -c \"CREATE DATABASE fyrentcar OWNER fyrent_user;\""
  su - postgres -c "pg_ctl -D /mnt/pgdata/data stop"
fi

echo "Starting PostgreSQL in foreground..."
exec su - postgres -c "postgres -D /mnt/pgdata/data"
