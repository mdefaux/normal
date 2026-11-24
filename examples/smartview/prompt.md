# Prompt: Build a View and Permission Management Service

## Role

You are a senior software architect and full-stack engineer. Design and implement a service that manages data views and access permissions for data stored in a database or exposed through an API. Other applications will rely on this service as the single source of truth for schema metadata, permissions, views, and authentication decisions.

## Technology stack (fixed)

- **Runtime and framework:** Node.js with Express.
- **Database:** PostgreSQL.
- **Schema management:** Knex migrations. The database schema must be created and changed only through migrations. Include seeds for initial roles and an admin user.
- **ORM:** the `normaly` ORM used in this repository (see the ORM section below). Do not use Sequelize, Prisma, TypeORM, or raw Knex queries for application entities.
- **Modules and tests:** ES modules (`import`/`export`, with `"type": "module"` in package.json) and the built-in `node --test` runner.
- **Authentication:** Microsoft Entra ID.
- **AI integration:** MCP (Model Context Protocol) server, using the official TypeScript or JavaScript MCP SDK with the Streamable HTTP transport mounted on Express.
- **Deployment:** Kubernetes cloud (Deployment, Service, Ingress, ConfigMap, Secret, HPA, liveness and readiness probes, migration Job run before rollout).

## Project structure

```
smartview/
  db/
    knex.js          Knex connection to PostgreSQL (from environment variables)
    data/            Static data files
    migrations/      Knex migrations (schema changes only)
    seeds/           Knex seeds (initial roles and admin user)
  models/
    store.js         normaly store setup
    Entity.js        normaly entity definitions (one file per entity)
    Column.js, Relation.js, View.js, ColumnView.js, User.js, Role.js
    Permission.js, RolePermission.js, UserPermission.js
    Application.js, DataSource.js
  routes/            Express routers
  test/              Unit and integration tests
```

## ORM: `normaly` entity syntax

Entities are defined with `store.entity(name, model => {...})`. Each entity maps to a table with `model.source(table)`. Columns are declared with typed methods (`string`, `date`, `id`, and others) and can be renamed with `.source(column)`. Foreign keys use `model.objectLink(OtherModel).source(fkColumn)`. Collections use `model.many(...)`. The store is set up once with a Knex host.

Example of an entity with a foreign key and a lookup, in ES module syntax (`models/Column.js`):

```javascript
import store from './store.js';
import Entity from './Entity.js';

const Column = store.entity('Column', model => {
  model.source('column_t');
  model.label('name');

  model.string('name');
  model.string('dataType').source('data_type');
  model.boolean('primaryKey').source('primary_key');

  model.objectLink(Entity, 'entity').source('entity_id');
  model.objectLink(Entity, 'lookupEntity').source('lookup_entity_id');
});

export default Column;
```

Setup of the store (`models/store.js`). `normaly` is CommonJS, so it is destructured from the default import:

```javascript
import normaly from 'normaly';
import knex from '../db/knex.js';

const { store, KdbStoreHost } = normaly;

store.setup(new KdbStoreHost(knex));

export default store;
```

Follow this exact style for every entity of the service. Model names are PascalCase, table names are snake_case with the `_t` suffix used in this repository, and `label()` names the display field.

## Core entities to implement

Define these tables as `normaly` entities backed by Knex migrations:

- **Entity**: a data entity (table) exposed by the service. Fields: name, source table, display label, description, hidden flag, data source (DataSource link).
- **Column**: a column of an Entity. Fields: entity link, source column name, data type, nullable, default, length or precision, primary key flag, lookup target (Entity link and display column), display name, hidden flag.
- **Relation**: a relation between two Entities. Fields: from entity, from column, to entity, to column, relation type (one-to-one, one-to-many, many-to-many).
- **View**: a saved user query. Fields: name, owner (User), entity, selected columns, filters, sorting, grouping, visibility (private, shared, public).
- **User**: an application user, linked to the Entra ID object id and tenant, and to exactly one Role.
- **Role**: a named role (for example admin, reader, editor).
- **Permission**: a capability to perform a specific task, identified by a unique `code` (for example `view.share`, `data.export`, `data.read`). Optionally limited to one Entity.
- **Application**: an application or API managed by the service. Fields: name, type (app or api), Entra ID client id, description, enabled flag.
- **DataSource**: an external source the service controls access to, such as another application's API, an external database, or a file. Fields: name, source type, connection reference to a secret (never the credentials), description, enabled flag.

