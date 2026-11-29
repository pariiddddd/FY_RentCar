#!/bin/sh
mkdir -p /run/postgresql
chown -R postgres:postgres /run/postgresql
su - postgres -c "pg_ctl -D /run/pgdata -l /run/pgdata/logfile start"
sleep 2
su - postgres -c "psql -c \"CREATE USER fyrent_user WITH SUPERUSER PASSWORD 'fyrent_password';\""
su - postgres -c "psql -c \"CREATE DATABASE fyrentcar OWNER fyrent_user;\""
