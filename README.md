
## Demonstration Data

After importing the database schema into a fresh
PostgreSQL database and configuring the backend .env
file, demonstration data can be generated.

Open PowerShell inside gridwatch-backend and run:

    $env:DEMO_PASSWORD = Read-Host "Enter a demo password"

Choose a temporary password of at least 12 characters.
Then run:

    node seed.js

The script creates:

- 1 administrator account
- 3 regular user accounts
- 10 electricity reports
- 8 community confirmations
- 6 safety tips
- 4 bookmarks

### Demonstration Accounts

Administrator:
admin@gridwatch.example

Regular users:
daniel@gridwatch.example
sarah@gridwatch.example
david@gridwatch.example

All demonstration accounts use the temporary password
configured during seeding.

The seed script must only be run against a fresh database.

## Installation Testing

The database schema was successfully imported into a
fresh PostgreSQL 17 database.

All eight database tables were created successfully.
Demonstration records were generated and verified.
Administrator and regular user authentication tests
were completed successfully.
