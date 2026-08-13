/**
 * challenge.js
 * ---------------------------------------------------------------------------
 * Banco de retos aleatorios para el Modo Desafío.
 *
 * Cada reto se valida por el resultado de la consulta, no por coincidencia
 * literal del texto SQL.
 * ---------------------------------------------------------------------------
 */

const CHALLENGES = [
  {
    prompt: 'Encuentra los 5 productos más caros (nombre y precio).',
    solution: 'SELECT nombre, precio FROM productos ORDER BY precio DESC LIMIT 5;',
    difficulty: 'facil',
    seconds: 60,
    xp: 100
  },
  {
    prompt: 'Cuenta cuántos clientes hay en cada barrio (barrio, total).',
    solution: 'SELECT barrio, COUNT(*) AS total FROM clientes GROUP BY barrio;',
    difficulty: 'facil',
    seconds: 60,
    xp: 100
  },
  {
    prompt: "Encuentra los productos de la categoría 'Cafés' con stock mayor a 10.",
    solution: "SELECT * FROM productos WHERE categoria = 'Cafés' AND stock > 10;",
    difficulty: 'facil',
    seconds: 45,
    xp: 100
  },
  {
    prompt: "Encuentra los pedidos con estado 'cancelado', ordenados por fecha descendente.",
    solution: "SELECT * FROM pedidos WHERE estado = 'cancelado' ORDER BY fecha DESC;",
    difficulty: 'facil',
    seconds: 45,
    xp: 100
  },
  {
    prompt: 'Muestra el nombre de cada cliente junto al total de cada uno de sus pedidos (clientes.nombre, pedidos.total).',
    solution: 'SELECT clientes.nombre, pedidos.total\nFROM clientes\nJOIN pedidos ON clientes.id = pedidos.cliente_id;',
    difficulty: 'intermedio',
    seconds: 90,
    xp: 200
  },
  {
    prompt: 'Calcula el precio promedio por categoría (categoria, promedio) y muestra solo las categorías con promedio mayor a 10000.',
    solution: 'SELECT categoria, AVG(precio) AS promedio\nFROM productos\nGROUP BY categoria\nHAVING AVG(precio) > 10000;',
    difficulty: 'intermedio',
    seconds: 90,
    xp: 200
  },
  {
    prompt: 'Encuentra los clientes que nunca han hecho un pedido (usa LEFT JOIN y WHERE ... IS NULL).',
    solution: 'SELECT clientes.*\nFROM clientes\nLEFT JOIN pedidos ON clientes.id = pedidos.cliente_id\nWHERE pedidos.id IS NULL;',
    difficulty: 'intermedio',
    seconds: 120,
    xp: 200
  },
  {
    prompt: 'Encuentra los productos con precio mayor al promedio general de precios (usa subconsulta).',
    solution: 'SELECT * FROM productos WHERE precio > (SELECT AVG(precio) FROM productos);',
    difficulty: 'intermedio',
    seconds: 90,
    xp: 200
  },
  {
    prompt: 'Para cada cliente que tenga pedidos, muestra su nombre y el total de dinero que ha gastado en pedidos no cancelados.',
    solution: "SELECT clientes.nombre, COALESCE(SUM(CASE WHEN pedidos.estado != 'cancelado' THEN pedidos.total ELSE 0 END), 0) AS total_gastado\nFROM clientes\nLEFT JOIN pedidos ON clientes.id = pedidos.cliente_id\nGROUP BY clientes.id, clientes.nombre;",
    difficulty: 'dificil',
    seconds: 150,
    xp: 300
  },
  {
    prompt: 'Encuentra, para cada categoría, el producto más caro usando RANK() (categoria, nombre, precio, ranking), filtrando solo ranking = 1.',
    solution: "SELECT categoria, nombre, precio, ranking FROM (\n  SELECT categoria, nombre, precio,\n    RANK() OVER (PARTITION BY categoria ORDER BY precio DESC) AS ranking\n  FROM productos\n) sub\nWHERE ranking = 1;",
    difficulty: 'dificil',
    seconds: 180,
    xp: 300
  },
  {
    prompt: 'Usando una CTE, calcula el total de ingresos por producto (suma de cantidad*precio en detalle_pedido) y muestra los 5 productos con mayor ingreso.',
    solution: 'WITH ingresos AS (\n  SELECT producto_id, SUM(cantidad * precio) AS ingreso_total\n  FROM detalle_pedido\n  GROUP BY producto_id\n)\nSELECT productos.nombre, ingresos.ingreso_total\nFROM ingresos\nJOIN productos ON productos.id = ingresos.producto_id\nORDER BY ingresos.ingreso_total DESC\nLIMIT 5;',
    difficulty: 'experto',
    seconds: 240,
    xp: 400
  },
  {
    prompt: 'Encuentra los clientes cuyo gasto total en pedidos no cancelados sea mayor al gasto promedio de todos los clientes, incluyendo quienes no han comprado.',
    solution: "WITH gasto AS (\n  SELECT clientes.id, clientes.nombre,\n    COALESCE(SUM(CASE WHEN pedidos.estado != 'cancelado' THEN pedidos.total ELSE 0 END), 0) AS total_gastado\n  FROM clientes\n  LEFT JOIN pedidos ON clientes.id = pedidos.cliente_id\n  GROUP BY clientes.id, clientes.nombre\n)\nSELECT nombre, total_gastado\nFROM gasto\nWHERE total_gastado > (SELECT AVG(total_gastado) FROM gasto);",
    difficulty: 'experto',
    seconds: 240,
    xp: 400
  }
];

const Challenge = (() => {
  function getRandom(difficulty) {
    const pool = difficulty
      ? CHALLENGES.filter(c => c.difficulty === difficulty)
      : CHALLENGES;

    const source = pool.length ? pool : CHALLENGES;
    return source[Math.floor(Math.random() * source.length)];
  }

  return {
    getRandom,
    all: CHALLENGES
  };
})();
