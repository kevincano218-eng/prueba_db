CREATE TABLE supplier (
id SERIAL PRIMARY KEY NOT NULL,
supplier_name VARCHAR(45),
supplier_email VARCHAR(100)
)

CREATE TABLE product_category (
id SERIAL PRIMARY KEY NOT NULL,
name VARCHAR(45)
)

SELECT * FROM product_category


CREATE TABLE customers (
id SERIAL PRIMARY KEY NOT NULL,
customer_name VARCHAR(45),
customer_email VARCHAR(50) UNIQUE,
customer_address VARCHAR,
customer_phone VARCHAR(45)
)

SELECT * FROM customers

CREATE TABLE products (
id SERIAL PRIMARY KEY NOT NULL,
product_sku VARCHAR(45),
product_name VARCHAR(50) UNIQUE,
product_category_id INT,
supplier_id INT,

CONSTRAINT fk_category
FOREIGN KEY (product_category_id)
REFERENCES product_category(id),

CONSTRAINT fk_supplier
FOREIGN KEY (supplier_id)
REFERENCES supplier(id)
)


CREATE TABLE transactions (
id SERIAL PRIMARY KEY NOT NULL,
transaction_id VARCHAR(45),
date_ DATE,
customer_name_id INT,
product_name_id INT,

CONSTRAINT fk_customers
FOREIGN KEY (customer_name_id)
REFERENCES customers(id),

CONSTRAINT fk_product
FOREIGN KEY (product_name_id)
REFERENCES products(id)
)

CREATE TABLE details (
id SERIAL PRIMARY KEY NOT NULL,
unit_price VARCHAR(45),
quantity INT,
transaction_id INT,

CONSTRAINT fk_transaction
FOREIGN KEY (transaction_id)
REFERENCES transactions(id)
)

SELECT * FROM details