DELETE FROM stock_categories
WHERE id NOT IN (
  SELECT MIN(id)
  FROM stock_categories
  GROUP BY name
);

DELETE FROM stock_groups
WHERE id NOT IN (
  SELECT MIN(id)
  FROM stock_groups
  GROUP BY name
);
-- CreateIndex
CREATE UNIQUE INDEX "stock_categories_name_key" ON "stock_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "stock_groups_name_key" ON "stock_groups"("name");
