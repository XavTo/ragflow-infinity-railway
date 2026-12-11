FROM infiniflow/ragflow:v1.1.0@sha256:98de5858713e8194747a555876b4eaceb66af961f21926fe510948bcb325e1fc
COPY entrypoint.sh /ragflow/entrypoint.sh
COPY service_conf.yaml.template /ragflow/conf/service_conf.yaml.template
COPY ragflow.conf /etc/nginx/conf.d/ragflow.conf
ENTRYPOINT ["/bin/bash","/ragflow/entrypoint.sh"]
CMD []
