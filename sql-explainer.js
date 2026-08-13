/**
 * sql-explainer.js
 * ---------------------------------------------------------------------------
 * Diccionario y explicador ligero de SQL para Cozy Café.
 * No intenta ser un parser completo: reconoce las cláusulas más comunes y
 * devuelve explicaciones pedagógicas seguras para mostrar en la interfaz.
 * ---------------------------------------------------------------------------
 */

const SQL_DICTIONARY = [
  {
    term: 'SELECT',
    description: 'Indica las columnas, expresiones o funciones que quieres obtener.',
    syntax: 'SELECT columna1, columna2 FROM tabla;'
  },
  {
    term: 'FROM',
    description: 'Indica la tabla o fuente desde la que se obtendrán los datos.',
    syntax: 'SELECT * FROM productos;'
  },
  {
    term: 'WHERE',
    description: 'Filtra filas antes de agrupar o calcular agregaciones.',
    syntax: "WHERE precio > 10000"
  },
  {
    term: 'AND / OR / NOT',
    description: 'Permiten combinar o negar condiciones.',
    syntax: "WHERE categoria = 'Cafés' AND stock > 10"
  },
  {
    term: 'BETWEEN',
    description: 'Filtra valores dentro de un rango inclusivo.',
    syntax: 'WHERE edad BETWEEN 18 AND 30'
  },
  {
    term: 'IN',
    description: 'Comprueba si un valor pertenece a una lista o subconsulta.',
    syntax: "WHERE barrio IN ('Cabecera', 'Sotomayor')"
  },
  {
    term: 'LIKE',
    description: 'Busca patrones de texto mediante comodines como % y _.',
    syntax: "WHERE nombre LIKE '%an%'"
  },
  {
    term: 'IS NULL',
    description: 'Comprueba si un valor es NULL.',
    syntax: 'WHERE mesa_id IS NULL'
  },
  {
    term: 'ORDER BY',
    description: 'Ordena las filas resultantes.',
    syntax: 'ORDER BY precio DESC'
  },
  {
    term: 'LIMIT',
    description: 'Limita la cantidad de filas devueltas.',
    syntax: 'LIMIT 5'
  },
  {
    term: 'GROUP BY',
    description: 'Agrupa filas con valores iguales para poder usar agregaciones.',
    syntax: 'GROUP BY categoria'
  },
  {
    term: 'HAVING',
    description: 'Filtra grupos después de aplicar GROUP BY.',
    syntax: 'HAVING COUNT(*) > 3'
  },
  {
    term: 'JOIN',
    description: 'Combina filas de tablas relacionadas mediante una condición.',
    syntax: 'JOIN pedidos ON clientes.id = pedidos.cliente_id'
  },
  {
    term: 'LEFT JOIN',
    description: 'Conserva todas las filas de la tabla izquierda aunque no tengan coincidencia.',
    syntax: 'LEFT JOIN pedidos ON clientes.id = pedidos.cliente_id'
  },
  {
    term: 'INNER JOIN',
    description: 'Devuelve únicamente las filas que tienen coincidencia en ambas tablas.',
    syntax: 'INNER JOIN detalle_pedido ON productos.id = detalle_pedido.producto_id'
  },
  {
    term: 'COUNT',
    description: 'Cuenta filas o valores.',
    syntax: 'COUNT(*) AS total'
  },
  {
    term: 'SUM',
    description: 'Suma valores numéricos.',
    syntax: 'SUM(total) AS ingresos'
  },
  {
    term: 'AVG',
    description: 'Calcula un promedio.',
    syntax: 'AVG(precio) AS precio_promedio'
  },
  {
    term: 'MIN / MAX',
    description: 'Obtienen el valor mínimo o máximo.',
    syntax: 'MIN(precio), MAX(precio)'
  },
  {
    term: 'CASE',
    description: 'Crea lógica condicional dentro de una consulta.',
    syntax: "CASE WHEN stock = 0 THEN 'Agotado' ELSE 'Disponible' END"
  },
  {
    term: 'WITH / CTE',
    description: 'Define una consulta temporal con nombre que puedes reutilizar.',
    syntax: 'WITH resumen AS (...) SELECT * FROM resumen;'
  },
  {
    term: 'OVER / PARTITION BY',
    description: 'Permite usar funciones de ventana sin perder las filas individuales.',
    syntax: 'SUM(total) OVER (PARTITION BY cliente_id)'
  },
  {
    term: 'ROW_NUMBER',
    description: 'Asigna un número consecutivo a cada fila dentro de una ventana.',
    syntax: 'ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY fecha DESC)'
  },
  {
    term: 'RANK',
    description: 'Asigna posiciones y conserva empates.',
    syntax: 'RANK() OVER (PARTITION BY categoria ORDER BY precio DESC)'
  },
  {
    term: 'INSERT',
    description: 'Agrega una nueva fila a una tabla.',
    syntax: "INSERT INTO clientes (nombre) VALUES ('Ana');"
  },
  {
    term: 'UPDATE',
    description: 'Modifica filas existentes.',
    syntax: "UPDATE pedidos SET estado = 'entregado' WHERE id = 1;"
  },
  {
    term: 'DELETE',
    description: 'Elimina filas que cumplen una condición.',
    syntax: 'DELETE FROM clientes WHERE id = 100;'
  },
  {
    term: 'CREATE VIEW',
    description: 'Crea una vista reutilizable basada en una consulta.',
    syntax: 'CREATE VIEW nombre AS SELECT ...;'
  },
  {
    term: 'CREATE INDEX',
    description: 'Crea un índice para ayudar a acelerar búsquedas sobre una o más columnas.',
    syntax: 'CREATE INDEX idx_nombre ON productos(categoria);'
  },
  {
    term: 'BEGIN / COMMIT / ROLLBACK',
    description: 'Permiten iniciar, confirmar o deshacer una transacción.',
    syntax: 'BEGIN; UPDATE ...; COMMIT;'
  }
];

