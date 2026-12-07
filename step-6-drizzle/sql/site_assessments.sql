CREATE TABLE site_assessments (
  id            INT IDENTITY(1,1) PRIMARY KEY,
  customer_name NVARCHAR(255) NOT NULL,   -- its own copy, nothing shared with requests
  site_name     NVARCHAR(255) NOT NULL
);
