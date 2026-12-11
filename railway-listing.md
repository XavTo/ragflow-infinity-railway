# Deploy and Host RAGFlow 1.1.0 with Infinity on Railway

RAGFlow is an open-source retrieval-augmented generation (RAG) engine for document search and chat with source citations. Import PDFs, build a knowledge base, and ask questions in natural language. This template pairs RAGFlow 1.1.0 with Infinity 0.7.5 for full-text and vector search on x86-64 CPUs.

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