const BUENAS_PRACTICAS = [
  'Selecciona solo las columnas que realmente necesitas cuando no haga falta usar SELECT *.',
  'Usa alias claros para que las consultas con varias tablas sean fáciles de leer.',
  'Indenta JOIN, WHERE, GROUP BY y HAVING cuando una consulta tenga varias líneas.',
  'Usa ORDER BY cuando el orden del resultado sea importante; SQL no garantiza un orden sin él.',
  'Prefiere condiciones explícitas en JOIN para evitar combinaciones accidentales.',
  'Antes de UPDATE o DELETE, prueba primero el mismo filtro con un SELECT.',
  'Usa transacciones cuando varias operaciones deban confirmarse juntas.',
  'Evita guardar datos duplicados cuando una relación entre tablas puede resolver el problema.',
  'Recuerda que WHERE filtra filas y HAVING filtra grupos.',
  'Escribe consultas que puedas explicar: si una consulta es difícil de leer, divídela en pasos o usa una CTE.'
];

const QueryExplainer = (() => {
  const CLAUSES = [
    ['WITH', 'WITH / CTE', 'Define una consulta temporal con nombre antes de la consulta principal.'],
    ['SELECT', 'SELECT', 'Indica qué columnas o expresiones quieres obtener.'],
    ['FROM', 'FROM', 'Indica de qué tabla o fuente salen los datos.'],
    ['INNER\\s+JOIN|LEFT\\s+JOIN|RIGHT\\s+JOIN|FULL\\s+JOIN|JOIN', 'JOIN', 'Combina datos de tablas relacionadas usando una condición ON.'],
    ['WHERE', 'WHERE', 'Filtra filas antes de GROUP BY.'],
    ['GROUP\\s+BY', 'GROUP BY', 'Agrupa filas con valores iguales para calcular agregaciones.'],
    ['HAVING', 'HAVING', 'Filtra los grupos resultantes después de GROUP BY.'],
    ['DISTINCT', 'DISTINCT', 'Elimina filas duplicadas del resultado.'],
    ['ORDER\\s+BY', 'ORDER BY', 'Ordena el resultado final según una o más expresiones.'],
    ['LIMIT', 'LIMIT', 'Restringe cuántas filas se devuelven.'],
    ['INSERT\\s+INTO', 'INSERT INTO', 'Indica que se agregará una nueva fila.'],
    ['VALUES', 'VALUES', 'Contiene los valores que se insertarán.'],
    ['UPDATE', 'UPDATE', 'Indica qué tabla será modificada.'],
    ['SET', 'SET', 'Indica los nuevos valores de las columnas en un UPDATE.'],
    ['DELETE\\s+FROM', 'DELETE FROM', 'Indica qué tabla tendrá filas eliminadas.'],
    ['CREATE\\s+VIEW', 'CREATE VIEW', 'Crea una vista basada en una consulta.'],
    ['CREATE\\s+INDEX', 'CREATE INDEX', 'Crea un índice sobre una tabla.']
  ];

  function clauseMatches(sql) {
    const matches = [];

    CLAUSES.forEach(([pattern, label, fallback]) => {
      const regex = new RegExp(`\\b(?:${pattern})\\b`, 'gi');
      let match;

      while ((match = regex.exec(sql)) !== null) {
        matches.push({
          index: match.index,
          end: regex.lastIndex,
          clause: label,
          fallback
        });
      }
    });

    return matches
      .sort((a, b) => a.index - b.index || b.end - a.end)
      .filter((match, index, array) => {
        if (index === 0) return true;
        const previous = array[index - 1];
        return match.index >= previous.end;
      });
  }

  function explain(sql) {
    const text = String(sql || '').trim();
    if (!text) return [];

    const matches = clauseMatches(text);
    if (!matches.length) return [];

    return matches.map((match, index) => {
      const next = matches[index + 1];
      const end = next ? next.index : text.length;
      const fragment = text
        .slice(match.end, end)
        .trim()
        .replace(/;+$/, '')
        .trim();

      return {
        clause: match.clause,
        text: fragment
          ? `${match.clause} ${fragment}`
          : match.clause,
        explanation: match.fallback
      };
    });
  }

  return { explain };
})();
