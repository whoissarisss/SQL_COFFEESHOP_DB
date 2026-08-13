/**
 * lessons.js
 * ---------------------------------------------------------------------------
 * Contenido del curso. Cada NIVEL contiene una o más LECCIONES.
 * Cada lección sigue la estructura pedagógica pedida:
 *   qué es -> para qué sirve -> sintaxis -> ejemplo -> ejercicio
 *
 * Un ejercicio se valida ejecutando `solution` y comparando su resultado
 * con el resultado de la consulta que escribe el estudiante (ver exercises.js),
 * así que cualquier consulta correcta y equivalente es aceptada, no solo
 * una coincidencia de texto exacta.
 * ---------------------------------------------------------------------------
 */

const LESSONS = [
  // ==========================================================================
  {
    id: 1,
    title: 'Fundamentos',
    icon: '🧱',
    lessons: [
      {
        id: '1-1',
        title: '¿Qué es SQL y una base de datos?',
        what: 'SQL (Structured Query Language) es el lenguaje que usamos para hablar con una base de datos: crear, leer, modificar y borrar información. Una base de datos es un conjunto organizado de tablas, y cada tabla es como una hoja de cálculo con filas (registros) y columnas (campos).',
        why: 'Casi cualquier aplicación real (una tienda, una red social, un banco) guarda su información en una base de datos. Saber SQL te permite consultar y entender esos datos.',
        syntax: 'SELECT columnas FROM tabla;',
        example: 'SELECT * FROM clientes;',
        explanation: 'El asterisco (*) significa "todas las columnas". Esta consulta trae todas las columnas y todas las filas de la tabla clientes.',
        exercise: {
          prompt: 'Muestra todas las columnas y filas de la tabla productos.',
          solution: 'SELECT * FROM productos;',
          hint: 'Usa SELECT * FROM seguido del nombre de la tabla.'
        }
      },
      {
        id: '1-2',
        title: 'Primary Key y Foreign Key',
        what: 'Una PRIMARY KEY (clave primaria) identifica de forma única cada fila de una tabla (por ejemplo, id). Una FOREIGN KEY (clave foránea) es una columna que apunta a la clave primaria de otra tabla, y así se relacionan las tablas entre sí.',
        why: 'Gracias a las claves, "pedidos.cliente_id" puede señalar exactamente a qué fila de "clientes" pertenece cada pedido, sin repetir toda la información del cliente en cada pedido.',
        syntax: 'columna INTEGER PRIMARY KEY\ncolumna INTEGER REFERENCES otra_tabla(id)',
        example: 'SELECT id, nombre FROM clientes WHERE id = 1;',
        explanation: 'El id es la clave primaria de clientes: siempre identifica a un único cliente.',
        exercise: {
          prompt: 'Selecciona el id y el cliente_id de todos los pedidos (para ver cómo cada pedido "apunta" a un cliente).',
          solution: 'SELECT id, cliente_id FROM pedidos;',
          hint: 'cliente_id es la foreign key hacia clientes.'
        }
      },
      {
        id: '1-3',
        title: 'SELECT, FROM y columnas específicas',
        what: 'SELECT indica qué columnas quieres ver, y FROM indica de qué tabla. No siempre necesitas todas las columnas.',
        why: 'Seleccionar solo lo que necesitas hace las consultas más rápidas y los resultados más fáciles de leer.',
        syntax: 'SELECT columna1, columna2\nFROM tabla;',
        example: 'SELECT nombre, edad\nFROM clientes;',
        explanation: 'Solo se muestran las columnas nombre y edad, en ese orden, para cada cliente.',
        exercise: {
          prompt: 'Selecciona únicamente el nombre y la categoría de todos los productos.',
          solution: 'SELECT nombre, categoria FROM productos;',
          hint: 'Escribe los nombres de columna separados por coma.'
        }
      },
      {
        id: '1-4',
        title: 'WHERE: filtrar filas',
        what: 'WHERE filtra las filas y solo deja las que cumplen una condición.',
        why: 'Rara vez quieres TODOS los datos: normalmente buscas algo específico, como "clientes mayores de 18 años".',
        syntax: 'SELECT columnas\nFROM tabla\nWHERE condición;',
        example: 'SELECT *\nFROM clientes\nWHERE edad > 18;',
        explanation: 'Solo se devuelven las filas donde la columna edad es mayor a 18.',
        exercise: {
          prompt: 'Obtén todos los productos cuyo stock sea igual a 0 (agotados).',
          solution: 'SELECT * FROM productos WHERE stock = 0;',
          hint: 'La igualdad en SQL se escribe con un solo signo =.'
        }
      },
      {
        id: '1-5',
        title: 'ORDER BY y LIMIT',
        what: 'ORDER BY ordena los resultados por una o más columnas (ASC ascendente, DESC descendente). LIMIT restringe cuántas filas se devuelven.',
        why: 'Sirve para responder preguntas como "los 5 productos más caros" o "los clientes más recientes".',
        syntax: 'SELECT columnas\nFROM tabla\nORDER BY columna DESC\nLIMIT n;',
        example: 'SELECT nombre, precio\nFROM productos\nORDER BY precio DESC\nLIMIT 5;',
        explanation: 'Ordena los productos del más caro al más barato y muestra solo los primeros 5.',
        exercise: {
          prompt: 'Muestra los 3 clientes más jóvenes (nombre y edad), ordenados de menor a mayor edad.',
          solution: 'SELECT nombre, edad FROM clientes ORDER BY edad ASC LIMIT 3;',
          hint: 'ASC es ascendente (de menor a mayor). LIMIT 3 deja solo las primeras 3 filas.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 2,
    title: 'Filtros',
    icon: '🔍',
    lessons: [
      {
        id: '2-1',
        title: 'Operadores de comparación',
        what: 'SQL soporta =, >, <, >=, <=, <> (distinto de) para comparar valores.',
        why: 'Son la base de cualquier condición WHERE.',
        syntax: 'WHERE columna operador valor',
        example: 'SELECT * FROM productos WHERE precio >= 10000;',
        explanation: 'Devuelve los productos cuyo precio es 100000 o más.',
        exercise: {
          prompt: 'Encuentra los pedidos cuyo estado sea distinto de "cancelado".',
          solution: "SELECT * FROM pedidos WHERE estado <> 'cancelado';",
          hint: 'El operador "distinto de" en SQL es <> (a veces también !=).'
        }
      },
      {
        id: '2-2',
        title: 'AND, OR, NOT',
        what: 'AND exige que se cumplan todas las condiciones, OR exige que se cumpla al menos una, y NOT invierte una condición.',
        why: 'Permiten combinar varias condiciones para búsquedas más precisas.',
        syntax: 'WHERE condición1 AND condición2\nWHERE condición1 OR condición2',
        example: "SELECT * FROM clientes\nWHERE barrio = 'Cabecera' AND edad > 25;",
        explanation: 'Solo se muestran clientes que viven en Cabecera Y que además tienen más de 25 años.',
        exercise: {
          prompt: "Obtén los clientes que vivan en los barrios 'Cabecera' o 'Sotomayor'.",
          solution: "SELECT * FROM clientes WHERE barrio = 'Cabecera' OR barrio = 'Sotomayor';",
          hint: 'Con OR basta con que se cumpla una de las dos condiciones.'
        }
      },
      {
        id: '2-3',
        title: 'BETWEEN e IN',
        what: 'BETWEEN filtra un rango de valores (inclusivo). IN filtra por una lista de valores posibles.',
        why: 'Evitan escribir muchas condiciones OR seguidas.',
        syntax: 'WHERE columna BETWEEN valor1 AND valor2\nWHERE columna IN (valor1, valor2, ...)',
        example: "SELECT * FROM productos\nWHERE categoria IN ('Cafés', 'Bebidas frías');",
        explanation: 'Trae los productos cuya categoría sea Cafés o Bebidas frías, sin necesidad de dos OR.',
        exercise: {
          prompt: 'Encuentra los clientes con edad entre 20 y 30 años (incluyendo ambos extremos).',
          solution: 'SELECT * FROM clientes WHERE edad BETWEEN 20 AND 30;',
          hint: 'BETWEEN incluye los dos valores del rango.'
        }
      },
      {
        id: '2-4',
        title: 'LIKE y patrones de texto',
        what: 'LIKE busca coincidencias de texto usando comodines: % representa cualquier cantidad de caracteres (incluido ninguno), y _ representa exactamente un carácter.',
        why: 'Es la forma de hacer búsquedas de texto flexibles, como "nombres que empiezan por A".',
        syntax: "WHERE columna LIKE 'patrón'",
        example: "SELECT * FROM clientes\nWHERE nombre LIKE 'A%';",
        explanation: "'A%' significa: empieza por 'A' y luego cualquier cosa. Para 'termina en a' usarías '%a', y para 'contiene an' usarías '%an%'.",
        exercise: {
          prompt: 'Encuentra los clientes cuyo nombre contenga la subcadena "an" en cualquier parte.',
          solution: "SELECT * FROM clientes WHERE nombre LIKE '%an%';",
          hint: 'Coloca % antes y después del texto que buscas para indicar "contiene".'
        }
      },
      {
        id: '2-5',
        title: 'IS NULL y LENGTH()',
        what: 'IS NULL comprueba si un valor está vacío/ausente (nunca se usa "= NULL"). LENGTH() devuelve cuántos caracteres tiene un texto, útil para filtrar por longitud de nombre.',
        why: 'Los datos del mundo real suelen tener valores faltantes, y a veces necesitas filtrar por el tamaño de un texto.',
        syntax: 'WHERE columna IS NULL\nWHERE LENGTH(columna) > n',
        example: 'SELECT nombre FROM clientes\nWHERE LENGTH(nombre) > 6;',
        explanation: 'Muestra los nombres que tienen más de 6 caracteres.',
        exercise: {
          prompt: 'Encuentra los productos cuyo nombre tenga exactamente 5 caracteres de longitud.',
          solution: 'SELECT * FROM productos WHERE LENGTH(nombre) = 5;',
          hint: 'LENGTH(nombre) = 5 compara la cantidad exacta de caracteres.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 3,
    title: 'Funciones',
    icon: '🧰',
    lessons: [
      {
        id: '3-1',
        title: 'Funciones de texto',
        what: 'UPPER() convierte a mayúsculas, LOWER() a minúsculas, SUBSTR() extrae una parte de un texto, TRIM() elimina espacios sobrantes.',
        why: 'Sirven para normalizar y transformar texto, por ejemplo al mostrar nombres siempre en mayúscula.',
        syntax: 'SELECT UPPER(columna) FROM tabla;',
        example: 'SELECT nombre, UPPER(barrio) AS barrio_mayus\nFROM clientes;',
        explanation: 'AS le da un alias a la columna calculada, en este caso "barrio_mayus", con el texto en mayúsculas.',
        exercise: {
          prompt: 'Muestra el nombre de cada producto en minúsculas, con el alias nombre_minuscula.',
          solution: 'SELECT LOWER(nombre) AS nombre_minuscula FROM productos;',
          hint: 'Usa LOWER(columna) AS alias.'
        }
      },
      {
        id: '3-2',
        title: 'Funciones numéricas',
        what: 'ROUND() redondea un número, ABS() da el valor absoluto, CEIL() redondea hacia arriba y FLOOR() redondea hacia abajo.',
        why: 'Útiles para mostrar precios o promedios de forma más legible.',
        syntax: 'SELECT ROUND(columna, decimales) FROM tabla;',
        example: 'SELECT nombre, ROUND(precio / 1000.0, 1) AS precio_en_miles\nFROM productos;',
        explanation: 'Divide el precio entre 1000 y lo redondea a 1 decimal, para expresarlo "en miles".',
        exercise: {
          prompt: 'Muestra el nombre y el precio de cada producto redondeado a 0 decimales, con el alias precio_redondeado.',
          solution: 'SELECT nombre, ROUND(precio, 0) AS precio_redondeado FROM productos;',
          hint: 'ROUND(precio, 0) redondea sin decimales.'
        }
      },
      {
        id: '3-3',
        title: 'Funciones de agregación',
        what: 'COUNT() cuenta filas, SUM() suma valores, AVG() calcula el promedio, MIN() y MAX() dan el menor y mayor valor.',
        why: 'Son la base para responder preguntas como "¿cuántos clientes hay?" o "¿cuál es el precio promedio?".',
        syntax: 'SELECT COUNT(*) FROM tabla;\nSELECT AVG(columna) FROM tabla;',
        example: 'SELECT COUNT(*) AS total_clientes,\n       AVG(edad) AS edad_promedio\nFROM clientes;',
        explanation: 'COUNT(*) cuenta todas las filas; AVG(edad) calcula el promedio de la columna edad. Ambas dan un único resultado (una fila).',
        exercise: {
          prompt: 'Calcula el precio máximo y el precio mínimo de todos los productos, con los alias precio_max y precio_min.',
          solution: 'SELECT MAX(precio) AS precio_max, MIN(precio) AS precio_min FROM productos;',
          hint: 'MAX() y MIN() se pueden usar en el mismo SELECT.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 4,
    title: 'GROUP BY y HAVING',
    icon: '📊',
    lessons: [
      {
        id: '4-1',
        title: 'GROUP BY: agrupar filas',
        what: 'GROUP BY agrupa las filas que comparten un mismo valor en una columna, para poder aplicarles funciones de agregación por grupo.',
        why: 'Responde preguntas como "¿cuántos clientes hay por barrio?" en lugar de un único total general.',
        syntax: 'SELECT columna, FUNCION_AGREGADA(otra_columna)\nFROM tabla\nGROUP BY columna;',
        example: 'SELECT barrio, COUNT(*) AS total\nFROM clientes\nGROUP BY barrio;',
        explanation: 'Agrupa los clientes por barrio y cuenta cuántos hay en cada una.',
        exercise: {
          prompt: 'Calcula el precio promedio de los productos, agrupado por categoría (alias precio_promedio).',
          solution: 'SELECT categoria, AVG(precio) AS precio_promedio FROM productos GROUP BY categoria;',
          hint: 'GROUP BY categoria agrupa antes de calcular el promedio.'
        }
      },
      {
        id: '4-2',
        title: 'HAVING: filtrar grupos',
        what: 'HAVING filtra DESPUÉS de agrupar, sobre el resultado de una función de agregación. WHERE filtra filas individuales ANTES de agrupar; HAVING filtra grupos ya formados.',
        why: 'No puedes escribir "WHERE COUNT(*) > 3" porque WHERE no conoce agregaciones todavía; para eso existe HAVING.',
        syntax: 'SELECT columna, COUNT(*)\nFROM tabla\nGROUP BY columna\nHAVING COUNT(*) > n;',
        example: 'SELECT barrio, COUNT(*) AS total\nFROM clientes\nGROUP BY barrio\nHAVING COUNT(*) > 3;',
        explanation: 'Primero agrupa por barrio, cuenta clientes por grupo, y luego deja solo las barrios con más de 3 clientes.',
        exercise: {
          prompt: 'Encuentra las categorías de productos que tengan más de 3 productos (columnas categoria y total).',
          solution: 'SELECT categoria, COUNT(*) AS total FROM productos GROUP BY categoria HAVING COUNT(*) > 3;',
          hint: 'Agrupa por categoria y filtra el conteo con HAVING, no con WHERE.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 5,
    title: 'JOIN',
    icon: '🔗',
    lessons: [
      {
        id: '5-1',
        title: 'INNER JOIN: combinar tablas relacionadas',
        what: 'JOIN combina filas de dos tablas usando una columna en común (normalmente una clave primaria y su clave foránea). INNER JOIN solo devuelve las filas que tienen coincidencia en ambas tablas.',
        why: 'Los datos reales están repartidos en varias tablas (clientes, pedidos, productos...). JOIN es la herramienta que las vuelve a unir para responder preguntas completas, como "¿qué compró cada cliente?".',
        syntax: 'SELECT columnas\nFROM tabla1\nINNER JOIN tabla2\n  ON tabla1.columna = tabla2.columna;',
        example: 'SELECT clientes.nombre, pedidos.total\nFROM clientes\nINNER JOIN pedidos\n  ON clientes.id = pedidos.cliente_id;',
        explanation: 'Por cada pedido, busca el cliente cuyo id coincide con cliente_id, y muestra el nombre del cliente junto al total del pedido. Los clientes sin pedidos NO aparecen.',
        exercise: {
          prompt: 'Muestra el nombre del producto y la cantidad comprada, combinando productos con detalle_pedido.',
          solution: 'SELECT productos.nombre, detalle_pedido.cantidad\nFROM productos\nINNER JOIN detalle_pedido\n  ON productos.id = detalle_pedido.producto_id;',
          hint: 'La relación es productos.id = detalle_pedido.producto_id.'
        }
      },
      {
        id: '5-2',
        title: 'LEFT JOIN: conservar todo de la tabla izquierda',
        what: 'LEFT JOIN devuelve TODAS las filas de la tabla de la izquierda, y si no hay coincidencia en la tabla de la derecha, rellena esas columnas con NULL.',
        why: 'Sirve para preguntas como "¿qué clientes NUNCA han hecho un pedido?", que un INNER JOIN no puede responder porque descarta lo que no coincide.',
        syntax: 'SELECT columnas\nFROM tabla1\nLEFT JOIN tabla2\n  ON tabla1.columna = tabla2.columna;',
        example: 'SELECT clientes.nombre, pedidos.id AS pedido_id\nFROM clientes\nLEFT JOIN pedidos\n  ON clientes.id = pedidos.cliente_id\nWHERE pedidos.id IS NULL;',
        explanation: 'Conserva todos los clientes; para los que no tienen pedidos, pedidos.id queda en NULL, así que el WHERE final aísla justamente a los clientes sin pedidos.',
        exercise: {
          prompt: 'Usando LEFT JOIN entre clientes y pedidos, muestra el nombre de cada cliente junto al id de pedido (pedidos.id), incluyendo clientes sin pedidos.',
          solution: 'SELECT clientes.nombre, pedidos.id\nFROM clientes\nLEFT JOIN pedidos\n  ON clientes.id = pedidos.cliente_id;',
          hint: 'No agregues WHERE: queremos ver también a quienes no tienen pedidos (pedidos.id en NULL).'
        }
      },
      {
        id: '5-3',
        title: 'Encadenar varios JOIN',
        what: 'Puedes unir más de dos tablas encadenando varios JOIN, siguiendo la cadena de relaciones: clientes → pedidos → detalle_pedido → productos.',
        why: 'Las preguntas de negocio reales casi siempre cruzan varias tablas a la vez, por ejemplo "qué producto compró cada cliente y cuándo".',
        syntax: 'SELECT columnas\nFROM tabla1\nJOIN tabla2 ON ...\nJOIN tabla3 ON ...;',
        example: 'SELECT clientes.nombre, productos.nombre AS producto, detalle_pedido.cantidad\nFROM clientes\nJOIN pedidos ON clientes.id = pedidos.cliente_id\nJOIN detalle_pedido ON pedidos.id = detalle_pedido.pedido_id\nJOIN productos ON detalle_pedido.producto_id = productos.id;',
        explanation: 'Sigue la cadena completa de relaciones para mostrar, por cada línea de compra, quién la hizo y qué producto es.',
        exercise: {
          prompt: 'Muestra el nombre del cliente y el estado del pedido (pedidos.estado) para todos los pedidos con estado "entregado", uniendo clientes y pedidos.',
          solution: "SELECT clientes.nombre, pedidos.estado\nFROM clientes\nJOIN pedidos ON clientes.id = pedidos.cliente_id\nWHERE pedidos.estado = 'entregado';",
          hint: 'Primero une las tablas, luego filtra con WHERE por el estado.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 6,
    title: 'INSERT, UPDATE, DELETE',
    icon: '✏️',
    lessons: [
      {
        id: '6-1',
        title: 'INSERT: agregar filas',
        what: 'INSERT agrega una nueva fila a una tabla, indicando las columnas y sus valores.',
        why: 'Es como llenar los datos por primera vez, por ejemplo cuando un nuevo cliente se registra.',
        syntax: "INSERT INTO tabla (col1, col2)\nVALUES (valor1, valor2);",
        example: "INSERT INTO productos (id, nombre, categoria, precio, stock)\nVALUES (21, 'Taza térmica', 'Cafetería', 45900, 30);",
        explanation: 'Crea un nuevo producto con id 21. Ejecuta este ejemplo y luego haz SELECT * FROM productos para verlo.',
        exercise: {
          prompt: "Inserta un nuevo cliente con id 100, nombre 'Prueba', apellido 'Estudiante', email 'prueba@correo.com', edad 30, barrio 'Cabecera' y fecha_registro '2026-01-01'.",
          solution: "INSERT INTO clientes (id, nombre, apellido, email, edad, barrio, fecha_registro)\nVALUES (100, 'Prueba', 'Estudiante', 'prueba@correo.com', 30, 'Cabecera', '2026-01-01');",
          hint: 'Respeta el orden de columnas que declaraste entre paréntesis.'
        }
      },
      {
        id: '6-2',
        title: 'UPDATE: modificar filas',
        what: 'UPDATE cambia el valor de una o más columnas en las filas que cumplan una condición WHERE.',
        why: 'Sirve para actualizar información, como cambiar el precio de un producto.',
        syntax: 'UPDATE tabla\nSET columna = nuevo_valor\nWHERE condición;',
        example: 'UPDATE productos\nSET precio = 50000\nWHERE id = 3;',
        explanation: 'Cambia el precio del producto con id 3 a 50000.',
        exercise: {
          prompt: 'Actualiza el estado a "entregado" para el pedido con id 1.',
          solution: "UPDATE pedidos SET estado = 'entregado' WHERE id = 1;",
          hint: 'No olvides el WHERE: sin él, actualizarías TODAS las filas.'
        }
      },
      {
        id: '6-3',
        title: 'DELETE: eliminar filas',
        what: 'DELETE elimina las filas que cumplen una condición WHERE.',
        why: 'Permite borrar datos que ya no necesitas, como un pedido cancelado hace mucho tiempo.',
        syntax: 'DELETE FROM tabla\nWHERE condición;',
        example: "DELETE FROM productos WHERE stock = 0 AND categoria = 'Bebidas frías';",
        explanation: '⚠️ UPDATE y DELETE sin WHERE afectan TODAS las filas de la tabla. Siempre revisa primero con un SELECT que use la misma condición, antes de ejecutar el UPDATE/DELETE.',
        exercise: {
          prompt: 'Elimina el cliente con id 100 (el que creaste en el ejercicio de INSERT).',
          solution: 'DELETE FROM clientes WHERE id = 100;',
          hint: 'Usa WHERE id = 100 para borrar solo esa fila.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 7,
    title: 'Subconsultas',
    icon: '🪆',
    lessons: [
      {
        id: '7-1',
        title: 'Subconsulta en WHERE',
        what: 'Una subconsulta es un SELECT dentro de otro SELECT. El resultado de la subconsulta se usa como valor de comparación.',
        why: 'Permite comparar cada fila contra un valor calculado dinámicamente, como el promedio, en vez de un número fijo.',
        syntax: 'SELECT columnas FROM tabla\nWHERE columna > (SELECT AGREGADO FROM tabla);',
        example: 'SELECT nombre, precio\nFROM productos\nWHERE precio > (SELECT AVG(precio) FROM productos);',
        explanation: 'La subconsulta calcula el precio promedio, y la consulta externa deja solo los productos más caros que ese promedio.',
        exercise: {
          prompt: 'Encuentra los clientes cuya edad sea mayor al promedio de edad de todos los clientes.',
          solution: 'SELECT * FROM clientes WHERE edad > (SELECT AVG(edad) FROM clientes);',
          hint: 'La subconsulta va entre paréntesis después del operador de comparación.'
        }
      },
      {
        id: '7-2',
        title: 'Subconsultas con IN y EXISTS',
        what: 'IN (subconsulta) comprueba si un valor está dentro de una lista devuelta por otra consulta. EXISTS comprueba si una subconsulta devuelve al menos una fila.',
        why: 'Son la forma natural de preguntar "¿este cliente aparece en la tabla de pedidos?" sin necesidad de JOIN.',
        syntax: 'WHERE columna IN (SELECT columna FROM otra_tabla WHERE ...)',
        example: 'SELECT nombre\nFROM clientes\nWHERE id IN (SELECT cliente_id FROM pedidos);',
        explanation: 'Muestra los clientes cuyo id aparece en la columna cliente_id de la tabla pedidos, es decir, clientes que sí han comprado.',
        exercise: {
          prompt: 'Encuentra los productos cuyo id NO aparece en detalle_pedido (productos que nunca se han vendido). Usa NOT IN.',
          solution: 'SELECT * FROM productos WHERE id NOT IN (SELECT producto_id FROM detalle_pedido);',
          hint: 'NOT IN (subconsulta) es lo opuesto de IN (subconsulta).'
        }
      },
      {
        id: '7-3',
        title: 'Subconsulta correlacionada',
        what: 'Una subconsulta correlacionada hace referencia a una columna de la consulta externa, así que se vuelve a evaluar por cada fila.',
        why: 'Permite comparaciones "fila por fila", como encontrar productos más caros que el promedio de SU PROPIA categoría.',
        syntax: 'SELECT * FROM tabla t1\nWHERE columna > (SELECT AVG(columna) FROM tabla t2 WHERE t2.grupo = t1.grupo);',
        example: 'SELECT nombre, categoria, precio\nFROM productos p1\nWHERE precio > (\n  SELECT AVG(precio) FROM productos p2\n  WHERE p2.categoria = p1.categoria\n);',
        explanation: 'Para cada producto, la subconsulta calcula el precio promedio SOLO de su misma categoría (gracias a p2.categoria = p1.categoria) y lo compara.',
        exercise: {
          prompt: 'Encuentra los pedidos cuyo total sea mayor al promedio de total de pedidos del MISMO estado (usa alias pe1 y pe2 sobre la tabla pedidos).',
          solution: 'SELECT * FROM pedidos pe1\nWHERE total > (\n  SELECT AVG(total) FROM pedidos pe2 WHERE pe2.estado = pe1.estado\n);',
          hint: 'La condición de correlación va dentro de la subconsulta: pe2.estado = pe1.estado.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 8,
    title: 'CASE',
    icon: '🔀',
    lessons: [
      {
        id: '8-1',
        title: 'CASE WHEN: lógica condicional',
        what: 'CASE WHEN ... THEN ... ELSE ... END funciona como un "si/entonces" dentro de una consulta, evaluando condiciones en orden y devolviendo un valor distinto para cada caso.',
        why: 'Permite crear categorías o etiquetas personalizadas a partir de los datos, sin cambiar la tabla original.',
        syntax: 'SELECT columna,\n  CASE\n    WHEN condición1 THEN valor1\n    WHEN condición2 THEN valor2\n    ELSE valor_por_defecto\n  END AS alias\nFROM tabla;',
        example: "SELECT nombre, stock,\n  CASE\n    WHEN stock = 0 THEN 'Agotado'\n    WHEN stock < 10 THEN 'Stock bajo'\n    ELSE 'Stock disponible'\n  END AS estado_stock\nFROM productos;",
        explanation: 'Evalúa las condiciones en orden: si stock es 0 devuelve "Agotado"; si no, pero es menor a 10 devuelve "Stock bajo"; si ninguna aplica, usa el ELSE.',
        exercise: {
          prompt: "Clasifica a los clientes como 'Menor de edad' si edad < 18 o 'Adulto' en caso contrario, mostrando nombre y esa columna con alias categoria_edad.",
          solution: "SELECT nombre,\n  CASE\n    WHEN edad < 18 THEN 'Menor de edad'\n    ELSE 'Adulto'\n  END AS categoria_edad\nFROM clientes;",
          hint: 'Solo necesitas un WHEN y un ELSE.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 9,
    title: 'Fechas',
    icon: '📅',
    lessons: [
      {
        id: '9-1',
        title: 'Filtrar y comparar fechas',
        what: 'Las fechas se guardan como texto en formato AAAA-MM-DD, lo que permite compararlas directamente con >, <, = igual que si fueran texto ordenable.',
        why: 'Preguntas como "pedidos del último año" o "clientes registrados antes de cierta fecha" dependen de comparar fechas.',
        syntax: "WHERE columna_fecha >= 'AAAA-MM-DD'",
        example: "SELECT * FROM pedidos\nWHERE fecha >= '2025-01-01';",
        explanation: 'Devuelve los pedidos realizados desde el 1 de enero de 2025 en adelante.',
        exercise: {
          prompt: "Encuentra los clientes registrados antes del 1 de enero de 2023 (fecha_registro < '2023-01-01').",
          solution: "SELECT * FROM clientes WHERE fecha_registro < '2023-01-01';",
          hint: 'Compara fecha_registro con el texto de fecha entre comillas simples.'
        }
      },
      {
        id: '9-2',
        title: "strftime(): extraer año, mes o día",
        what: "strftime('%Y', columna) extrae el año, '%m' el mes y '%d' el día de una fecha (en SQLite).",
        why: 'Permite agrupar o filtrar por partes de la fecha, como "pedidos por mes" o "clientes registrados en 2024".',
        syntax: "SELECT strftime('%Y', columna_fecha) FROM tabla;",
        example: "SELECT strftime('%Y', fecha) AS anio, COUNT(*) AS total\nFROM pedidos\nGROUP BY anio;",
        explanation: 'Extrae el año de cada pedido y cuenta cuántos pedidos hay por año.',
        exercise: {
          prompt: "Cuenta cuántos clientes se registraron en cada mes del año (usa strftime('%m', fecha_registro) con alias mes, agrupando por mes).",
          solution: "SELECT strftime('%m', fecha_registro) AS mes, COUNT(*) AS total\nFROM clientes\nGROUP BY mes;",
          hint: "strftime('%m', columna) devuelve el mes como texto de dos dígitos."
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 10,
    title: 'CTE (WITH)',
    icon: '🧩',
    lessons: [
      {
        id: '10-1',
        title: 'WITH: consultas con nombre',
        what: 'Una CTE (Common Table Expression) definida con WITH crea una "tabla temporal con nombre" que solo existe durante esa consulta, y a la que puedes referirte como si fuera una tabla normal.',
        why: 'Hace que las consultas complejas sean mucho más fáciles de leer, dividiéndolas en pasos con nombre en lugar de anidar subconsultas.',
        syntax: 'WITH nombre_cte AS (\n  SELECT ...\n)\nSELECT * FROM nombre_cte;',
        example: 'WITH ventas_por_cliente AS (\n  SELECT cliente_id, SUM(total) AS total_gastado\n  FROM pedidos\n  GROUP BY cliente_id\n)\nSELECT clientes.nombre, ventas_por_cliente.total_gastado\nFROM clientes\nJOIN ventas_por_cliente ON clientes.id = ventas_por_cliente.cliente_id;',
        explanation: 'Primero calcula, con nombre "ventas_por_cliente", cuánto ha gastado cada cliente; luego la consulta principal simplemente hace JOIN contra ese resultado ya nombrado.',
        exercise: {
          prompt: "Usando una CTE llamada resumen_categoria que calcule el precio promedio por categoría (columnas categoria, precio_promedio), selecciona todo de esa CTE.",
          solution: 'WITH resumen_categoria AS (\n  SELECT categoria, AVG(precio) AS precio_promedio\n  FROM productos\n  GROUP BY categoria\n)\nSELECT * FROM resumen_categoria;',
          hint: 'Define la CTE con WITH ... AS (...) y luego haz un SELECT * FROM esa CTE.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 11,
    title: 'Window Functions',
    icon: '🪟',
    lessons: [
      {
        id: '11-1',
        title: 'OVER() y PARTITION BY',
        what: 'Las funciones de ventana calculan un valor "sobre una ventana de filas" (OVER) sin colapsar las filas en un solo grupo, a diferencia de GROUP BY. PARTITION BY divide esa ventana en particiones, como un GROUP BY que no agrupa visualmente.',
        why: 'Permiten comparar cada fila con un cálculo agregado (como el total de su grupo) sin perder el detalle de cada fila individual.',
        syntax: 'SELECT columna,\n  FUNCION() OVER (PARTITION BY columna_grupo)\nFROM tabla;',
        example: 'SELECT nombre, categoria, precio,\n  AVG(precio) OVER (PARTITION BY categoria) AS promedio_categoria\nFROM productos;',
        explanation: 'Cada producto conserva su propia fila, pero además muestra el precio promedio de SU categoría, calculado con OVER (PARTITION BY categoria).',
        exercise: {
          prompt: 'Muestra id, cliente_id y total de cada pedido, junto con la suma total gastado por ese cliente_id usando SUM(total) OVER (PARTITION BY cliente_id) con alias total_cliente.',
          solution: 'SELECT id, cliente_id, total,\n  SUM(total) OVER (PARTITION BY cliente_id) AS total_cliente\nFROM pedidos;',
          hint: 'PARTITION BY cliente_id agrupa la ventana sin colapsar las filas.'
        }
      },
      {
        id: '11-2',
        title: 'ROW_NUMBER, RANK y DENSE_RANK',
        what: 'ROW_NUMBER() numera las filas de forma consecutiva. RANK() asigna el mismo puesto a empates pero salta números después. DENSE_RANK() también empata, pero no deja huecos en la numeración.',
        why: 'Sirven para preguntas como "el producto más caro de cada categoría" o crear un ranking.',
        syntax: 'SELECT columna,\n  ROW_NUMBER() OVER (PARTITION BY grupo ORDER BY columna DESC) AS posicion\nFROM tabla;',
        example: 'SELECT nombre, categoria, precio,\n  RANK() OVER (PARTITION BY categoria ORDER BY precio DESC) AS ranking\nFROM productos;',
        explanation: 'Dentro de cada categoría, ordena los productos de más caro a más barato y les asigna un puesto (ranking), reiniciando en cada categoría.',
        exercise: {
          prompt: 'Numera los pedidos de cada cliente del más reciente al más antiguo usando ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY fecha DESC) con alias numero_pedido. Muestra cliente_id, fecha y numero_pedido.',
          solution: 'SELECT cliente_id, fecha,\n  ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY fecha DESC) AS numero_pedido\nFROM pedidos;',
          hint: 'ORDER BY dentro del OVER() define el orden del ranking, no el orden final de las filas.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 12,
    title: 'Vistas',
    icon: '🖼️',
    lessons: [
      {
        id: '12-1',
        title: 'CREATE VIEW',
        what: 'Una vista (VIEW) es una consulta guardada con un nombre, que se puede usar como si fuera una tabla. No guarda datos propios: cada vez que la consultas, vuelve a ejecutar la consulta original.',
        why: 'Simplifica consultas que se repiten mucho y oculta la complejidad detrás de un nombre claro.',
        syntax: 'CREATE VIEW nombre_vista AS\nSELECT ...;\n\nSELECT * FROM nombre_vista;\n\nDROP VIEW nombre_vista;',
        example: 'CREATE VIEW pedidos_entregados AS\nSELECT * FROM pedidos WHERE estado = \'entregado\';\n\nSELECT * FROM pedidos_entregados;',
        explanation: 'Crea la vista una vez, y luego puedes usar "SELECT * FROM pedidos_entregados" en lugar de repetir el WHERE cada vez.',
        exercise: {
          prompt: "Crea una vista llamada productos_disponibles con los productos que tengan stock > 0, y luego selecciona todo de esa vista.",
          solution: 'CREATE VIEW productos_disponibles AS\nSELECT * FROM productos WHERE stock > 0;\n\nSELECT * FROM productos_disponibles;',
          hint: 'Primero CREATE VIEW ... AS SELECT..., luego en otra línea SELECT * FROM la vista.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 13,
    title: 'Índices',
    icon: '⚡',
    lessons: [
      {
        id: '13-1',
        title: 'CREATE INDEX',
        what: 'Un índice es una estructura extra que SQL mantiene para encontrar filas más rápido en una columna, de forma parecida al índice de un libro. Acelera las búsquedas (WHERE, JOIN, ORDER BY) pero ocupa espacio extra y hace un poco más lentos los INSERT/UPDATE/DELETE, porque el índice también debe actualizarse.',
        why: 'En tablas grandes, un índice bien puesto puede ser la diferencia entre una consulta instantánea y una que tarda segundos.',
        syntax: 'CREATE INDEX nombre_indice ON tabla(columna);\nDROP INDEX nombre_indice;',
        example: 'CREATE INDEX idx_clientes_barrio ON clientes(barrio);',
        explanation: 'Crea un índice sobre la columna barrio, útil si haces muchas búsquedas como WHERE barrio = \'Bogotá\'. Úsalo en columnas que filtras u ordenas con frecuencia, no en cualquier columna.',
        exercise: {
          prompt: 'Crea un índice llamado idx_productos_categoria sobre la columna categoria de la tabla productos.',
          solution: 'CREATE INDEX idx_productos_categoria ON productos(categoria);',
          hint: 'Sintaxis: CREATE INDEX nombre ON tabla(columna);'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 14,
    title: 'Transacciones',
    icon: '🔒',
    lessons: [
      {
        id: '14-1',
        title: 'BEGIN, COMMIT y ROLLBACK',
        what: 'Una transacción agrupa varias operaciones para que se apliquen todas juntas o ninguna. BEGIN la inicia, COMMIT confirma los cambios de forma permanente, y ROLLBACK deshace todo lo hecho desde el BEGIN.',
        why: 'Evita estados inconsistentes: por ejemplo, si al procesar un pedido restas el stock pero falla el registro del pago, ROLLBACK asegura que ninguno de los dos cambios quede a medias.',
        syntax: 'BEGIN;\n  -- varias operaciones\nCOMMIT;\n-- o bien:\nROLLBACK;',
        example: "BEGIN;\nUPDATE productos SET stock = stock - 1 WHERE id = 1;\nUPDATE pedidos SET estado = 'enviado' WHERE id = 1;\nCOMMIT;",
        explanation: 'Ambos UPDATE se aplican como una sola unidad: si algo falla antes del COMMIT, puedes ejecutar ROLLBACK y ninguno de los cambios queda guardado.',
        exercise: {
          prompt: 'Dentro de una transacción, resta 1 al stock del producto con id 5 y confírmalo con COMMIT.',
          solution: 'BEGIN;\nUPDATE productos SET stock = stock - 1 WHERE id = 5;\nCOMMIT;',
          hint: 'BEGIN abre la transacción, COMMIT la confirma.'
        }
      }
    ]
  },

  // ==========================================================================
  {
    id: 15,
    title: 'SQL avanzado',
    icon: '🏆',
    lessons: [
      {
        id: '15-1',
        title: 'Consulta integradora',
        what: 'Este nivel combina lo aprendido: múltiples JOIN, subconsultas, CTE, funciones de ventana y agregaciones, para resolver preguntas de negocio reales de principio a fin.',
        why: 'En el trabajo real casi ninguna consulta usa una sola técnica aislada: se combinan según lo que la pregunta necesite.',
        syntax: 'WITH cte AS (...)\nSELECT ...\nFROM tabla1\nJOIN tabla2 ON ...\nWHERE ...\nGROUP BY ...\nHAVING ...\nORDER BY ...;',
        example: "WITH gasto_cliente AS (\n  SELECT cliente_id, SUM(total) AS total_gastado\n  FROM pedidos\n  WHERE estado != 'cancelado'\n  GROUP BY cliente_id\n)\nSELECT clientes.nombre, gasto_cliente.total_gastado\nFROM clientes\nJOIN gasto_cliente ON clientes.id = gasto_cliente.cliente_id\nORDER BY gasto_cliente.total_gastado DESC\nLIMIT 5;",
        explanation: 'Calcula primero (con una CTE) cuánto ha gastado cada cliente sin contar pedidos cancelados, y luego muestra el top 5 de clientes que más han gastado.',
        exercise: {
          prompt: "Encuentra las 3 categorías con mayor ingreso total, entendiendo 'ingreso' como la suma de (detalle_pedido.cantidad * detalle_pedido.precio) para cada producto, agrupado por productos.categoria. Muestra categoria e ingreso_total, ordenado de mayor a menor, limitado a 3.",
          solution: 'SELECT productos.categoria,\n  SUM(detalle_pedido.cantidad * detalle_pedido.precio) AS ingreso_total\nFROM detalle_pedido\nJOIN productos ON detalle_pedido.producto_id = productos.id\nGROUP BY productos.categoria\nORDER BY ingreso_total DESC\nLIMIT 3;',
          hint: 'Une detalle_pedido con productos por producto_id, agrupa por categoria, suma cantidad*precio y ordena descendente con LIMIT 3.'
        }
      }
    ]
  }
];

// Buenas prácticas (nivel de referencia, no bloquea progreso)
const BUENAS_PRACTICAS = [
  'Indenta tus consultas: pon cada cláusula (SELECT, FROM, WHERE...) en su propia línea.',
  'Usa nombres de alias claros (AS total_clientes, no AS x).',
  'Evita SELECT * en código de producción: nombra las columnas que realmente necesitas.',
  'Usa alias de tabla cortos y consistentes en JOIN largos (clientes AS u, pedidos AS p).',
  'Nunca ejecutes UPDATE o DELETE sin probar antes el mismo filtro con SELECT.',
  'Entiende las relaciones (PK/FK) antes de escribir un JOIN.',
  'Prefiere CTE (WITH) sobre subconsultas muy anidadas para mantener la consulta legible.'
];
