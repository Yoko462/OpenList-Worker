ALTER TABLE sections ADD COLUMN device_id TEXT NOT NULL DEFAULT 'legacy';
ALTER TABLE items ADD COLUMN device_id TEXT NOT NULL DEFAULT 'legacy';
CREATE INDEX idx_sections_device ON sections(device_id);
CREATE INDEX idx_items_device ON items(device_id);
