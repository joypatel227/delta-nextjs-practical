# Mini Product Listing

A simple product listing application built using Next.js, PostgreSQL, Tailwind CSS and Zustand.

## Getting Started

First, install the required dependencies:

*bash*
npm install

## Database Setup

1. Create a PostgreSQL database named `delta_products`.
2. Run the SQL script available in the `database/schema.sql` file.
3. Make sure the database connection details are correctly configured in `.env.local`.


Create a `.env` file in the root directory and add your PostgreSQL connection URL:

*env*
DB_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/delta_products


Next, run the development server:

*bash*
npm run dev


Open [http://localhost:3000](http://localhost:3000) in your browser.


