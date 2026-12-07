-- No FK: the parent or child can be in any main table.
CREATE TABLE item_relationships (
  parent_kind NVARCHAR(50) NOT NULL,
  parent_id   INT          NOT NULL,
  child_kind  NVARCHAR(50) NOT NULL,
  child_id    INT          NOT NULL
);
