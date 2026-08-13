-- Cozy Café SQL — esquema de práctica
PRAGMA foreign_keys = ON;

CREATE TABLE clientes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  apellido TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  edad INTEGER NOT NULL,
  barrio TEXT NOT NULL,
  fecha_registro DATE NOT NULL
);

CREATE TABLE empleados (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  cargo TEXT NOT NULL,
  turno TEXT NOT NULL
);

CREATE TABLE mesas (
  id INTEGER PRIMARY KEY,
  numero INTEGER NOT NULL UNIQUE,
  capacidad INTEGER NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('libre','ocupada','reservada'))
);

CREATE TABLE productos (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL,
  precio DECIMAL(10,2) NOT NULL CHECK (precio >= 0),
  stock INTEGER NOT NULL CHECK (stock >= 0)
);

CREATE TABLE pedidos (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL,
  mesa_id INTEGER,
  empleado_id INTEGER,
  fecha DATE NOT NULL,
  total DECIMAL(10,2) NOT NULL CHECK (total >= 0),
  estado TEXT NOT NULL CHECK (estado IN ('pendiente','preparando','listo','entregado','cancelado')),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id),
  FOREIGN KEY (mesa_id) REFERENCES mesas(id),
  FOREIGN KEY (empleado_id) REFERENCES empleados(id)
);

CREATE TABLE detalle_pedido (
  id INTEGER PRIMARY KEY,
  pedido_id INTEGER NOT NULL,
  producto_id INTEGER NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio DECIMAL(10,2) NOT NULL CHECK (precio >= 0),
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);
