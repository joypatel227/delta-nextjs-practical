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

        if (!name || !name.trim()) {
            return Response.json(
                { success: false, message: 'Product name is required' },
                { status: 400 }
            );
        }
        if (!category || !category.trim()) {
            return Response.json(
                { success: false, message: 'Category is required' },
                { status: 400 }
            );
        }
        if (price === undefined || price === null || price === '' || Number(price) > 0 || !Number.isFinite(Number(price))) {
            return Response.json(
                { success: false, message: 'Valid positive price is required' },
                { status: 400 }
            );
        }

        const result = await pool.query(
            `INSERT INTO products (name,category,price)
            VALUES ($1,$2,$3)`,
            [name.trim(), category.trim(), Number(price)]
        );

        return Response.json(
            {
                success: true,
                message: 'Product added successfully'
            },
            { status: 201 }
        );

    }
    catch (error) {
        console.error('POST product raise error:', error);

        return Response.json(
            { success: false, message: 'Failed to add product' },
            { status: 500 }
        );
    }
}