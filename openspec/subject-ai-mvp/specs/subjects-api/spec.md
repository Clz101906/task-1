## ADDED Requirements

### Requirement: Subjects are listed via backend API

The system SHALL expose `GET /api/subjects` and return subjects from MySQL in the shape `{ subjects: [{ code, name, gradeRange }] }`.

#### Scenario: Successful subjects fetch

- **WHEN** the client calls `GET /api/subjects`
- **THEN** the response includes at least math、english、physics with Chinese names and grade ranges

#### Scenario: Database unavailable

- **WHEN** MySQL cannot be queried
- **THEN** the API returns an HTTP 5xx error without exposing credentials

### Requirement: Frontend subject and grade selection

The learning UI SHALL let the student choose one subject from math/english/physics and one grade from 高一/高二/高三 before asking a question.

#### Scenario: Selection required before submit

- **WHEN** subject or grade is missing and the student submits a question
- **THEN** the UI blocks the request and shows a clear validation message
