# Backlog cross-reference

Source of the stories: `docs/product-backlog.md` (57 user stories, 33 technical stories, 10 NFRs). The backlog is **supplementary**: a story does not prove an endpoint exists, a backlog JSON example does not prove a resource shape, and a story does not define a status code. The "Evidence" columns come from the code. Statuses:

- **Implemented**: an endpoint and domain behavior matching the story exist.
- **Partial**: some of the story exists; the gap is stated.
- **Not implemented (backend)**: no code was found in this repository.
- **Outside this backend**: edge firmware/gateway, mobile/web UI, or marketing pages; nothing to find here. The cloud-side counterpart, if any, is stated.

Statuses come from source reading, last reviewed on 2026-12-04 for every row that was not fully implemented; the rows touched by an earlier remediation (US-01, US-18, US-19, US-42) were also exercised over HTTP against a locally running backend.

## User stories

| Story | Objective | Context | Endpoint(s) | Request resource -> response resource | Application service | Status |
|---|---|---|---|---|---|---|
| US-01 | Register by role | iam | `POST /authentication/sign-up/owner`, `/technician` | `SignUpOwnerResource` / `SignUpTechnicianResource` -> `UserResource` | `UserCommandService` | Implemented, including the password policy (8 to 64 characters, upper and lower case letter, digit) and the required `accepted_legal_version` (TS-34) |
| US-02 | Sign in | iam | `POST /authentication/sign-in/local` | `SignInWithLocalResource` -> `AuthenticatedUserResource` | `UserCommandService` | Implemented |
| US-03 | Register/update equipment | assets | `POST /assets/equipments`, `PUT /assets/equipments/{id}` | `RegisterEquipmentResource`, `UpdateEquipmentResource` -> `EquipmentResource` | `EquipmentCommandService` | Implemented |
| US-04 | Request maintenance or repair | service.request | `POST /service-requests` | `CreateServiceRequestResource` -> `ServiceRequestResource` | `ServiceRequestCommandService` | Implemented |
| US-05 | Track progress and history | service.request | `GET /service-requests/{id}` | -> `ServiceRequestResource` (`history`, `maintenance_windows`) | `ServiceRequestQueryService` | Implemented |
| US-06 | Cancel with reason | service.request | `PUT /service-requests/{id}/cancel` | `CancelServiceRequestResource` -> `ServiceRequestResource` | `ServiceRequestCommandService` | Implemented |
| US-07 | Update technician profile | profiles | `PUT /profiles/technicians/{id}` | `UpdateTechnicianResource` -> `TechnicianProfileResource` | `TechnicianCommandService` | Implemented |
| US-08 | View technician profile | profiles | `GET /profiles/technicians/{id}/public` | -> `TechnicianPublicProfileResource` (with `served_me`) | `TechnicianQueryService` | Implemented; the web opens it on its own route from the technician screen (US-58) |
| US-09 | Assign / reassign technician | service.request, profiles | `PUT /service-requests/{id}/assign`; candidates from `GET /profiles/technicians/public?search&speciality&min_rating&sort` | `AssignTechnicianResource` -> `ServiceRequestResource` | `ServiceRequestCommandService` | Implemented; the candidates are searched on the server, one page at a time |
| US-10 | Intervention history per unit | service.request | `GET /assets/equipments/{id}/interventions` | -> `InterventionResource[]` | `ServiceRequestQueryService` | Implemented |
| US-11 | Filter equipment by site/type/status | assets | `GET /assets/equipments?site_id&equipment_type&status&search` | -> `EquipmentResource[]` or `PagedEquipmentResource` | `EquipmentQueryService` | Implemented |
| US-12 | Review a completed service | service.request | `POST /reviews`, `PUT /reviews/{id}`, `GET /service-requests/{id}/review` | `SubmitReviewResource`, `UpdateReviewResource` -> `ReviewResource` | `ReviewCommandService` | Implemented |
| US-13 to US-17 | Landing page (value proposition, industries, features, mission, call to action) | none | none | none | none | Outside this backend (web UI) |
| US-18 | View equipment list and detail | assets | `GET /assets/equipments`, `GET /assets/equipments/{id}` | -> `EquipmentResource` | `EquipmentQueryService` | Implemented: `online`, `last_reading_at`, `last_known_temperature` follow every stored reading batch |
| US-19 | Real-time telemetry dashboard | monitoring | `GET /dashboard/summary`, `POST /telemetry/stream-ticket`, `GET /telemetry/stream` (SSE) | -> `DashboardSummaryResource`, `StreamTicketResource`, `ReadingRecordedStreamResource`, `AlertStatusChangedStreamResource` | `TelemetryStreamCommandService` | Implemented: totals come from the summary, live changes from the stream, recent reports from `GET /reports` |
| US-20 | Register and view sites | assets | `POST /assets/sites`, `GET /assets/sites`, `GET /assets/sites/{id}` | `RegisterSiteResource` -> `SiteResource` | `SiteCommandService` | Implemented |
| US-21 | View and filter service requests | service.request | `GET /service-requests?status&page&size` | -> `PagedServiceRequestResource` | `ServiceRequestQueryService` | Implemented |
| US-22 | Search and filter reports by name/type/status | reporting | `GET /reports?search&type&status&requested_from&requested_to&page&size` | -> `ReportResource[]` or a page of them | `ReportQueryService` | Partial: search ignores case but not accents |
| US-23 | Change interface language (en, es-419) | shared / notifications | `Accept-Language` | `ErrorResource.message`; `NotificationResource.message_key`, `message_params` | `ErrorResponseAssembler` | Partial: `en` and `es` are negotiated, but only the English `messages.properties` exists, so error messages are English. Clients localize notifications from `message_key` |
| US-24 | View/download a completed service report | reporting, service.request | `POST /reports` (`type: SERVICE_INTERVENTION`, `service_request_id` filter), `GET /reports/{id}/download-link` | `CreateReportResource` -> `ReportResource` | `ReportCommandService`, `ReportQueryService` | Partial: the document is generated on request, not automatically when the request is completed |
| US-25 | Dashboard metrics | monitoring | `GET /dashboard/summary` | -> `DashboardSummaryResource` (`site_count`, `devices.paired`, `alerts.open`, `service_requests.by_status`, `generated_at`) | none (query only) | Implemented |
| US-26 | ESP32 firmware to local gateway | none | none | none | none | Outside this backend (firmware) |
| US-27 | Historical and current telemetry | monitoring | `GET /telemetry/equipment/{id}?from&to` | -> `SensorReadingResource[]` | `SensorReadingQueryService` | Implemented (owner, and technician with an active assignment) |
| US-28 | Automatic alerts for sustained excursions | monitoring | `POST /telemetry/events` (edge) | `RecordEdgeEventResource` -> `EdgeEventResource` | `EdgeEventCommandService`, `SensorReadingCommandService` | Implemented: cloud records alerts reported by the gateway; detection itself is at the edge |
| US-29 | Interpret alert and generate corrective order | monitoring, service.request | `GET /alerts/{id}`, `POST /service-requests` | `CreateServiceRequestResource` (`source_alert_id`) | `AlertQueryService`, `ServiceRequestCommandService` | Implemented: the alert must belong to the same owner and unit; pre-filling the form is client-side |
| US-30 | Receive, accept or reject assignments | service.request, notifications | `PUT /service-requests/{id}/accept`, `/reject`, `GET /notifications` | `RejectServiceRequestResource` -> `ServiceRequestResource` | `ServiceRequestCommandService` | Implemented |
| US-31 | Offline intervention logging | service.request | `POST /interventions` (idempotent by `client_generated_id`) | `RegisterInterventionResource` -> `InterventionResource` | `ServiceRequestCommandService` | Implemented (backend side); offline queue is the mobile app's job. Photos are URL strings only |
| US-32 | Push alerts for thermal anomalies to technicians | notifications | `PUT /notifications/device-tokens` | `RegisterDeviceTokenResource` | `NotificationCommandService` | Implemented: a `CRITICAL` alert also notifies every technician with a `PENDING`, `ACCEPTED` or `IN_PROGRESS` request on the unit, naming the unit and its site (`site_name`); the push carries `equipment_id`, so the app opens the unit with its telemetry and active order |
| US-33 | Update status and view on-site telemetry | service.request, assets, monitoring | `PUT /service-requests/{id}/start`, `GET /assets/equipments/{id}`, `GET /telemetry/equipment/{id}` | `StartServiceRequestResource` | `ServiceRequestCommandService` | Implemented |
| US-34 | Google sign-in | iam | `POST /authentication/google/verify`, `/link`, `/complete-registration/*` | `SignInWithGoogleResource`, `LinkGoogleAccountResource`, `Complete*RegistrationResource` -> `AuthenticatedUserResource` | `UserCommandService` | Implemented |
| US-35 | Configure dashboard cards | profiles | `GET/POST /profiles/dashboard-configs...`, `PUT .../layout`, `PATCH .../visibility`, `PUT .../defaults`, `POST .../reset-defaults` | `UpdateDashboardLayoutResource`, `UpdateDashboardDefaultsResource` -> `DashboardConfigResource` | `DashboardConfigCommandService` | Implemented |
| US-36 | Configure temperature thresholds | assets | `PUT /assets/equipments/{id}/threshold` | `ChangeThresholdResource` -> `EquipmentResource` | `EquipmentCommandService` | Implemented |
| US-37 | Pair a device with equipment | device | `POST /devices` | `RegisterDeviceResource` -> `DeviceCredentialResource` | `DeviceCommandService` | Implemented |
| US-38 | Rotate or revoke device credentials | device | `POST /devices/{id}/rotate-api-key`, `PUT /devices/{id}/status`, `POST /devices/{id}/unpair` | `ChangeDeviceStatusResource` -> `DeviceCredentialResource` / `DeviceResource` | `DeviceCommandService` | Implemented |
| US-39 | Physical status signaling on the device | none | none | none | none | Outside this backend (firmware) |
| US-40 | Check local device status on-site | none | none | none | none | Outside this backend (gateway local API); the edge grant (`it_grt_...`) is issued here |
| US-41 | Alert lifecycle | monitoring | `PUT /alerts/{id}/acknowledge`, `/resolve`, `/dismiss` | `DismissAlertResource` -> `AlertResource` | `AlertCommandService` | Implemented |
| US-42 | Detect non-reporting equipment | monitoring | none (time-driven) | none | `EquipmentConnectivityCommandService`, `SensorReadingCommandService` | Done: silence rule, offline marking, `DEVICE_OFFLINE` raising (maintenance-aware, no duplicates) and recovery on the next reading, run every 60 s by `OfflineDetectionScheduler` on one instance at a time; `EquipmentResource.connectivity` evaluates the same rule at read time |
| US-43 | Notification center | notifications | `GET /notifications`, `/unread-count`, `/{id}`, `PUT .../read`, `PUT .../dismiss` | -> `PagedNotificationResource`, `NotificationResource`, `UnreadNotificationCountResource` | `NotificationQueryService`, `NotificationCommandService` | Implemented |
| US-44 | Role-targeted notifications | notifications | same | same | same | Partial: inbox is per recipient and critical alerts reach the owner and the technicians with an active order on the unit; no notification is sent when a request is accepted, started or completed |
| US-45 | Thermal excursion report with cold-chain metrics | reporting | `POST /reports` (`type: TEMPERATURE_EXCURSION`) | `CreateReportResource` -> `ReportResource` | `ReportCommandService` | Implemented (the KPI content of the file was not inspected) |
| US-46 | Mobile sign-in | iam | sign-in endpoints with `channel: MOBILE` | same as US-02, US-34 | `UserCommandService` | Implemented |
| US-47 | View site location and navigate | assets | `GET /assets/sites/{id}` | -> `SiteResource` (`location`, `navigation_url`) | `SiteQueryService` | Implemented (map rendering is the app's job) |
| US-48 | Toggle maintenance mode from mobile | monitoring | `POST /telemetry/events` (`MAINTENANCE_WINDOW_STARTED/ENDED`, origin `APP`) from the gateway; `GET /maintenance-windows` | `RecordEdgeEventResource` -> `EdgeEventResource` | `EdgeEventCommandService` | Implemented for the cloud record; the command runs on the gateway (outside this backend) |
| US-49 | Mute buzzer / test signaling | none | none | none | none | Outside this backend (gateway local) |
| US-50 | Verify site address with Google Maps | assets | `POST /assets/sites/validate-address` | `ValidateAddressResource` -> `AddressValidationResource` | `AddressValidationCommandService` | Implemented |
| US-51 | Maintenance mode via hardware button | monitoring | `POST /telemetry/events` (origin `BUTTON`, `MAINTENANCE_BUTTON_LIMIT_REACHED`) | `RecordEdgeEventResource` | `EdgeEventCommandService` | Implemented for the cloud record and the owner notifications (unlinked window, daily limit); button handling is firmware and gateway |
| US-52 | Open-door detection by light sensor and alert owner | monitoring | `POST /telemetry/events` (`DOOR_OPENED`, `DOOR_OPEN_LIMIT_EXCEEDED`, `DOOR_CLOSED`), `PUT /alert-policies` | `RecordEdgeEventResource` -> `EdgeEventResource` | `EdgeEventCommandService` | Partial: the `DOOR_OPEN` alert is opened once, suppressed during maintenance, resolved on closing and notified to the owner; presence is stored with the event but `AlertResource` does not expose it. Detection is at the edge |
| US-53 | Record presence (PIR) | monitoring | `POST /telemetry` (`presence_detected`) | `RecordReadingBatchResource` -> `SensorReadingResource` | `SensorReadingCommandService` | Implemented (storage and read-back) |
| US-54 | View door openings next to temperature | monitoring | `GET /telemetry/equipment/{id}` (`door_open_seconds`) | `SensorReadingResource` | `SensorReadingQueryService` | Partial: door events are stored but no endpoint lists them; the edge gateway does not send `door_open_seconds` yet; reports and excursion alerts carry no door data |
| US-55 | Detect defective temperature sensor | monitoring | `POST /telemetry/events` (`SENSOR_FAULT_DETECTED`, `SENSOR_FAULT_CLEARED`) | `RecordEdgeEventResource` (`reason`) -> `EdgeEventResource` | `EdgeEventCommandService` | Partial: the `SENSOR_FAULT` alert is opened, resolved and notified to the owner; the reason (`INVALID_READINGS`, `FROZEN_VALUE`) is stored with the event but `AlertResource` does not expose it. Detection is at the edge |
| US-56 | Calibrate temperature sensor | assets | `PUT /assets/equipments/{id}/calibration` | `ChangeCalibrationOffsetResource` -> `EquipmentResource` (`calibration_offset_celsius`) | `EquipmentCommandService` | Implemented: the gateway applies the offset from `GET /devices/me/config`; readings keep the raw and calibrated values |
| US-57 | Propose a threshold change subject to owner approval | assets, notifications | `POST /assets/equipments/{id}/threshold-change-requests`, `GET /assets/threshold-change-requests`, `GET .../{requestId}`, `PUT .../{requestId}/approve`, `/reject`, `/cancel` | `ProposeThresholdChangeResource`, `RejectThresholdChangeResource` -> `ThresholdChangeRequestResource` | `ThresholdChangeRequestCommandService`, `ThresholdChangeRequestQueryService` | Implemented (backend side); the web and mobile screens are the clients' job |
| US-58 | Search the technician directory | profiles | `GET /profiles/technicians/public?search&speciality&min_rating&served_me&sort&page&size` | -> `PagedTechnicianPublicProfileResource` | `TechnicianQueryService` | Implemented (TS-35) |
| US-59 | Find business owners on mobile | profiles, service.request, assets | `GET /profiles/owners/directory?search&worked_with&page&size`, `GET /profiles/owners/{id}` | -> `PagedOwnerDirectoryResource`, `OwnerProfileResource` | `OwnerQueryService`, `ProfileAccessEvaluator` | Implemented (TS-36) |

## Technical stories

| Story | Objective | Endpoint(s) / evidence | Status |
|---|---|---|---|
| TS-01 | Create service requests via API | `POST /service-requests` | Implemented |
| TS-02 | Intervention logging, transactional and idempotent | `POST /interventions` | Implemented |
| TS-03 | Review management | `POST /reviews`, `PUT /reviews/{id}` | Implemented |
| TS-04 | Role-specific registration | `POST /authentication/sign-up/owner|technician` | Implemented |
| TS-05 | Service request status query | `GET /service-requests/{id}`, list | Implemented |
| TS-06 | Mobile app integration with the REST API | this documentation | Outside this backend (mobile) |
| TS-07 | Credential verification for user JWT and edge API keys | `WebSecurityConfiguration`, `EdgeSecurityConfiguration` (two chains inside the application; no separate API gateway component in this repository) | Implemented in-app |
| TS-08 | Device management endpoints | `/devices/**` | Implemented |
| TS-09 | Edge API reading ingestion | Edge API is a separate component | Outside this backend; cloud counterpart is TS-12 |
| TS-10 | Local threshold evaluation with hysteresis at the edge | edge; cloud supplies thresholds and policy through `GET /devices/me/config` | Outside this backend |
| TS-11 | Reliable edge-to-cloud sync (outbox) | edge; cloud is idempotent by `reading_uid` / `event_uid` | Outside this backend (cloud side idempotent) |
| TS-12 | Cloud aggregated telemetry ingestion | `POST /telemetry` | Implemented |
| TS-13 | Real-time streaming to the dashboard | ticket + SSE | Implemented |
| TS-14 | Service request status transition endpoints | `assign`, `accept`, `reject`, `start`, `cancel`, `POST /interventions` | Implemented |
| TS-15 | FCM push integration | `FcmPushGateway`, `/notifications/device-tokens`; personal notices by token only, general notices to the `role_technician_role` topic through `POST /notifications/technician-broadcasts` (operator key) | Implemented; transient FCM failures are logged, not retried with backoff (scenario 5) |
| TS-16 | Async report generation with Google Cloud Storage | `ReportGenerationWorker`, `GcsReportFileStorage` | Implemented |
| TS-17 | Address validation with Google Maps | `POST /assets/sites/validate-address` | Implemented |
| TS-18 | Credential authentication | `POST /authentication/sign-in/local` | Implemented |
| TS-19 | Google authentication | `/authentication/google/*` | Implemented |
| TS-20 | Threshold configuration endpoint | `PUT /assets/equipments/{id}/threshold` | Implemented |
| TS-21 | Edge API local device status endpoint | edge | Outside this backend |
| TS-22 | Paginated and filtered service requests | `GET /service-requests?status&page&size` | Implemented |
| TS-23 | Decoupled technician metric projection | `TechnicianMetricsProjector` (outbox events) | Implemented |
| TS-24 | Equipment intervention history | `GET /assets/equipments/{id}/interventions` | Implemented |
| TS-25 | Device configuration polling | `GET /devices/me/config` (ETag / `If-None-Match`) | Implemented |
| TS-26 | Technician edge grant | `accept`, `POST /service-requests/{id}/edge-grant`, `EdgeGrantTokenService` | Implemented |
| TS-27 | Local technician commands on the edge API | edge | Outside this backend |
| TS-28 | Site registration and address update with validated location | `POST /assets/sites`, `PUT /assets/sites/{id}/address` | Implemented |
| TS-29 | Link maintenance windows to service requests | `MaintenanceWindowLinkEventListener`, `ServiceRequestResource.maintenance_windows` | Implemented |
| TS-30 | Maintenance window management and queries | `POST /telemetry/events`, `GET /maintenance-windows` | Implemented |
| TS-31 | Telemetry/event contract for light, presence and sensor faults | `RecordReadingBatchResource` has `light_level_max`, `door_open_seconds`, `presence_detected`; `EdgeEventTypeResource` has the door and sensor-fault events | Implemented (cloud side); the edge API part is outside this backend |
| TS-32 | Door threshold policy and calibration configuration | `PUT /alert-policies` (`door_open_light_threshold_percent`, `door_open_alert_minutes`, `light_debounce_seconds`), `PUT /assets/equipments/{id}/calibration`; `GET /devices/me/config` carries the four values | Implemented |
| TS-33 | Threshold change proposals | `ThresholdChangeRequestsController`; one pending request per unit is guaranteed by `uk_threshold_change_requests_pending_equipment_id` | Implemented |
| TS-34 | Legal consent recording | `AuthenticationController.acceptLegalDocuments`, `accepted_legal_version` on every registration, `legal_consent_required` on session responses; consents in `legal_consents`, only inserted | Implemented |
| TS-35 | Searchable technician directory | `TechnicianProfileRepositoryImpl.findDirectoryPage` (JPQL over `profiles.search_text`, joined to `technician_metrics_projection`), `ProfileSearchTextBackfill`, `DirectorySearchRateLimiter` (60/min) | Implemented; the p95 of NFR-11 is not measured yet |
| TS-36 | Owner directory for technicians | `OwnerProfilesController.getOwnerDirectory`, `ServiceRequestContextFacade.fetchOwnerEngagementsOfTechnician` / `hasWorkedTogether`, `AssetContextFacade.fetchSiteSummaries`, `ProfileView.NAME_ONLY` | Implemented |

## Non-functional requirements touching the API

| NFR | Observation |
|---|---|
| NFR-07 Idempotency | Implemented for `POST /telemetry` (`reading_uid`), `POST /telemetry/events` (`event_uid`), `POST /interventions` (`client_generated_id`), `PUT .../start` (`started_at`). The `Idempotency-Key` header makes `POST /service-requests`, `POST /reviews`, `POST /devices`, `POST /assets/equipments`, `POST /assets/sites`, `POST /reports` safe to retry. Other writes are not idempotent |
| NFR-09 Internationalization | `Accept-Language` negotiates en/es, but only English error messages exist; notification `message` is English, with `message_key` and `message_params` for clients to localize |
| NFR-04 HTTPS | A deployment concern; the application listens on HTTP |
| NFR-11 Search privacy and responsiveness | Privacy and the 60 reads per minute limit are covered by `ProfileDirectoryFlowTest`; the 500 ms p95 with 5,000 users has not been measured |

## Contradictions between backlog and implementation worth knowing

1. Backlog scenarios speak of es-419; the code negotiates `es` but ships only English messages.
2. The backlog expects technician pushes for critical alerts; only owners are notified of alerts.
3. The backlog generates the service report when a request is completed; the API generates it on request.
4. The backlog shows door openings on the chart and in reports; the cloud stores door events but does not expose them.
