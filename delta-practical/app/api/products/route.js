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