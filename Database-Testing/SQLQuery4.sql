CREATE DATABASE OnlineStore_Code1;
GO
USE OnlineStore_Code1;
GO
CREATE TABLE Users
(
    UserID INT IDENTITY(1,1) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) NOT NULL,
    UserPassword VARCHAR(100) NOT NULL,
    Address VARCHAR(150) NOT NULL,
    City VARCHAR(50) NOT NULL,
    State VARCHAR(50) NULL,
    Country VARCHAR(50) NOT NULL,
    ZipCode VARCHAR(20) NULL,
    MobileNumber VARCHAR(20) NOT NULL
);

CREATE TABLE Brands
(
    BrandID INT IDENTITY(1,1) PRIMARY KEY,
    BrandName VARCHAR(100) NOT NULL
);

CREATE TABLE Products
(
    ProductID INT IDENTITY(1,1) PRIMARY KEY,
    ProductName VARCHAR(100) NOT NULL,
    Price DECIMAL(10,2) NOT NULL,
    BrandID INT NOT NULL,
    Category VARCHAR(50) NOT NULL,
    UserType VARCHAR(20) NULL
);

CREATE TABLE Orders
(
    OrderID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL,
    OrderDate DATETIME NOT NULL,
    TotalAmount DECIMAL(10,2) NOT NULL,
    Status VARCHAR(30) NOT NULL
);

CREATE TABLE OrderDetails
(
    OrderDetailID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT NOT NULL,
    ProductID INT NOT NULL,
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL
);
GO

ALTER TABLE Products
ADD CONSTRAINT FK_Products_Brands
FOREIGN KEY (BrandID)
REFERENCES Brands(BrandID);

ALTER TABLE Orders
ADD CONSTRAINT FK_Orders_Users
FOREIGN KEY (UserID)
REFERENCES Users(UserID);

ALTER TABLE OrderDetails
ADD CONSTRAINT FK_OrderDetails_Orders
FOREIGN KEY (OrderID)
REFERENCES Orders(OrderID);

ALTER TABLE OrderDetails
ADD CONSTRAINT FK_OrderDetails_Products
FOREIGN KEY (ProductID)
REFERENCES Products(ProductID);
GO

INSERT INTO Users
(Name, Email, UserPassword, Address, City, State, Country, ZipCode, MobileNumber)
VALUES
('Sara Ahmed', 'sara@test.com', 'Sara12345',
 'Nasr City', 'Cairo', 'Cairo', 'Egypt', '11765', '01012345678'),
 
 ('Sara Test', 'sara@test.com', 'Sara1234',
 'Nasr City', 'Cairo', 'Cairo', 'Egypt', '11765', '01012345679'),

('Mona Ali', 'mona@test.com', 'Mona12345',
 'Smouha', 'Alexandria', 'Alexandria', 'Egypt', '21615', '01112345678'),

('Omar Hassan', 'omar@test.com', 'Omar12345',
 'Dokki', 'Giza', 'Giza', 'Egypt', '12611', '01212345678');

INSERT INTO Brands (BrandName)
VALUES
('Polo'),
('H&M'),
('Madame'),
('Mast & Harbour'),
('Babyhug');

INSERT INTO Products
(ProductName, Price, BrandID, Category, UserType)
VALUES
('Blue T-Shirt', 250.00, 1, 'Tops', 'Man'),
('White Shirt', 300.00, 2, 'Tops', 'Woman'),
('Black Jeans', 450.00, 3, 'Jeans', 'Man'),
('Red Dress', 600.00, 3, 'Dresses', 'Woman'),
('Sports Shoes', 750.00, 5, 'Shoes', 'Kids');


INSERT INTO Orders
(UserID, OrderDate, TotalAmount, Status)
VALUES
(1, '2026-11-28', 550.00, 'Delivered'),
(2, '2026-11-29', 750.00, 'Processing'),
(3, '2026-11-30', 600.00, 'Pending');


INSERT INTO OrderDetails
(OrderID, ProductID, Quantity, UnitPrice)
VALUES
(1, 1, 2, 250.00),
(1, 2, 1, 300.00),
(2, 3, 1, 450.00),
(3, 4, 1, 600.00);

SELECT * FROM Users;
SELECT * FROM Brands;
SELECT * FROM Products;
SELECT * FROM Orders;
SELECT * FROM OrderDetails;

UPDATE Orders
SET Status = 'ordered'
WHERE OrderID = 2;

SELECT * FROM Orders;

