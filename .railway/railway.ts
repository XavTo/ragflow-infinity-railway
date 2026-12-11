import { defineRailway, github, project, service, volume } from "railway/iac";

// Renseigner le dépôt source et l'UUID du nouveau projet avant le plan.
const sourceRepo: string = "";
const targetProject: string = "";

const hexSecret = { generator: '${{secret(64, "abcdef0123456789")}}', isSealed: true };
const connectorSecret = {
  generator: '${{secret(43, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/")}}=',
  isSealed: true,
};

export default defineRailway((context) => {
  if (!/^[\w.-]+\/[\w.-]+$/.test(sourceRepo) || sourceRepo.toLowerCase() === "xavto/ragflow") {
    throw new Error("Indiquez le dépôt GitHub de distribution ou votre fork dans .railway/railway.ts.");
  }
  if (!targetProject || context.projectId !== targetProject) {
    throw new Error("La configuration doit cibler exclusivement le nouveau projet Railway.");
  }

  const mysqlData = volume("mysql-data", { sizeMB: 5000 });
  const minioData = volume("minio-data", { sizeMB: 5000 });
  const kvrocksData = volume("kvrocks-data", { sizeMB: 5000 });
  const natsData = volume("nats-data", { sizeMB: 5000 });
  const infinityData = volume("infinity-data", { sizeMB: 5000 });
  const clickhouseData = volume("clickhouse-data", { sizeMB: 5000 });
  const ragflowLogs = volume("ragflow-logs", { sizeMB: 5000 });

  function settings(name: string, cpu: number, memoryGiB: number) {
    return {
      source: github(sourceRepo, { branch: "main", rootDirectory: "/" + name }),
      deploy: {
        restartPolicyType: "ON_FAILURE" as const,
        restartPolicyMaxRetries: 10,
        limitOverride: { containers: { cpu, memoryBytes: memoryGiB * 1024 ** 3 } },
      },
      replicas: 1,
    };
  }

  const mysql = service("mysql", {
    ...settings("mysql", 1, 2),
    volumeMounts: { "/var/lib/mysql": mysqlData },
    env: {
      MYSQL_DATABASE: "rag_flow",
      MYSQL_USER: "ragflow",
      MYSQL_PASSWORD: hexSecret,
      MYSQL_ROOT_PASSWORD: hexSecret,
    },
  });
  const minio = service("minio", {
    ...settings("minio", 0.5, 1),
    volumeMounts: { "/data": minioData },
    env: { MINIO_ROOT_USER: "ragflow", MINIO_ROOT_PASSWORD: hexSecret },
  });
  const kvrocks = service("kvrocks", {
    ...settings("kvrocks", 0.5, 1),
    volumeMounts: { "/var/lib/kvrocks": kvrocksData },
    env: { REDIS_PASSWORD: hexSecret },
  });
  const nats = service("nats", {
    ...settings("nats", 0.5, 1),
    volumeMounts: { "/data": natsData },
  });
  const infinity = service("infinity", {
    ...settings("infinity", 2, 10),
    volumeMounts: { "/var/infinity": infinityData },
  });
  const clickhouse = service("clickhouse", {
    ...settings("clickhouse", 1.5, 3),
    volumeMounts: { "/var/lib/clickhouse": clickhouseData },
    env: {
      CLICKHOUSE_USER: "ragflow",
      CLICKHOUSE_PASSWORD: hexSecret,
      CLICKHOUSE_DEFAULT_ACCESS_MANAGEMENT: "1",
    },
  });
  const ragflow = service("ragflow", {
    ...settings("ragflow", 2, 6),
    volumeMounts: { "/ragflow/logs": ragflowLogs },
    healthcheck: "/api/v1/system/ping",
    healthcheckTimeout: 420,
    env: {
      MYSQL_HOST: mysql.env.RAILWAY_PRIVATE_DOMAIN,
      MINIO_HOST: minio.env.RAILWAY_PRIVATE_DOMAIN,
      KVROCKS_HOST: kvrocks.env.RAILWAY_PRIVATE_DOMAIN,
      NATS_HOST: nats.env.RAILWAY_PRIVATE_DOMAIN,
      INFINITY_HOST: infinity.env.RAILWAY_PRIVATE_DOMAIN,
      CLICKHOUSE_HOST: clickhouse.env.RAILWAY_PRIVATE_DOMAIN,
      MYSQL_USER: "ragflow",
      MYSQL_PASSWORD: mysql.env.MYSQL_PASSWORD,
      MINIO_USER: "ragflow",
      MINIO_PASSWORD: minio.env.MINIO_ROOT_PASSWORD,
      REDIS_PASSWORD: kvrocks.env.REDIS_PASSWORD,
      CLICKHOUSE_PASSWORD: clickhouse.env.CLICKHOUSE_PASSWORD,
      RAGFLOW_SECRET_KEY: hexSecret,
      RAGFLOW_CONNECTOR_KEY: connectorSecret,
      ADMIN_DEFAULT_PASSWORD: hexSecret,
      DOC_ENGINE: "infinity",
      DB_TYPE: "mysql",
      ENABLE_REGISTER: "0",
      RAGFLOW_HOST: "127.0.0.1",
      PORT: "80",
      DOTNET_SYSTEM_GLOBALIZATION_INVARIANT: "1",
      RAGFLOW_INGESTOR_CONCURRENT_WORKERS: "1",
      RAGFLOW_INGESTOR_PAGE_CONCURRENCY: "2",
      TZ: "UTC",
    },
  });

  return project("RAGFlow 1.1.0 Infinity", {
    id: targetProject,
    resources: [
      mysql, minio, kvrocks, nats, infinity, clickhouse, ragflow,
      mysqlData, minioData, kvrocksData, natsData, infinityData, clickhouseData, ragflowLogs,
    ],
  });
});
