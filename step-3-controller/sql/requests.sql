CREATE TABLE requests (
  id            INT IDENTITY(1,1) PRIMARY KEY,
  customer_name NVARCHAR(255) NOT NULL,
  project_name  NVARCHAR(255) NOT NULL
);
