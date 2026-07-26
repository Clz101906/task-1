## ADDED Requirements

### Requirement: DeepSeek is called only from the backend

The system SHALL call DeepSeek from server-side code using an API key loaded from environment variables. Frontend code MUST NOT contain the API key.

#### Scenario: Key configured

- **WHEN** `DEEPSEEK_API_KEY` is present in `.env`
- **THEN** `POST /api/chat` uses DeepSeek to generate the structured answer and sets source to a DeepSeek-related value such as `deepseek`

#### Scenario: Key missing

- **WHEN** `DEEPSEEK_API_KEY` is missing
- **THEN** the backend fails clearly or falls back to an explicit mock path without leaking secrets to the client

### Requirement: Structured DeepSeek output

The backend SHALL request and parse DeepSeek output into summary、knowledgePoints、steps、example、reminder before returning to the client.

#### Scenario: Valid structured response

- **WHEN** DeepSeek returns parseable structured content
- **THEN** the chat API response includes those five answer fields

#### Scenario: Parse failure

- **WHEN** DeepSeek returns unusable content
- **THEN** the API returns an error and does not claim a successful structured answer
