CREATE TABLE products ( 
id SERIAL PRIMARY KEY, 
name VARCHAR(100) NOT NULL, 
category VARCHAR(50) NOT NULL, 
price NUMERIC(10,2) NOT NULL CHECK (price >= 0), 
created_at TIMESTAMP NOT NULL DEFAULT NOW() 
);

INSERT INTO products (name, category, price) VALUES 
('Wireless Mouse', 'Accessories', 799.00), 
('Mechanical Keyboard', 'Accessories', 3499.00), 
('27 inch Monitor', 'Displays', 15999.00);
('Wireless Headphones', 'Audio', 2499.00),
('USB-C Hub', 'Accessories', 1299.00),
('Gaming Laptop', 'Computers', 65999.00),
('Bluetooth Speaker', 'Audio', 1899.00),
('Webcam Full HD', 'Accessories', 2199.00),
('External SSD 1TB', 'Storage', 7499.00),
('Smart Watch', 'Wearables', 4999.00);