FROM apache/kvrocks:2.16.0@sha256:9e632c317c83c80d92f1c9d22ac6aa9f64d149e1f04ff2af5f15a5768a01c4b7
COPY kvrocks-entrypoint.sh /etc/kvrocks/entrypoint.sh
USER 0
ENTRYPOINT ["/bin/sh","/etc/kvrocks/entrypoint.sh"]
