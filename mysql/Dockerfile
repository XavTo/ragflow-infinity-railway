FROM mysql:8.0.40@sha256:d58ac93387f644e4e040c636b8f50494e78e5afc27ca0a87348b2f577da2b7ff
COPY init.sql /data/application/init.sql
CMD ["--max_connections=1000", "--character-set-server=utf8mb4", "--collation-server=utf8mb4_unicode_ci", "--default-authentication-plugin=mysql_native_password", "--tls_version=TLSv1.2,TLSv1.3", "--init-file=/data/application/init.sql", "--binlog_expire_logs_seconds=604800", "--innodb-flush-log-at-trx-commit=1", "--sync-binlog=1", "--innodb-buffer-pool-size=1G", "--innodb-io-capacity=2000", "--innodb-io-capacity-max=4000", "--innodb-redo-log-capacity=1G"]
