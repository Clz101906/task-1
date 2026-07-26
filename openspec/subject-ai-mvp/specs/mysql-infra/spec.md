## ADDED Requirements

### Requirement: MySQL runs via Docker Compose

The project SHALL provide `docker-compose.yml` that starts MySQL 8 with database `subject_ai` and non-root app credentials suitable for local classroom use.

#### Scenario: Start database

- **WHEN** a student runs `docker compose up -d` in the project folder
- **THEN** a MySQL container becomes available for the backend

### Requirement: Schema for subjects and qa_records

The project SHALL provide SQL that creates `subjects` and `qa_records` tables and seeds the three high-school subjects.

#### Scenario: Seed subjects

- **WHEN** the seed SQL is applied
- **THEN** math、english、physics rows exist in `subjects`

### Requirement: Secrets stay out of git

The project SHALL provide `.env.example` and `.gitignore` so real `.env` values and `node_modules` are not committed.

#### Scenario: Env template without secrets

- **WHEN** a new student clones the repo
- **THEN** they can copy `.env.example` to `.env` and fill local values including DeepSeek API key
