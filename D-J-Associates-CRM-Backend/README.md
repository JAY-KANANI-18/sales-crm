# CRM Backend

## Getting Started

### Prerequisites

- Node.js
- Prisma CLI

### Installation

1.  Clone the repository

```bash
git clone https://github.com/nikhil25803/crm-backend.git
```

2.  Navigate to the project directory

```bash
cd crm-backend
```

3.  Install the dependencies

```bash
npm install
```

4.  Create a `.env` file in the root directory and add the following variables:

```bash
DATABASE_URL=postgresql://<username>:<password>@localhost:5432/inventory_management
```

5.  Run the Prisma CLI command to generate the Prisma Client

```bash
npx prisma generate
```

6.  Run the migration

```bash
npx prisma migrate dev
```

7.  Run the server

```bash
npm run dev
```
