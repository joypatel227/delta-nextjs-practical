import pool from '../../../database/db';

export async function GET() {
    try {
        const result = await pool.query("SELECT * FROM products ORDER BY id");


        return Response.json({
            success: true,
            count: result.rows.length,
            products: result.rows
        });
    }
    catch (error) {
        console.error('GET product raise error:', error);

        return Response.json(
            {
                success: false,
                message: 'failed to fetch products'
            },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    try {
        const body = await request.json();

        const { name, category, price } = body;

        // Validate product name
        if (!name || !name.trim()) {
            return Response.json(
                {
                    success: false,
                    message: 'Product name is required'
                },
                { status: 400 }
            );
        }

        // Validate category
        if (!category || !category.trim()) {
            return Response.json(
                {
                    success: false,
                    message: 'Category is required'
                },
                { status: 400 }
            );
        }

        // Validate price
        if (
            price === undefined ||
            price === null ||
            price === '' ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0
        ) {
            return Response.json(
                {
                    success: false,
                    message: 'Valid positive price is required'
                },
                { status: 400 }
            );
        }

        // Insert product into PostgreSQL
        const result = await pool.query(
            `INSERT INTO products (name, category, price)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [
                name.trim(),
                category.trim(),
                Number(price)
            ]
        );

        return Response.json(
            {
                success: true,
                message: 'Product added successfully',
                product: result.rows[0]
            },
            { status: 201 }
        );

    } catch (error) {
        console.error('POST product error:', error);

        return Response.json(
            {
                success: false,
                message: 'Failed to add product'
            },
            { status: 500 }
        );
    }
}
