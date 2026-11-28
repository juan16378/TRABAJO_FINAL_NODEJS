-- Registrar personas
INSERT INTO personal_management.usuario
(nombre, apellido, fecha_nacimiento, ciudad)
VALUES
('Carlos', 'Pérez', '2000-05-15', 'Medellín'),
('Laura', 'Gómez', '2002-08-20', 'Copacabana'),
('Andrés', 'García', '1998-03-10', 'Bello');

-- Registrar redes sociales
INSERT INTO personal_management.red_social (nombre)
VALUES
('Facebook'),
('Instagram'),
('TikTok'),
('LinkedIn');

-- Registrar teléfonos
INSERT INTO personal_management.telefono
(usuario_id, numero, tipo)
VALUES
(1, '3000000001', 'Celular'),
(2, '3000000002', 'Celular'),
(3, '3000000003', 'Trabajo');

-- Registrar perfiles sociales
INSERT INTO personal_management.perfil_social
(usuario_id, red_social_id, url_perfil)
VALUES
(1, 1, 'https://example.com/carlos'),
(2, 2, 'https://example.com/laura'),
(3, 3, 'https://example.com/andres');