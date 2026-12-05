CREATE SCHEMA IF NOT EXISTS authentication;

-- Tabla de cuentas
CREATE TABLE authentication.cuentas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT,
    verificado BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla de verificaciones
CREATE TABLE authentication.verificaciones (
    id SERIAL PRIMARY KEY,
    cuenta_id INTEGER NOT NULL,
    codigo_hash TEXT NOT NULL,
    fecha_expiracion TIMESTAMPTZ NOT NULL,
    intentos INTEGER NOT NULL DEFAULT 0,
    usado BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (cuenta_id)
        REFERENCES authentication.cuentas(id)
        ON DELETE CASCADE
);

-- Tabla de identidades
CREATE TABLE authentication.identidades (
    id SERIAL PRIMARY KEY,
    cuenta_id INTEGER NOT NULL,
    proveedor VARCHAR(20) NOT NULL,
    proveedor_id VARCHAR(255) NOT NULL,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (cuenta_id)
        REFERENCES authentication.cuentas(id)
        ON DELETE CASCADE,
    CHECK (proveedor IN ('google', 'facebook')),
    UNIQUE (proveedor, proveedor_id)
);

-- Tabla de estados OAuth
CREATE TABLE authentication.oauth_estados (
    id SERIAL PRIMARY KEY,
    estado_hash TEXT UNIQUE NOT NULL,
    proveedor VARCHAR(20) NOT NULL,
    fecha_expiracion TIMESTAMPTZ NOT NULL,
    usado BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (proveedor IN ('google', 'facebook'))
);

-- Tabla de códigos OAuth
CREATE TABLE authentication.oauth_codigos (
    id SERIAL PRIMARY KEY,
    cuenta_id INTEGER NOT NULL,
    codigo_hash TEXT UNIQUE NOT NULL,
    fecha_expiracion TIMESTAMPTZ NOT NULL,
    usado BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (cuenta_id)
        REFERENCES authentication.cuentas(id)
        ON DELETE CASCADE
);

-- Seguridad de las tablas
ALTER TABLE authentication.cuentas ENABLE ROW LEVEL SECURITY;
ALTER TABLE authentication.verificaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE authentication.identidades ENABLE ROW LEVEL SECURITY;
ALTER TABLE authentication.oauth_estados ENABLE ROW LEVEL SECURITY;
ALTER TABLE authentication.oauth_codigos ENABLE ROW LEVEL SECURITY;

CREATE TABLE authentication.oauth_verificaciones (
    id SERIAL PRIMARY KEY,
    proveedor VARCHAR(20) NOT NULL,
    proveedor_id VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(255) NOT NULL,
    solicitud_hash TEXT UNIQUE NOT NULL,
    codigo_hash TEXT NOT NULL,
    fecha_expiracion TIMESTAMPTZ NOT NULL,
    intentos INTEGER NOT NULL DEFAULT 0,
    usado BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (proveedor IN ('google', 'facebook'))
);

ALTER TABLE authentication.oauth_verificaciones
ENABLE ROW LEVEL SECURITY;