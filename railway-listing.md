# Deploy and Host RAGFlow 1.1.0 with Infinity on Railway

To **deploy RAGFlow on Railway**, select **Deploy Now**, create a new project, and wait for the RAGFlow health check. Connect to the web UI, add a chat model and an embedding model, and upload a PDF to a dataset. Once indexing finishes, ask a question in a chat linked to that dataset and open the source citation.

This template runs **RAGFlow 1.1.0** and **Infinity 0.7.5** for full-text search and vector retrieval. Railway provisions seven services and seven persistent volumes, generates credentials for each install, and connects the dependencies over its private network.

## About Hosting RAGFlow 1.1.0 with Infinity

Deploy the seven services into a fresh Railway project. Railway generates unique credentials and connects the services through its private network. Dedicated volumes preserve documents, indexes and database state. Once the health check passes, use Railway SSH port forwarding to open the web interface. To serve the UI over HTTPS, add a domain to the RAGFlow service on port 80. The admin API stays private and self-registration is disabled by default. Configure a chat model and an embedding model, create a knowledge base, upload a small PDF, and parse it before starting a chat.

## Common Use Cases

- Ask questions about manuals, policies, or research PDFs and trace answers to their sources.
- Build a searchable internal knowledge base with full-text and vector retrieval.
- Evaluate document parsing, embeddings, retrieval, and citation quality on a small corpus.

## Dependencies for RAGFlow 1.1.0 with Infinity Hosting

### Deployment Dependencies

- Infinity 0.7.5 (x64-v3) for document indexes, full-text search, and vector retrieval.
- MySQL for application metadata, S3-compatible object storage for documents, Kvrocks for cache, NATS for messaging, and ClickHouse for analytics.
- A chat model and an embedding model from a supported provider or a compatible endpoint you operate separately. Model usage can incur separate charges.

### Implementation Details

This template is for new installations. Start with one short PDF to verify parsing and citations before increasing ingestion concurrency. Railway resource use varies with document size, parser, and concurrent jobs. Keep the generated connector encryption key when reusing an existing volume.

### Why Deploy RAGFlow 1.1.0 with Infinity on Railway?

Railway provisions the application, search engine, and storage together. Private service discovery, generated credentials, persistent volumes, and a web health check are configured from the first deployment.

## How to deploy RAGFlow on Railway and cite your first PDF

1. Select **Deploy Now** and create a fresh Railway project. Wait for the `ragflow` service health check at `/api/v1/system/ping`.
2. Connect to the web UI through Railway SSH port forwarding. Follow the setup guide to create the first user over the private connection. Serve the web UI over HTTPS by adding a domain to `ragflow` on port 80 when needed.
3. Configure a chat model and an embedding model, create a dataset, and upload a small text-based PDF. Run parsing and wait for its chunks to appear.
4. Open a chat linked to that dataset, ask a question answered by the PDF, and open the citation to verify the passage.

The Railway smoke test started all seven services, indexed the bundled synthetic PDF in Infinity, produced an answer with a citation to that PDF, and retrieved the same document after the services restarted. Use the sample PDF and expected answer in the [public setup and test guide](https://github.com/XavTo/ragflow-infinity-railway).

## Troubleshooting a RAGFlow deployment on Railway

| Symptom | What to check |
| --- | --- |
| RAGFlow is still starting | Wait for the six dependencies and check the `ragflow` deployment logs for a dependency timeout. The web health check is `/api/v1/system/ping`. |
| The web interface has no public URL | Open it over an SSH tunnel, or generate a Railway domain for the `ragflow` service on port `80` when you want browser access over HTTPS. |
| A chat cannot find the test PDF | Check that parsing finished, the dataset has text chunks, the chat is linked to that dataset, and retrieval uses the embedding model used to index it. |

## Frequently asked questions

### Which document engine does this template use?

Infinity 0.7.5 (`x64-v3`) is preconfigured through `DOC_ENGINE=infinity`. It stores the document index and supports both full-text and vector retrieval. The application version is RAGFlow 1.1.0.

### Does RAGFlow need a GPU or a model provider?

The included services run on CPU. Supply an embedding model for indexing and retrieval and a chat model for answers. Use a provider supported by RAGFlow or a compatible endpoint you operate separately. Document size, parsing concurrency, and model usage affect resource consumption.

### What persists after restart?

Separate volumes hold uploaded files, the Infinity index, MySQL metadata, ClickHouse data, the cache, the message queue, and RAGFlow logs. Preserve the volumes and generated keys across redeployments. Use a separate project with empty volumes for a fresh installation.

### How much does it cost to run RAGFlow on Railway?

Budget for the Railway plan and actual resource usage across the seven services. CPU, memory, volumes, and network egress contribute to the bill. Model usage can be billed separately by your chat and embedding providers. Check [Railway pricing](https://docs.railway.com/pricing) and measure a representative document workload before sizing the deployment.
