CREATE SCHEMA IF NOT EXISTS personal_management;

-- Tabla de usuarios
CREATE TABLE personal_management.usuario (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    estado SMALLINT NOT NULL DEFAULT 1,

    CHECK (estado IN (0, 1)),
    CHECK (fecha_nacimiento <= CURRENT_DATE)
);

-- Tabla de teléfonos
CREATE TABLE personal_management.telefono (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    numero VARCHAR(16) NOT NULL,
    tipo VARCHAR(20) NOT NULL,
    estado SMALLINT NOT NULL DEFAULT 1,

    FOREIGN KEY (usuario_id)
        REFERENCES personal_management.usuario(id),

    CHECK (tipo IN ('Celular', 'Fijo', 'Trabajo', 'Otro')),
    CHECK (estado IN (0, 1)),
    CHECK (numero ~ '^[+]?[0-9]{7,15}$')
);

-- Tabla de redes sociales
CREATE TABLE personal_management.red_social (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) UNIQUE NOT NULL
);

-- Tabla de perfiles sociales
CREATE TABLE personal_management.perfil_social (
    usuario_id INTEGER NOT NULL,
    red_social_id INTEGER NOT NULL,
    url_perfil VARCHAR(500) NOT NULL,

    PRIMARY KEY (red_social_id, usuario_id),

    FOREIGN KEY (usuario_id)
        REFERENCES personal_management.usuario(id),

    FOREIGN KEY (red_social_id)
        REFERENCES personal_management.red_social(id),

    CHECK (url_perfil ~ '^https?://')
);

-- Seguridad de las tablas
ALTER TABLE personal_management.usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_management.telefono ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_management.red_social ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_management.perfil_social ENABLE ROW LEVEL SECURITY;

CREATE UNIQUE INDEX IF NOT EXISTS red_social_nombre_unico
ON personal_management.red_social (LOWER(nombre));