-- ==========================================================
-- 0001_initial.sql
-- Esquema inicial: secciones e items (string / link / document)
-- ==========================================================

PRAGMA foreign_keys = ON;

-- ----------------------------------------------------------
-- Tabla: sections (agrupa los items)
-- ----------------------------------------------------------
CREATE TABLE sections (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    icon       TEXT,                          -- nombre de icono (ej. "inbox", "book")
    color      TEXT,                          -- hex, ej. "#4A90E2"
    position   INTEGER NOT NULL DEFAULT 0,    -- orden manual
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- ----------------------------------------------------------
-- Tabla: items (el contenido real: texto, enlace o doc)
-- ----------------------------------------------------------
CREATE TABLE items (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    section_id  INTEGER NOT NULL,
    title       TEXT    NOT NULL,
    content     TEXT,                          -- el string o la URL
    type        TEXT    NOT NULL DEFAULT 'string'
                        CHECK (type IN ('string', 'link', 'document')),
    notes       TEXT,                          -- descripción libre
    metadata    TEXT,                          -- JSON flexible (MIME, tamaño, tags...)
    position    INTEGER NOT NULL DEFAULT 0,
    is_favorite INTEGER NOT NULL DEFAULT 0 CHECK (is_favorite IN (0, 1)),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------
-- Índices (aceleran las consultas más frecuentes)
-- ----------------------------------------------------------
CREATE INDEX idx_items_section          ON items(section_id);
CREATE INDEX idx_items_type             ON items(type);
CREATE INDEX idx_items_section_position ON items(section_id, position);
CREATE INDEX idx_items_favorite         ON items(is_favorite) WHERE is_favorite = 1;

-- ----------------------------------------------------------
-- Sección por defecto (para que la app nunca arranque vacía)
-- ----------------------------------------------------------
INSERT INTO sections (name, icon, color, position)
VALUES ('General', 'inbox', '#4A90E2', 0);

-- ----------------------------------------------------------
-- Triggers para updated_at (sin recursión)
-- ----------------------------------------------------------
CREATE TRIGGER trg_sections_updated
AFTER UPDATE ON sections
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE sections SET updated_at = datetime('now') WHERE id = NEW.id;
END;

CREATE TRIGGER trg_items_updated
AFTER UPDATE ON items
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE items SET updated_at = datetime('now') WHERE id = NEW.id;
END;