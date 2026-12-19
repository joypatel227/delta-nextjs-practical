# Mini Product Listing

A product catalog and inventory management application built with **Next.js (App Router)**, **PostgreSQL**, **Tailwind CSS**, and **Zustand**.

## Tech Stack & Database

- **Frontend**: Next.js 16, React 19, Tailwind CSS, Zustand (`store/useProductStore.js`)
- **Backend**: Next.js Route Handlers (`GET` / `POST /api/products`, `DELETE /api/products/[id]`)
- **Database**: **PostgreSQL** (`pg` connection pool configured in `database/db.js` with schema and seed data in `database/schema.sql`)

## How to Run

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up PostgreSQL**:
   - Create a PostgreSQL database named `delta_products`.
   - Run the table creation and seed script in `database/schema.sql`.

3. **Configure environment variables**:
   Create a `.env` file in the project root (`delta-practical/`) and add your PostgreSQL connection string:
   ```env
   DB_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/delta_products
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) (or [http://localhost:3000/products](http://localhost:3000/products)) in your browser.

## What I Would Improve With More Time

- Add full edit/update (`PATCH /api/products/[id]`) support so existing product names, categories, and prices can be modified inline or via modal.
- Move filtering, sorting, and pagination to the PostgreSQL query level (`LIMIT`/`OFFSET`, `ILIKE`, `ORDER BY`) to support large catalogs efficiently.
- Introduce schema validation (e.g., Zod) shared between frontend forms and API routes, along with automated integration tests for the API endpoints.
- Add user-facing category filter controls wired to `setSelectedCategory` in the Zustand store and toast undo support for deleted products.