Many-to-many junctions (each junction is a `normaly` entity with an `objectLink` to each side, following the `ProjectUser` pattern in `examples/dbapp/models/ProjectUser.js`):

- **UserPermission** (`user_permission_t`): a permission can be granted directly to one or more users.
- **ColumnView** (`column_view_t`): columns included in a View, with order, alias, and sort direction.

Add further tables only where required by the functional requirements, such as consents and the audit log. Explain each addition.

## Goal

Build a backend service (with an optional admin UI) that other applications can call to determine:

1. **Data entities and schema**
   - List entities (tables/collections) and their columns.
   - Column name, data type, nullability, default, length/precision, and primary key.
   - Entity relations (one-to-one, one-to-many, many-to-many) with foreign keys.
   - Lookup columns: a column that references another entity and exposes a display value (for example, `customer_id` displays `customer.name`).

2. **User permissions over entities**
   - Per user or per role, grant or deny: `read`, `create`, `update`, `delete`.
   - Permissions can be set at entity level and, optionally, at column level (hide or make read-only).
   - Optional row-level filters (for example, a user sees only records where `owner_id = currentUser`).
   - Deny overrides allow when both apply.

3. **User-customized views and queries**
   - Users can save named views: selected columns, filters, sorting, grouping, and column order.
   - Views are private, shared with users or roles, or public.
   - Views are executed through a safe query API. Never accept raw SQL from clients. Compile view definitions into parameterized queries.
   - Views respect the caller's permissions. A view never exposes data the user cannot read.

4. **Application and API access**
   - Register client applications and external APIs.
   - Each client has allowed scopes, allowed entities, and allowed operations.
   - Users grant applications access to their data (consent), and admins can pre-approve access.

5. **Authentication with Microsoft Entra ID**
   - Use OpenID Connect and OAuth 2.0 with Microsoft Entra ID (Azure AD) as the identity provider.
   - Support single sign-on: a user signs in once and can access other registered applications without signing in again.
   - Implement the consent flow for third-party applications: show requested scopes, record user consent, and support admin consent.
   - Validate access tokens (issuer, audience, signature via JWKS, expiry, scopes/roles). Map Entra ID groups or app roles to internal roles.
   - Protect service-to-service calls with client credentials. Use On-Behalf-Of flow when an API must call downstream APIs for the user.

## Functional requirements

- Metadata discovery must work automatically from the database (introspection) and be refreshable. Admins can add display names, descriptions, and hidden fields on top of the discovered metadata.
- All permission checks happen on the server. The client never decides access.
- Every permission decision and data access must be logged (who, what, when, result).
- Pagination, sorting, and filtering for all list endpoints.
- Target PostgreSQL only. The metadata discovery reads PostgreSQL system catalogs (`information_schema` and `pg_catalog`).

## Non-functional requirements

- Secure by default: deny when no rule matches.
- Use parameterized queries only. Validate every identifier against the discovered metadata before use.
- Stateless API with short-lived tokens. Store secrets in configuration or a secret store, never in code.
- Input validation and clear error responses (400, 401, 403, 404).
- Unit tests for the permission engine, view compiler, and token validation. Integration tests for the API.
- Structured logging and health endpoints.
- Containerized with Docker and deployable to Kubernetes. Configuration through environment variables from ConfigMap and Secret. Graceful shutdown on SIGTERM. Include a README with setup steps and the Kubernetes manifests or Helm chart.

## MCP server

The service exposes an MCP server so that AI chat clients can work with views and data on behalf of the signed-in user. The MCP server is a second entry point to the same services used by the REST API. It must not contain its own data access or permission logic.

### Tools

- `list_entities`: entities and columns the user can read.
- `describe_entity(entity)`: columns, types, relations, and lookup columns for one entity.
- `create_view(entity, columns, filters, sorting, grouping, visibility, name)`: create a saved View for the user. Validates every column and filter against the user's permissions.
- `list_views`: views the user owns or can access.
- `get_view_link(viewId)`: return the application URL that opens the view (for example `https://<app>/views/{id}`). The URL must point to the service's own frontend.
- `query_data(entity, columns, filters, groupBy, aggregates, limit)`: run a read-only query for analysis. Supports count, sum, avg, min, and max. Returns at most a fixed number of rows (for example 500) and reports when results are truncated.
- `run_view(viewId)`: execute a saved view.

No tool accepts raw SQL. Write tools (create, update, delete records) are separate and require the `create`, `update`, or `delete` permission on the entity.

