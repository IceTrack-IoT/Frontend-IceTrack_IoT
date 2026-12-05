# Administration - REST endpoints

Read-only view of the whole platform for the administrator (`ADMIN_ROLE`). The context owns no data: it reads
the published facades of IAM, Profiles, Assets, Device Management, Monitoring and Service Requests. The
administrator never changes an owner's operation from here; it suspends accounts through
[`/api/v1/admin/accounts`](../iam/endpoints.md) and sends general notices through
[`/api/v1/admin/technician-broadcasts`](../notifications/endpoints.md).

## `GET /api/v1/admin/summary`

**Counts of the whole platform** - Owners, technicians, suspended accounts, sites, units (and how many report), paired boards, active and critical alerts, requests and open requests.

| Field | Value |
|---|---|
| Bounded context | Administration |
| Controller | `src/main/java/pe/edu/upc/ice/track/platform/administration/interfaces/rest/SupervisionController.java` - method `getSummary` |
| Authentication / authorization | ADMIN_ROLE |
| Headers | `Accept: application/json`, `Content-Type: application/json`, `Authorization: Bearer <access token>` |
| Path parameters | none |
| Query parameters | none |
| Request body | none |
| Declared statuses / responses | `200` - `PlatformSummaryResource`<br>`401` - Missing or invalid JWT<br>`403` - Caller is not the administrator |
| Application flow | controller -> `supervisionQueryService` |

## `GET /api/v1/admin/equipment`

**Every unit of the platform** - Every unit by name with its site, owner, last reading, range and number of active alerts.

| Field | Value |
|---|---|
| Bounded context | Administration |
| Controller | `src/main/java/pe/edu/upc/ice/track/platform/administration/interfaces/rest/SupervisionController.java` - method `getEquipment` |
| Authentication / authorization | ADMIN_ROLE |
| Headers | `Accept: application/json`, `Content-Type: application/json`, `Authorization: Bearer <access token>` |
| Path parameters | none |
| Query parameters | `search` (unit, site or owner name), optional |
| Request body | none |
| Declared statuses / responses | `200` - array of `SupervisedEquipmentResource`<br>`401`<br>`403` |
| Application flow | controller -> `supervisionQueryService` |

## `GET /api/v1/admin/alerts`

**Every active alert of the platform** - Every OPEN or ACKNOWLEDGED alert, most recently opened first, with its unit, site and owner.

| Field | Value |
|---|---|
| Bounded context | Administration |
| Controller | `src/main/java/pe/edu/upc/ice/track/platform/administration/interfaces/rest/SupervisionController.java` - method `getAlerts` |
| Authentication / authorization | ADMIN_ROLE |
| Headers | `Accept: application/json`, `Content-Type: application/json`, `Authorization: Bearer <access token>` |
| Path parameters | none |
| Query parameters | none |
| Request body | none |
| Declared statuses / responses | `200` - array of `SupervisedAlertResource`<br>`401`<br>`403` |
| Application flow | controller -> `supervisionQueryService` |

## `GET /api/v1/admin/service-requests`

**Every request of the platform** - One page of every request, newest first, with its unit, owner and technician.

| Field | Value |
|---|---|
| Bounded context | Administration |
| Controller | `src/main/java/pe/edu/upc/ice/track/platform/administration/interfaces/rest/SupervisionController.java` - method `getServiceRequests` |
| Authentication / authorization | ADMIN_ROLE |
| Headers | `Accept: application/json`, `Content-Type: application/json`, `Authorization: Bearer <access token>` |
| Path parameters | none |
| Query parameters | `status` (comma-separated), `page` (default 0), `size` (1-100, default 20) |
| Request body | none |
| Declared statuses / responses | `200` - `PagedSupervisedServiceRequestResource`<br>`400` - VALIDATION_ERROR<br>`401`<br>`403` |
| Application flow | controller -> `supervisionQueryService` |
