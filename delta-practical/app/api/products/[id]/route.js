import pool from '../../../../database/db';

export async function DELETE(_request, context) {
    try {
        const { id } = await context.params;
        const productId = Number(id);

        if (!Number.isInteger(productId) || productId <= 0) {
            return Response.json(
                {
                    success: false,
                    message: 'Valid product ID is required',
                },
                { status: 400 }
            );
        }

        const result = await pool.query(
            'DELETE FROM products WHERE id = $1 RETURNING *',
            [productId]
        );

        if (result.rows.length === 0) {
            return Response.json(
                {
                    success: false,
                    message: 'Product not found',
                },
                { status: 404 }
            );
        }

        return Response.json({
            success: true,
            message: 'Product deleted successfully',
            product: result.rows[0],
        });
    } catch (error) {
        console.error('DELETE product error:', error);

        return Response.json(
            {
                success: false,
                message: 'Failed to delete product',
            },
            { status: 500 }
        );
    }
}

