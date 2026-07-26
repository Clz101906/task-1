## ADDED Requirements

### Requirement: History endpoint returns recent records

The system SHALL expose `GET /api/history?limit=5` and return `{ records: [{ id, subject, grade, question, source, createdAt }] }` ordered by newest first.

#### Scenario: Default recent five

- **WHEN** the client calls `GET /api/history` without limit or with `limit=5`
- **THEN** at most 5 newest records are returned

#### Scenario: Custom limit bounded

- **WHEN** the client requests a limit outside a safe range
- **THEN** the API clamps the limit to a bounded positive integer

### Requirement: Frontend shows recent history from server

The learning UI SHALL display the latest records from `GET /api/history` and MUST NOT rely on LocalStorage as the source of truth for core history.

#### Scenario: Refresh keeps history

- **WHEN** the student refreshes the page after asking questions
- **THEN** history is reloaded from the backend and still shows recent server records
