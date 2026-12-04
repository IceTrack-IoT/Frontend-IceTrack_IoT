# Profiles

Package `pe.edu.upc.ice.track.platform.profiles`. API: [../api/profiles/endpoints.md](../api/profiles/endpoints.md), contracts: [../api/profiles/contracts.md](../api/profiles/contracts.md).

## Responsibilities

Owner and technician profiles (contact data, RUC, speciality, certification), per-account dashboard configuration (cards, default site, default temperature range), and the technician statistics read model (`completed_services`, `average_rating`).

## Package organization (actual)

```text
profiles/
  application/commandservices   DashboardConfigCommandService, OwnerCommandService, TechnicianCommandService
  application/queryservices     DashboardConfigQueryService, OwnerQueryService, TechnicianQueryService
  application/internal/eventhandlers  OwnerCreatedEventHandler, TechnicianCreatedEventHandler, TechnicianMetricsProjector
  application/internal/outboundservices/acl   ExternalIamService -> IamContextFacade; ExternalServiceRequestService -> ServiceRequestContextFacade
  domain/model/aggregates   Profile (base), OwnerProfile, TechnicianProfile, DashboardConfig
  domain/model/entities     DashboardCard
  domain/model/valueobjects EmailAddress, PersonName, Phone, Ruc, Speciality, StreetAddress, TemperatureRange, CardType, CardLayoutItem
  domain/model/readmodels, factories, events (OwnerCreatedEvent, TechnicianCreatedEvent)
  infrastructure/persistence/jpa (adapters, assemblers, converters, embeddables, entities, repositories)
  interfaces/acl/ProfilesContextFacade
  interfaces/events   OwnerCreatedIntegrationEvent, TechnicianCreatedIntegrationEvent
  interfaces/rest     OwnerProfilesController, TechnicianProfilesController, DashboardConfigsController, authorization/ProfileAccessEvaluator + ProfileView
```

## Domain rules visible through the API

- RUC is an 11-digit number (`Ruc` value object; violation is `400 VALIDATION_ERROR` with the English domain message).
- Certification number: 3 to 50 letters, digits, `-`, `.` or `/`, starting with a letter or digit (`@Pattern` on `UpdateTechnicianResource`, message `must be 3 to 50 letters, digits, '-', '.' or '/', starting with a letter or digit`).
- A street number is optional; `street`, `city`, `postal_code`, `country` are required (`StreetAddress`).
- Email belongs to the platform account/profile and cannot be changed through `PUT` owner/technician.
- Address: `OwnerProfileResource` answers the composed `address` and its parts (`street`, `number`, `city`, `postal_code`, `country`), built from the same `StreetAddress` value object an update validates. `number` is optional.
- Versions: `Profile.version` (owner and technician profiles, one `@Version` on the root entity) and `DashboardConfig.version` (bumped by a forced increment on every save, because card changes live in child rows). `PUT /profiles/owners/{id}`, the dashboard layout, defaults and visibility endpoints check `If-Match` through `VersionPrecondition`.
- `/me` reads: `GET /profiles/owners/me` (`OWNER_ROLE`) and `GET /profiles/dashboard-configs/me` resolve the caller from the token through `ProfileAccessEvaluator.resolveOwnerProfile` and `resolveAccountId`, so no account identifier is threaded through the client.
- Session bootstrap: `GET /api/v1/me/context` (`SessionContextController`, `SessionContextQueryServiceImpl`) reads the account through `ExternalIamService.fetchAccountByUsername` (`IamContextFacade`), the profile and dashboard configuration from this context, and for an owner the site and unit counts through `ExternalAssetsService` (`AssetContextFacade.countSitesByOwner`, `countEquipmentByOwner`). It returns `Cache-Control: no-store` and never a token.
- A dashboard has exactly the four cards `MONITORED_EQUIPMENT`, `OPEN_ALERTS`, `ACTIVE_ORDERS`, `EQUIPMENT_STATUS` with positions 1 to N without gaps or repeats; an account has at most one configuration.

## Authorization model (`ProfileAccessEvaluator`)

`ProfileView` decides what a caller sees of someone else's profile: `FULL` (own profile), `CONTACT` (email and phone), `PUBLIC` (name, speciality, certification), `NAME_ONLY` (the name), `NONE` (answered as `404`). Owner profile of another owner is never visible. An owner sees a technician's contact only during an active engagement. A technician sees an owner's name, email and phone during an active engagement and keeps them once it completed a request of the owner (a rejected or canceled request does not count); of any other owner it sees the name only. `PUT` methods use `isOwnerSelf` / `isTechnicianSelf`; dashboard endpoints use `isAccountSelf(userId)`.

## Internal data flow, `GET /api/v1/profiles/technicians/{technicianId}/public`

`TechnicianProfilesController.getTechnicianPublicProfile` (owner only) -> `TechnicianQueryService.handle(GetTechnicianByIdQuery)` -> `TechnicianQueryService.handle(GetTechnicianMetricsQuery)` -> `TechnicianPublicProfileResourceFromEntityAssembler` -> `TechnicianPublicProfileResource` (`average_rating` null and `rating_available` false until the first review). Metrics are written asynchronously by `TechnicianMetricsProjector`, which listens to `ServiceRequestCompletedIntegrationEvent`, `ReviewSubmittedIntegrationEvent` and `ReviewUpdatedIntegrationEvent` (outbox events from service.request).

## Directories

- `GET /api/v1/profiles/technicians/public` (owners) and `GET /api/v1/profiles/owners/directory` (technicians) search the profile's `search_text` column: the name, and for a technician the speciality and certification number, in lower case and without diacritics (`SearchTerm.normalize`). It is written on every save; `ProfileSearchTextBackfill` fills it in at start-up for profiles stored before the column existed, without touching their `version`. Hibernate creates the column (`ddl-auto: update`); no manual migration.
- The technician directory is searched, filtered (speciality, minimum rating, `served_me`), ordered and paged by one query that joins `technician_metrics_projection` by identifier. `served_me` comes from `ServiceRequestContextFacade.fetchTechnicianIdsThatCompletedForOwner`.
- The owner directory reads the technician's work from `ServiceRequestContextFacade.fetchOwnerEngagementsOfTechnician` (requests assigned to it or completed by it, grouped by owner) and the sites from `AssetContextFacade.fetchSiteSummaries`. Those owners come first, the most recently engaged first, and are searched in memory by name and by the name and address of the sites the technician worked at. The other owners matching `search` follow, by name, from the database, with their name only; without `search` they are not listed.
- `search` holds 2 to 100 characters. Both directories share `DirectorySearchRateLimiter`: 60 reads per minute per caller, in memory per instance; past it `429 TOO_MANY_REQUESTS` with `Retry-After: 60`.

## Interfaces

Controllers: `OwnerProfilesController` (6), `TechnicianProfilesController` (6), `DashboardConfigsController` (7). Note the technician list masks email/phone/address (`null`) unless the technician is actively assigned to the caller's requests. `GET /api/v1/profiles/owners` returns **only the caller's own** owner profile as a one-element list (or empty).

## Dependencies

Outbound: `ExternalIamService` (`fetchUserIdByUsername`, `existsUserById`), `ExternalServiceRequestService` (`hasActiveEngagementBetween`, `hasWorkedTogether`, `fetchEngagementsOfTechnician`, `fetchTechnicianIdsWhoServed`), `ExternalAssetsService` (`countSites`, `countEquipment`, `fetchWorkedSites`). Inbound: `ProfilesContextFacade` called by iam (registration, email lookup) and by assets, device, monitoring, notifications, reporting, service.request (resolving owner/technician profile ids).
