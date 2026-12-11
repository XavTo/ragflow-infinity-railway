# Deploy RAGFlow 1.1.0 with Infinity on Railway

Self-host **RAGFlow 1.1.0** with **Infinity 0.7.5** for PDF search and chat with source citations. The Railway template starts a fresh CPU-based deployment with seven services, seven persistent volumes, and generated credentials. Infinity handles full-text and vector search. Bring a chat model and an embedding model.

[Railway Marketplace listing](https://railway.com/deploy/ragflow-110-with-infinity) · [Guide en français](#installer-ragflow-avec-infinity-sur-railway)

## Deploy on Railway

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template/ragflow-110-with-infinity?utm_medium=integration&utm_source=button&utm_campaign=ragflow-infinity)

1. Deploy into a new Railway project and wait for `ragflow` to pass `/api/v1/system/ping`.
2. Connect privately with [Railway SSH port forwarding](#accès-et-vérifications-du-projet) and create the first user. If you need a public web interface, expose only port 80 on `ragflow`. The admin API stays private and self-registration defaults to disabled.
3. Configure chat and embedding models, import [`recette.pdf`](recette.pdf) into a dataset, and run parsing. Connect a chat to that dataset and ask for the Verveine test code. The expected answer is `VERVEINE-417`, with a citation to the PDF.

### Stack and compatibility

| Service | Purpose |
| --- | --- |
| RAGFlow 1.1.0 | Web UI, PDF parsing, ingestion, and retrieval-augmented chat |
| Infinity 0.7.5 | Persistent full-text and vector index on Linux x86-64-v3 |
| MySQL | Application metadata |
| Silo | S3-compatible document storage configured as the `minio` service |
| Kvrocks | Redis-compatible cache |
| NATS JetStream | Ingestion messaging |
| ClickHouse | Analytics |

The seven base images are pinned by digest. The [Railway smoke test](#recette-fonctionnelle-et-persistance) verified startup, PDF indexing, a cited answer, and document retrieval after restart. Indexing and model costs depend on the workload and provider.

## Installer RAGFlow avec Infinity sur Railway

Sources officielles au commit [`43ee1ef65c11`](https://github.com/infiniflow/ragflow/commit/43ee1ef65c11b15f6979c7a487fed7cc47a3da98). Les sept images de base sont verrouillées par tag et par digest pour Linux amd64. Le démarrage attend jusqu’à cinq minutes que les six ports privés acceptent les connexions.

Le template déploie une installation neuve avec des secrets et des volumes dédiés. Ajoutez vos modèles de chat et d’embeddings dans l’interface RAGFlow. Connectez-vous par tunnel SSH, ou ajoutez un domaine HTTPS au seul service `ragflow` sur le port 80. Gardez les bases, le stockage, le cache et l’API d’administration privés.

## Essai local privé

Prévoir Linux amd64 compatible x86-64-v3 pour Infinity, Docker Compose v2, OpenSSL et les droits Docker. Le projet amont recommande pour commencer 4 cœurs, 16 Go de RAM et 50 Go libres. Le fichier Infinity conserve le tampon amont de 8 Go et le quota d’index en mémoire de 1 Go. Ce sont des paramètres, pas une mesure de consommation. Vérifier la limite de fichiers ouverts de l’hôte et du conteneur Infinity (500000 dans le Compose amont).

Depuis ce dossier, exécuter une seule fois `./init-env.sh`. Huit secrets indépendants sont créés dans .env en mode privé. Conserver ce fichier avec la sauvegarde. Choisir un nom de projet Compose neuf et le garder pour toute la recette.

    export COMPOSE_PROJECT_NAME=verveine110essai01
    docker compose config --quiet
    docker compose up -d --build
    docker compose ps
    docker compose logs --tail 100 ragflow

Ouvrir http://127.0.0.1:18110 et vérifier que /api/v1/system/ping répond. Le Nginx refuse /api/v1/admin avec HTTP 404. L’API admin écoute sur 127.0.0.1:9381 dans le conteneur. Le superutilisateur initial est admin@ragflow.io, avec la valeur ADMIN du fichier .env pour l’administration. Une modification ultérieure de cette variable ne réinitialise pas le mot de passe.

Pour créer un premier utilisateur de recette, définir temporairement ENABLE_REGISTER à 1 sur ragflow, recréer ce seul service, créer le compte via le navigateur local, puis remettre ENABLE_REGISTER à 0 et recréer le service. Conserver ce compte ordinaire pour la suite.

## Configuration du template Railway

Pour un déploiement standard, utilisez le bouton ci-dessus. Pour configurer votre propre projet ou adapter la pile, utilisez la configuration IaC et les sept Dockerfiles, ou reportez les réglages de `railway-template.yaml` dans le compositeur Railway.

### Projet de recette avec Railway IaC

1. Créer un **nouveau projet Railway vide**. Renseigner `XavTo/ragflow-infinity-railway` comme source, ou votre propre fork, et l’UUID du nouveau projet dans `.railway/railway.ts`. Le SDK génère huit secrets scellés au premier apply. Conserver les volumes et ces secrets entre deux essais, en particulier la clé de chiffrement des connecteurs.
2. Depuis le dépôt local, utiliser Node.js 22 ou plus récent, lancer `npm ci`, puis vérifier avec un CLI Railway à jour (5.42.1 minimum).

       railway config plan --project NOUVEL_UUID --environment NOUVEL_ENVIRONNEMENT

3. Le plan doit ajouter les sept services et leurs sept volumes, sans suppression. Vérifier la région, la capacité du plan, les quotas et l’absence de domaine public ou de proxy TCP. Une fois l’essai autorisé et le plan vérifié, appliquer avec `railway config apply --project NOUVEL_UUID --environment NOUVEL_ENVIRONNEMENT`. Ne pas utiliser d’option autorisant des suppressions.
4. Si l’essai aboutit, utiliser Settings > Generate Template from Project sur **ce nouveau projet**. Dans le compositeur, vérifier les sources, les volumes, les références privées et la présence des générateurs secret() conformément à railway-template.yaml. Créer la fiche personnelle. La publication sur la marketplace est une opération distincte.

### Reproduire le template dans le compositeur

Dans Workspace Settings > Templates > New Template, créer les sept services indiqués dans railway-template.yaml. Sélectionner ce dépôt public ou votre fork pour chaque service et renseigner la racine `/nom-du-service`. Les commandes par défaut figurent dans les Dockerfiles. Reporter les variables, monter chaque volume et garder une réplique par service. Laisser tous les domaines et proxies TCP désactivés. Pour ragflow, utiliser le chemin de santé /api/v1/system/ping, le port 80 et un délai de 420 s. Les fonctions secret() sont résolues par le compositeur au déploiement.

### Accès et vérifications du projet

Le réseau privé Railway doit fournir des enregistrements A pour ces services liés à IPv4. Vérifier la résolution et les journaux de démarrage. Infinity demande un processeur x86-64-v3. Contrôler sa limite de fichiers ouverts (`ulimit -n`) sur Railway. Si le démarrage échoue sur cette limite, chercher une solution dans le projet de recette avant de partager le template.

Pour la recette, ouvrir un tunnel SSH vers le port 80 après avoir enregistré une clé SSH auprès de Railway. Dans la palette du nouveau service ragflow, copier le **Service Instance ID**. Avec OpenSSH local, exécuter la commande ci-dessous en remplaçant SERVICE_INSTANCE_ID.

    ssh -N -L 127.0.0.1:18110:127.0.0.1:80 SERVICE_INSTANCE_ID@ssh.railway.com

Ouvrir http://127.0.0.1:18110. Confirmer le HTTP 200 sur /api/v1/system/ping et le HTTP 404 sur /api/v1/admin, /api/v1/admin/ping et /api/v1/admin/users. Consulter les journaux du serveur Go pour les migrations, le bootstrap et la connexion de l’ingesteur. Avec Railway SSH, l’administration reste joignable depuis l’intérieur du nouveau conteneur à http://127.0.0.1:9381. Pour créer le compte de recette via le tunnel, activer temporairement ENABLE_REGISTER sur ragflow comme pour Docker local et le remettre à 0 après la création.

Le parseur et le worker tournent dans le processus Go. Pour la recette, configurer un fournisseur autorisé avec un modèle d’embeddings et un modèle de chat. Les documents ou fragments peuvent être transmis au fournisseur choisi. Conserver le même modèle d’embeddings entre l’indexation et la recherche.

### Périmètre et budget de recette proposé

Un nouveau projet privé temporaire, sept services, sept volumes de 5 Go maximum chacun, deux heures maximum sur un workspace compatible déjà abonné. Les limites proposées totalisent 8 vCPU et 24 Gio. Prévoir jusqu’à 2 Go de trafic sortant. En comptant les limites CPU, RAM et disque pendant deux heures et tout ce trafic, les tarifs Railway donnent environ 1,30 USD d’utilisation. Demander l’autorisation pour une enveloppe de 2 USD Railway, hors abonnement existant, et jusqu’à 1 USD chez le fournisseur de modèles approuvé. Vérifier les limites avant la mise en service et arrêter l’essai au bout de deux heures ou avant de dépasser l’enveloppe. Les volumes facturés subsistent tant que le projet ou les volumes existent. Prévoir le retrait du projet de recette et de ses seuls volumes synthétiques à la fin de l’essai.

## Recette fonctionnelle et persistance

La recette Railway a validé le démarrage des sept services, l’import du PDF synthétique, son indexation dans Infinity, une réponse citant le PDF et l’accès au même document après redémarrage. Pour reproduire la recette, suivre les étapes ci-dessous.

Créer une collection vide « Verveine », sélectionner son modèle d’embeddings, importer recette.pdf et lancer l’analyse. Attendre la réussite de la tâche et vérifier qu’au moins un fragment contient VERVEINE-417. Créer un assistant relié uniquement à cette collection, activer les citations et demander « Quel est le code de recette du projet Verveine ? ». Exiger VERVEINE-417 et ouvrir la citation pour vérifier le texte et le nom du PDF. Conserver les identifiants du document et de la collection.

En local, exécuter `docker compose down` puis `docker compose up -d` dans le même projet avec les mêmes secrets (ne jamais ajouter -v). Sur Railway, redémarrer uniquement les sept nouveaux services en conservant les volumes. Après reconnexion, rouvrir le PDF, vérifier les mêmes identifiants et fragments, puis poser la question dans un nouveau chat sans réimporter. Sauvegarder séparément les volumes et les secrets avant toute opération de maintenance. Une persistance après redémarrage ne constitue pas un test de restauration.

## Mesure comparable

Sur deux installations neuves isolées ayant mêmes ressources, modèles, paramètres de parsing, concurrence, PDF et conditions de cache, attendre cinq minutes de stabilité. Échantillonner chaque seconde la mémoire de tous les conteneurs du projet, avec leurs horodatages. Par exemple, répéter docker stats --no-stream sur les identifiants retournés par docker compose ps -q. Sur Railway exporter la même métrique par service à une granularité commune et consigner celle-ci. Rapporter la médiane au repos et le maximum pendant l’indexation pour le seul conteneur ragflow, puis pour la somme de tous les services de chaque installation à chaque instant. Éviter d’additionner les maxima individuels. Préciser si la mesure inclut le cache et les modèles locaux. Un PDF d’une page teste le parcours ; pour comparer les pics, répéter avec un corpus fixe représentatif. Lors de la recette Railway, la RAM médiane au repos avant chargement des modèles était de 0,351 Go pour RAGFlow et 2,265 Go pour les sept services. Le pic d’indexation et la comparaison avec une autre version restent à mesurer.

## Références

- https://github.com/infiniflow/ragflow/tree/v1.1.0/docker
- https://docs.railway.com/templates/create
- https://docs.railway.com/infrastructure-as-code
- https://docs.railway.com/cli/ssh
- https://docs.railway.com/pricing/plans
