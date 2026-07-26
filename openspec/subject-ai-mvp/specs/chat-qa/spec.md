## ADDED Requirements

### Requirement: Chat endpoint accepts learning questions

The system SHALL expose `POST /api/chat` accepting JSON `{ subject, grade, question }` and reject incomplete payloads with HTTP 400.

#### Scenario: Valid chat request

- **WHEN** the client posts a complete subject、grade、question body
- **THEN** the API returns `{ id, source, answer }` where answer contains summary、knowledgePoints、steps、example、reminder

#### Scenario: Missing fields

- **WHEN** any of subject、grade、question is missing
- **THEN** the API returns HTTP 400 and does not write a qa_records row

### Requirement: Every chat call is persisted

The system SHALL insert one `qa_records` row for every successful `POST /api/chat`, storing subject_code、grade、question、answer_json、answer_source.

#### Scenario: Persist after answer generation

- **WHEN** an answer is produced successfully
- **THEN** a new qa_records id is returned and queryable via history API

### Requirement: Frontend never generates answers locally

The learning UI SHALL call backend `POST /api/chat` for answers and MUST NOT call DeepSeek or any AI provider directly from browser code.

#### Scenario: Submit question from UI

- **WHEN** the student submits a question
- **THEN** the browser only requests the backend chat API and renders the returned structured answer
