-- Three tables. The two main tables know nothing about each other or about
-- relationships. One relationship table, rows not columns, no FK because the
-- parent/child can be in either main table (RelationshipService checks existence).
CREATE TABLE requests (
  id            INT IDENTITY(1,1) PRIMARY KEY,
  customer_name NVARCHAR(255) NOT NULL,
  project_name  NVARCHAR(255) NOT NULL,
  created_by    NVARCHAR(255) NOT NULL,
  created_at    DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE site_assessments (
  id            INT IDENTITY(1,1) PRIMARY KEY,
  customer_name NVARCHAR(255) NOT NULL,   -- its own copy, not shared with requests
  site_name     NVARCHAR(255) NOT NULL,
  assessed_by   NVARCHAR(255) NOT NULL,
  created_at    DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE item_relationships (
  id          INT IDENTITY(1,1) PRIMARY KEY,
  parent_kind NVARCHAR(50) NOT NULL,
  parent_id   INT          NOT NULL,
  child_kind  NVARCHAR(50) NOT NULL,
  child_id    INT          NOT NULL
);
-- one parent per item, enforced here even under concurrent links
CREATE UNIQUE INDEX ux_item_relationships_child ON item_relationships (child_kind, child_id);
CREATE INDEX ix_item_relationships_parent ON item_relationships (parent_kind, parent_id);

-- The list screen, derived: every item of every kind that is nobody's child.
CREATE VIEW top_level_items AS
  SELECT 'request' AS kind, r.id, r.customer_name + ': ' + r.project_name AS title, r.created_at
  FROM requests r
  WHERE NOT EXISTS (SELECT 1 FROM item_relationships x WHERE x.child_kind = 'request' AND x.child_id = r.id)
  UNION ALL
  SELECT 'site-assessment', a.id, a.customer_name + ': ' + a.site_name, a.created_at
  FROM site_assessments a
  WHERE NOT EXISTS (SELECT 1 FROM item_relationships x WHERE x.child_kind = 'site-assessment' AND x.child_id = a.id);
