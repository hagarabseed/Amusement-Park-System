
USE OnlineStore_Code1;
GO

-- DB_TC_01: Test NOT NULL Constraint
-- Expected: Error because Name cannot be NULL

INSERT INTO Users
(Name, Email, UserPassword, Address, City, State,
 Country, ZipCode, MobileNumber)
VALUES
(NULL, 'test_null@test.com', 'Test12345',
 'Cairo', 'Cairo', 'Cairo', 'Egypt',
 '11765', '01000000000');
GO


-- DB_TC_02: Test Duplicate Primary Key
-- Expected: Error because BrandID already exists

INSERT INTO Brands (BrandID, BrandName)
VALUES (1, 'Test Duplicate');
GO

-- DB_TC_03: Test Invalid Foreign Key in Products
-- Expected: Error because BrandID 9999 does not exist

INSERT INTO Products
(ProductName, Price, BrandID, Category, UserType)
VALUES
('Test Product', 100, 9999, 'Test', 'Man');
GO

-- DB_TC_04: Test NULL BrandName
-- Expected: Error because BrandName cannot be NULL

INSERT INTO Brands (BrandName)
VALUES (NULL);
GO


-- DB_TC_05: Test Invalid UserID in Orders
-- Expected: Error because UserID 9999 does not exist

INSERT INTO Orders
(UserID, OrderDate, TotalAmount, Status)
VALUES
(9999, GETDATE(), 100, 'Pending');
GO


-- DB_TC_06: Test Invalid OrderID in OrderDetails
-- Expected: Error because OrderID 9999 does not exist

INSERT INTO OrderDetails
(OrderID, ProductID, Quantity, UnitPrice)
VALUES
(9999, 1, 1, 100);
GO


-- DB_TC_07: Check Product Prices
-- Expected: No rows with zero or negative prices

SELECT *
FROM Products
WHERE Price <= 0;
GO


-- DB_TC_08: Check Order Quantities
-- Expected: No rows with zero or negative quantities

SELECT *
FROM OrderDetails
WHERE Quantity <= 0;
GO


-- DB_TC_09: Check NULL Order Status
-- Expected: No rows

SELECT *
FROM Orders
WHERE Status IS NULL;
GO


-- DB_TC_10: Check Duplicate User Emails
-- Expected: No rows if emails are unique

SELECT Email, COUNT(*) AS EmailCount
FROM Users
GROUP BY Email
HAVING COUNT(*) > 1;
GO

-- DB_TC_11: SELECT with WHERE
-- Expected: Products with positive prices

SELECT *
FROM Products
WHERE Price > 0;
GO


-- DB_TC_12: BETWEEN
-- Expected: Products priced between 200 and 600

SELECT *
FROM Products
WHERE Price BETWEEN 200 AND 600;
GO


-- DB_TC_13: LIKE
-- Expected: Product names starting with B

SELECT *
FROM Products
WHERE ProductName LIKE 'B%';
GO


-- DB_TC_14: IN
-- Expected: Products belonging to brands 1, 2, or 3

SELECT *
FROM Products
WHERE BrandID IN (1, 2, 3);
GO


-- DB_TC_15: DISTINCT
-- Expected: Unique product categories

SELECT DISTINCT Category
FROM Products;
GO


-- DB_TC_16: ORDER BY
-- Expected: Products ordered by price ascending

SELECT *
FROM Products
ORDER BY Price ASC;
GO

-- DB_TC_17: COUNT
-- Expected: Display the total number of products

SELECT COUNT(*) AS TotalProducts
FROM Products;
GO


-- DB_TC_18: MIN
-- Expected: Display the lowest product price

SELECT MIN(Price) AS LowestPrice
FROM Products;
GO


-- DB_TC_19: MAX
-- Expected: Display the highest product price

SELECT MAX(Price) AS HighestPrice
FROM Products;
GO


-- DB_TC_20: GROUP BY
-- Expected: Display the number of products in each category

SELECT Category, COUNT(*) AS ProductCount
FROM Products
GROUP BY Category;
GO
-- DB_TC_21: Check Duplicate Orders
-- Expected: No duplicate orders should exist with the same UserID, OrderDate, TotalAmount, and Status

SELECT
    UserID,
    OrderDate,
    TotalAmount,
    Status,
    COUNT(*) AS OrderCount
FROM Orders
GROUP BY
    UserID,
    OrderDate,
    TotalAmount,
    Status
HAVING COUNT(*) > 1;
GO