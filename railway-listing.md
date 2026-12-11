# Deploy and Host RAGFlow 1.1.0 with Infinity on Railway

Deploy **RAGFlow 1.1.0 with Infinity 0.7.5 on Railway** to build a searchable PDF knowledge base and chat with documents. RAGFlow parses your files and cites the source passages in answers. Infinity provides full-text and vector search on x86-64 CPUs. The template creates a fresh project with seven services, seven persistent volumes, and generated credentials. Bring a chat model and an embedding model.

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

## First PDF with citations

1. Select **Deploy Now** and create a fresh Railway project. Wait for the `ragflow` service health check at `/api/v1/system/ping`.
2. Connect to the web UI through Railway SSH port forwarding. Follow the setup guide to create the first user over the private connection. Serve the web UI over HTTPS by adding a domain to `ragflow` on port 80 when needed.
3. Configure a chat model and an embedding model, create a dataset, and upload a small text-based PDF. Run parsing and wait for its chunks to appear.
4. Open a chat linked to that dataset, ask a question answered by the PDF, and open the citation to verify the passage.

The Railway smoke test started all seven services, indexed the bundled synthetic PDF in Infinity, produced an answer with a citation to that PDF, and retrieved the same document after the services restarted. Use the sample PDF and expected answer in the [public setup and test guide](https://github.com/XavTo/ragflow-infinity-railway).

## Frequently asked questions

### Which document engine does this template use?

Infinity 0.7.5 (`x64-v3`) is preconfigured through `DOC_ENGINE=infinity`. It stores the document index and supports both full-text and vector retrieval. The application version is RAGFlow 1.1.0.

### Does RAGFlow need a GPU or a model provider?

The included services run on CPU. Supply an embedding model for indexing and retrieval and a chat model for answers. Use a provider supported by RAGFlow or a compatible endpoint you operate separately. Document size, parsing concurrency, and model usage affect resource consumption.

### What persists after restart?

Separate volumes hold uploaded files, the Infinity index, MySQL metadata, ClickHouse data, the cache, the message queue, and RAGFlow logs. Preserve the volumes and generated keys across redeployments. Use a separate project with empty volumes for a fresh installation.