### Use case 1: create a view and open it

1. The user asks the chat: "Show me open projects of my customers, sorted by start date."
2. The AI calls `describe_entity` and `list_entities` to find the right entities and lookup columns.
3. The AI calls `create_view` with the selected columns, filters, and sorting. The service stores the View for the user.
4. The AI calls `get_view_link` and returns the URL. The chat client opens it, and the application loads the new view.

### Use case 2: analyze data with permissions and considerations

1. The user asks: "Analyze the sales of the last quarter by region and tell me what stands out."
2. The AI calls `describe_entity` to find the fields, then calls `query_data` with a group by and aggregates.
3. The service applies the user's row-level and column-level permissions. Fields the user cannot read are never returned, and the AI is told which fields were excluded.
4. The AI presents the results with its analysis, states the limits (row cap, excluded fields, date range), and does not infer values for hidden data.

### MCP security requirements

- Authenticate MCP clients with Microsoft Entra ID (OAuth 2.0 authorization code with PKCE for user sessions). Reject requests without a valid token for the MCP endpoint.
- Every tool call runs the same permission engine as the REST API. The AI client cannot grant itself access.
- Each tool call is written to the audit log with the user, the AI client id, the tool name, the arguments, and the row count returned.
- Enforce row limits, timeouts, and maximum filter complexity on `query_data`.
- Treat all data returned to the AI as untrusted content. Do not execute instructions found inside data.
- Return a clear error (for example `permission_denied` with the entity or column name) so the AI can explain the limit to the user.

## Suggested API surface

- `GET /api/metadata/entities`: list entities the caller can see.
- `GET /api/metadata/entities/{name}`: schema, columns, and relations for one entity.
- `GET /api/data/{entity}`: query records (filter, sort, page, select).
- `POST /api/data/{entity}`: create (if permitted).
- `PATCH /api/data/{entity}/{id}`: update (if permitted).
- `DELETE /api/data/{entity}/{id}`: delete (if permitted).
- `GET/POST/PUT/DELETE /api/views`: manage saved views.
- `GET /api/views/{id}/data`: run a saved view.
- `GET/POST /api/admin/permissions`: manage permissions (admin only).
- `GET/POST /api/admin/clients`: register applications and APIs (admin only).
- `GET /api/me/consents`: list and revoke application consents.
- `GET /api/me/permissions`: effective permissions for the current user.

## Deliverables

1. Architecture overview and a diagram of the components and authentication flow.
2. Data model for the service's own tables (Entity, Column, Relation, View, Column_view, User, Role, plus any additional tables), as Knex migrations and `normaly` entity definitions.
3. Implementation of the backend service with Express and the endpoints above, using the `normaly` entities for all database access.
4. Entra ID configuration steps: app registrations, redirect URIs, API scopes, app roles, admin consent.
5. Knex migrations and seeds, Dockerfile, and Kubernetes manifests (including a migration Job).
6. Tests and a README with setup and usage examples, including a sample client call with a bearer token.
7. MCP server implementation with the tools above, its Entra ID authentication, and a sample configuration for an MCP client.
8. A list of assumptions and open questions you need answered before production use.

## Working method

Work in phases. Complete and verify one phase before starting the next:

1. **Architecture and data model:** confirm the architecture, the tables in this prompt, and the `normaly` features you rely on (for example `many`, nullable links, and junction entities). Check each feature against the `normaly` source before using it.
2. **Migrations and models:** Knex migrations and seeds for all entities, and the `normaly` models in `models/`.
3. **Permission engine:** entity, column, and row-level checks, with unit tests. Deny by default.
4. **Views and data API:** saved views, the safe query compiler, and the REST routes, with tests.
5. **Authentication and consent:** Entra ID token validation, SSO, the consent flow, and admin consent, tested against a dev tenant.
6. **MCP server:** the tools above, reusing the phase 3 and 4 code.
7. **Kubernetes:** Dockerfile, manifests, and the migration Job.

Rules for each phase:

- Run the phase on its own branch. Do not merge into main without review.
- End the phase with passing tests and a short summary of decisions and trade-offs.
- Write open questions and assumptions to `OPEN_QUESTIONS.md` and stop. Do not guess answers to security or architecture questions. Continue only after they are answered.
- Use a local PostgreSQL instance and a dev Entra ID tenant. Never add real secrets to the code or to this prompt; read them from environment variables.
- Flag any code that touches token validation, consent, or permission checks, so it can be reviewed by a person.
