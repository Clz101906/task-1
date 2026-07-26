## ADDED Requirements

### Requirement: Single learning page for the MVP flow

The system SHALL provide a frontend learning page where students select subject and grade, enter a question, view structured answers, and browse recent history.

#### Scenario: End-to-end learning loop

- **WHEN** a student selects math、高一, asks a question, and waits for the response
- **THEN** the page shows the structured answer and updates the history list with the new record

### Requirement: Structured answer rendering

The UI SHALL render answer fields summary、knowledgePoints、steps、example、reminder in a readable layout.

#### Scenario: Render complete answer

- **WHEN** `/api/chat` returns a full answer object
- **THEN** each field is visible to the student without requiring console inspection

### Requirement: Loading and error feedback

The UI SHALL show loading state while chat is in progress and show an error message if the backend request fails.

#### Scenario: Prevent duplicate submit

- **WHEN** a chat request is already in flight
- **THEN** the submit control remains disabled until the request finishes
