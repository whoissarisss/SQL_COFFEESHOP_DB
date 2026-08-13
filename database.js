/**
 * database.js — Cozy Café SQL ☕
 * SQLite en el navegador con sql.js.
 *
 * La base se reconstruye al iniciar o al pulsar "Reiniciar cafetería".
 * El progreso pedagógico vive aparte en localStorage.
 */
const DB = (() => {
  let SQL = null;
  let db = null;

  const CLIENTES_BASE = [
    ['Sofía','Gómez','sofia.gomez@correo.com',17,'Cabecera','2022-02-14'],
    ['Valentina','Rodríguez','valentina.rodriguez@correo.com',22,'Sotomayor','2022-05-08'],
    ['Camila','Martínez','camila.martinez@correo.com',28,'San Alonso','2022-07-19'],
    ['Mariana','López','mariana.lopez@correo.com',31,'Mejoras Públicas','2023-01-12'],
    ['Isabella','García','isabella.garcia@correo.com',19,'El Prado','2023-03-21'],
    ['Laura','Pérez','laura.perez@correo.com',26,'Provenza','2023-06-03'],
    ['Daniela','Sánchez','daniela.sanchez@correo.com',34,'Centro','2023-08-17'],
    ['Paula','Ramírez','paula.ramirez@correo.com',29,'Cabecera','2023-10-05'],
    ['Juliana','Torres','juliana.torres@correo.com',24,'Sotomayor','2024-01-10'],
    ['Natalia','Rojas','natalia.rojas@correo.com',37,'San Alonso','2024-02-28'],
    ['Gabriela','Morales','gabriela.morales@correo.com',21,'Cabecera','2024-04-11'],
    ['Ana','Castro','ana.castro@correo.com',42,'Mejoras Públicas','2024-06-23'],
    ['Mateo','Ortiz','mateo.ortiz@correo.com',18,'El Prado','2024-08-09'],
    ['Santiago','Vargas','santiago.vargas@correo.com',27,'Provenza','2024-09-18'],
    ['Tomás','Herrera','tomas.herrera@correo.com',33,'Centro','2024-11-02'],
    ['Samuel','Gómez','samuel.gomez@correo.com',25,'Cabecera','2025-01-15'],
    ['Nicolás','Rodríguez','nicolas.rodriguez@correo.com',39,'Sotomayor','2025-02-26'],
    ['Felipe','Martínez','felipe.martinez@correo.com',30,'San Alonso','2025-04-07'],
    ['David','López','david.lopez@correo.com',45,'Mejoras Públicas','2025-05-19'],
    ['Sebastián','García','sebastian.garcia@correo.com',23,'El Prado','2025-07-01'],
    ['Alejandro','Pérez','alejandro.perez@correo.com',36,'Provenza','2025-08-13'],
    ['Andrés','Sánchez','andres.sanchez@correo.com',32,'Centro','2025-10-22'],
    ['Juan','Ramírez','juan.ramirez@correo.com',20,'Cabecera','2026-01-09'],
    ['Miguel','Torres','miguel.torres@correo.com',52,'Sotomayor','2026-02-16'],
    ['Carolina','Rojas','carolina.rojas@correo.com',16,'San Alonso','2026-03-04'],
    ['Lucía','Morales','lucia.morales@correo.com',41,'Mejoras Públicas','2026-04-18'],
    ['Emilia','Castro','emilia.castro@correo.com',27,'El Prado','2026-05-25'],
    ['Martín','Ortiz','martin.ortiz@correo.com',48,'Centro','2026-06-30']
  ];

  const EMPLEADOS_BASE = [
    ['Moka','barista','mañana'],
    ['Luna','barista','tarde'],
    ['Canela','cajero','mañana'],
    ['Miel','cajero','tarde'],
    ['Vainilla','administrador','mañana'],
    ['Coco','barista','noche']
  ];

  const PRODUCTOS_BASE = [
    ['Cappuccino de vainilla','Cafés',8500,32],
    ['Latte de caramelo','Cafés',9000,28],
    ['Americano clásico','Cafés',6500,45],
    ['Mocha de chocolate','Cafés',9500,24],
    ['Matcha latte','Bebidas calientes',10000,18],
    ['Chocolate caliente','Bebidas calientes',8000,20],
    ['Té de frutos rojos','Bebidas calientes',7500,22],
    ['Frappé de fresa','Bebidas frías',11000,16],
    ['Cold brew','Bebidas frías',9500,21],
    ['Limonada de coco','Bebidas frías',10000,19],
    ['Cheesecake de frutos rojos','Postres',12000,12],
    ['Brownie con helado','Postres',11500,14],
    ['Torta de zanahoria','Postres',10500,0],
    ['Galleta con chispas','Panadería',5000,30],
    ['Croissant de almendras','Panadería',7500,18],
    ['Roll de canela','Panadería',7000,20],
    ['Sandwich caprese','Comida',14000,15],
    ['Toast de aguacate','Comida',13500,13],
    ['Bagel de queso crema','Comida',12000,17],
    ['Latte','Cafés',8500,25]
  ];

  const PEDIDOS_BASE = [
    [
        1,
        1,
        1,
        1,
        "2024-01-05",
        17500,
        "entregado",
        [
            [
                1,
                1
            ],
            [
                2,
                1
            ]
        ]
    ],
    [
        2,
        2,
        2,
        2,
        "2024-01-18",
        17500,
        "entregado",
        [
            [
                4,
                1
            ],
            [
                6,
                1
            ]
        ]
    ],
    [
        3,
        3,
        3,
        3,
        "2024-02-02",
        12000,
        "cancelado",
        [
            [
                11,
                1
            ]
        ]
    ],
    [
        4,
        4,
        4,
        4,
        "2024-02-16",
        21000,
        "entregado",
        [
            [
                17,
                1
            ],
            [
                16,
                1
            ]
        ]
    ],
    [
        5,
        5,
        5,
        5,
        "2024-03-01",
        31500,
        "preparando",
        [
            [
                11,
                1
            ],
            [
                12,
                1
            ],
            [
                6,
                1
            ]
        ]
    ],
    [
        6,
        6,
        6,
        6,
        "2024-03-15",
        20500,
        "entregado",
        [
            [
                8,
                1
            ],
            [
                9,
                1
            ]
        ]
    ],
    [
        7,
        7,
        7,
        1,
        "2024-04-03",
        17500,
        "listo",
        [
            [
                10,
                1
            ],
            [
                7,
                1
            ]
        ]
    ],
    [
        8,
        8,
        8,
        2,
        "2024-04-19",
        25500,
        "entregado",
        [
            [
                18,
                1
            ],
            [
                19,
                1
            ]
        ]
    ],
    [
        9,
        9,
        9,
        3,
        "2024-05-07",
        26000,
        "cancelado",
        [
            [
                17,
                1
            ],
            [
                11,
                1
            ]
        ]
    ],
    [
        10,
        10,
        10,
        4,
        "2024-05-22",
        17500,
        "entregado",
        [
            [
                5,
                1
            ],
            [
                7,
                1
            ]
        ]
    ],
    [
        11,
        11,
        11,
        5,
        "2024-06-10",
        27000,
        "entregado",
        [
            [
                12,
                1
            ],
            [
                15,
                1
            ],
            [
                6,
                1
            ]
        ]
    ],
    [
        12,
        12,
        12,
        6,
        "2024-06-28",
        20500,
        "pendiente",
        [
            [
                4,
                1
            ],
            [
                8,
                1
            ]
        ]
    ],
    [
        13,
        13,
        1,
        1,
        "2024-07-12",
        19000,
        "entregado",
        [
            [
                2,
                1
            ],
            [
                10,
                1
            ]
        ]
    ],
    [
        14,
        14,
        2,
        2,
        "2024-07-30",
        34000,
        "entregado",
        [
            [
                18,
                1
            ],
            [
                17,
                1
            ],
            [
                3,
                1
            ]
        ]
    ],
    [
        15,
        15,
        3,
        3,
        "2024-08-14",
        27500,
        "listo",
        [
            [
                5,
                1
            ],
            [
                9,
                1
            ],
            [
                6,
                1
            ]
        ]
    ],
    [
        16,
        16,
        4,
        4,
        "2024-09-03",
        15500,
        "entregado",
        [
            [
                1,
                1
            ],
            [
                16,
                1
            ]
        ]
    ],
    [
        17,
        17,
        5,
        5,
        "2024-09-21",
        37500,
        "entregado",
        [
            [
                11,
                1
            ],
            [
                12,
                1
            ],
            [
                17,
                1
            ]
        ]
    ],
    [
        18,
        18,
        6,
        6,
        "2024-10-09",
        13500,
        "cancelado",
        [
            [
                18,
                1
            ]
        ]
    ],
    [
        19,
        19,
        7,
        1,
        "2024-10-26",
        19500,
        "entregado",
        [
            [
                4,
                1
            ],
            [
                5,
                1
            ]
        ]
    ],
    [
        20,
        20,
        8,
        2,
        "2024-11-11",
        15500,
        "preparando",
        [
            [
                2,
                1
            ],
            [
                3,
                1
            ]
        ]
    ],
    [
        21,
        1,
        9,
        3,
        "2025-01-06",
        25500,
        "entregado",
        [
            [
                11,
                1
            ],
            [
                14,
                1
            ],
            [
                1,
                1
            ]
        ]
    ],
    [
        22,
        2,
        10,
        4,
        "2025-01-25",
        35500,
        "entregado",
        [
            [
                17,
                1
            ],
            [
                18,
                1
            ],
            [
                6,
                1
            ]
        ]
    ],
    [
        23,
        3,
        11,
        5,
        "2025-02-13",
        20500,
        "listo",
        [
            [
                8,
                1
            ],
            [
                9,
                1
            ]
        ]
    ],
    [
        24,
        4,
        12,
        6,
        "2025-03-02",
        26000,
        "entregado",
        [
            [
                12,
                1
            ],
            [
                15,
                1
            ],
            [
                16,
                1
            ]
        ]
    ],
    [
        25,
        5,
        1,
        1,
        "2025-03-20",
        19500,
        "entregado",
        [
            [
                4,
                1
            ],
            [
                10,
                1
            ]
        ]
    ],
    [
        26,
        6,
        2,
        2,
        "2025-04-08",
        25500,
        "cancelado",
        [
            [
                17,
                1
            ],
            [
                3,
                1
            ],
            [
                14,
                1
            ]
        ]
    ],
    [
        27,
        7,
        3,
        3,
        "2025-04-27",
        35500,
        "entregado",
        [
            [
                18,
                1
            ],
            [
                19,
                1
            ],
            [
                5,
                1
            ]
        ]
    ],
    [
        28,
        8,
        4,
        4,
        "2025-05-14",
        16500,
        "pendiente",
        [
            [
                1,
                1
            ],
            [
                6,
                1
            ]
        ]
    ],
    [
        29,
        9,
        5,
        5,
        "2025-06-01",
        34500,
        "entregado",
        [
            [
                11,
                1
            ],
            [
                12,
                1
            ],
            [
                8,
                1
            ]
        ]
    ],
    [
        30,
        10,
        6,
        6,
        "2025-06-19",
        18500,
        "entregado",
        [
            [
                2,
                1
            ],
            [
                9,
                1
            ]
        ]
    ],
    [
        31,
        11,
        7,
        1,
        "2025-07-07",
        17500,
        "listo",
        [
            [
                5,
                1
            ],
            [
                7,
                1
            ]
        ]
    ],
    [
        32,
        12,
        8,
        2,
        "2025-07-25",
        26000,
        "entregado",
        [
            [
                17,
                1
            ],
            [
                16,
                1
            ],
            [
                14,
                1
            ]
        ]
    ],
    [
        33,
        13,
        9,
        3,
        "2025-08-12",
        21000,
        "entregado",
        [
            [
                10,
                1
            ],
            [
                8,
                1
            ]
        ]
    ],
    [
        34,
        14,
        10,
        4,
        "2025-09-04",
        37500,
        "cancelado",
        [
            [
                11,
                1
            ],
            [
                12,
                1
            ],
            [
                17,
                1
            ]
        ]
    ],
    [
        35,
        15,
        11,
        5,
        "2025-09-22",
        27500,
        "entregado",
        [
            [
                4,
                1
            ],
            [
                5,
                1
            ],
            [
                6,
                1
            ]
        ]
    ],
    [
        36,
        16,
        12,
        6,
        "2025-10-10",
        16000,
        "preparando",
        [
            [
                1,
                1
            ],
            [
                7,
                1
            ]
        ]
    ],
    [
        37,
        17,
        1,
        1,
        "2025-10-29",
        35000,
        "entregado",
        [
            [
                18,
                1
            ],
            [
                19,
                1
            ],
            [
                9,
                1
            ]
        ]
    ],
    [
        38,
        18,
        2,
        2,
        "2025-11-16",
        23500,
        "entregado",
        [
            [
                15,
                1
            ],
            [
                16,
                1
            ],
            [
                2,
                1
            ]
        ]
    ],
    [
        39,
        19,
        3,
        3,
        "2025-12-03",
        14500,
        "cancelado",
        [
            [
                3,
                1
            ],
            [
                6,
                1
            ]
        ]
    ],
    [
        40,
        20,
        4,
        4,
        "2025-12-21",
        27000,
        "entregado",
        [
            [
                11,
                1
            ],
            [
                14,
                1
            ],
            [
                10,
                1
            ]
        ]
    ],
    [
        41,
        1,
        5,
        5,
        "2026-01-14",
        31500,
        "entregado",
        [
            [
                17,
                1
            ],
            [
                5,
                1
            ],
            [
                7,
                1
            ]
        ]
    ],
    [
        42,
        2,
        6,
        6,
        "2026-02-05",
        29000,
        "listo",
        [
            [
                8,
                1
            ],
            [
                9,
                1
            ],
            [
                1,
                1
            ]
        ]
    ],
    [
        43,
        3,
        7,
        1,
        "2026-02-23",
        32500,
        "entregado",
        [
            [
                12,
                1
            ],
            [
                15,
                1
            ],
            [
                18,
                1
            ]
        ]
    ],
    [
        44,
        4,
        8,
        2,
        "2026-03-11",
        17000,
        "pendiente",
        [
            [
                2,
                1
            ],
            [
                6,
                1
            ]
        ]
    ],
    [
        45,
        5,
        9,
        3,
        "2026-04-02",
        26000,
        "entregado",
        [
            [
                17,
                1
            ],
            [
                19,
                1
            ]
        ]
    ],
    [
        46,
        6,
        10,
        4,
        "2026-04-20",
        26000,
        "entregado",
        [
            [
                4,
                1
            ],
            [
                10,
                1
            ],
            [
                3,
                1
            ]
        ]
    ],
    [
        47,
        7,
        11,
        5,
        "2026-05-08",
        34500,
        "preparando",
        [
            [
                11,
                1
            ],
            [
                12,
                1
            ],
            [
                8,
                1
            ]
        ]
    ],
    [
        48,
        8,
        12,
        6,
        "2026-06-17",
        20500,
        "entregado",
        [
            [
                16,
                1
            ],
            [
                14,
                1
            ],
            [
                1,
                1
            ]
        ]
    ]
];

  const SCHEMA_SQL = `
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
      capacidad INTEGER NOT NULL CHECK (capacidad > 0),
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
  `;

  function buildDatabase() {
    if (!SQL) throw new Error('SQLite todavía no está disponible.');

    db = new SQL.Database();
    db.run(SCHEMA_SQL);
    db.run('BEGIN TRANSACTION;');

    const insertCliente = db.prepare(`
      INSERT INTO clientes
        (id,nombre,apellido,email,edad,barrio,fecha_registro)
      VALUES (?,?,?,?,?,?,?)
    `);
    CLIENTES_BASE.forEach((cliente, index) => {
      insertCliente.run([index + 1, ...cliente]);
    });
    insertCliente.free();

    const insertEmpleado = db.prepare(`
      INSERT INTO empleados (id,nombre,cargo,turno)
      VALUES (?,?,?,?)
    `);
    EMPLEADOS_BASE.forEach((empleado, index) => {
      insertEmpleado.run([index + 1, ...empleado]);
    });
    insertEmpleado.free();

    const mesas = [
      [1,1,2,'libre'], [2,2,2,'ocupada'], [3,3,2,'reservada'],
      [4,4,2,'libre'], [5,5,4,'ocupada'], [6,6,4,'libre'],
      [7,7,4,'reservada'], [8,8,4,'libre'], [9,9,4,'ocupada'],
      [10,10,6,'libre'], [11,11,6,'reservada'], [12,12,6,'libre']
    ];
    const insertMesa = db.prepare(`
      INSERT INTO mesas (id,numero,capacidad,estado)
      VALUES (?,?,?,?)
    `);
    mesas.forEach(mesa => insertMesa.run(mesa));
    insertMesa.free();

    const insertProducto = db.prepare(`
      INSERT INTO productos (id,nombre,categoria,precio,stock)
      VALUES (?,?,?,?,?)
    `);
    PRODUCTOS_BASE.forEach((producto, index) => {
      insertProducto.run([index + 1, ...producto]);
    });
    insertProducto.free();

    const insertPedido = db.prepare(`
      INSERT INTO pedidos
        (id,cliente_id,mesa_id,empleado_id,fecha,total,estado)
      VALUES (?,?,?,?,?,?,?)
    `);
    const insertDetalle = db.prepare(`
      INSERT INTO detalle_pedido
        (id,pedido_id,producto_id,cantidad,precio)
      VALUES (?,?,?,?,?)
    `);

    let detalleId = 1;
    PEDIDOS_BASE.forEach(([id, clienteId, mesaId, empleadoId, fecha, total, estado, items]) => {
      insertPedido.run([
        id, clienteId, mesaId, empleadoId, fecha, total, estado
      ]);

      items.forEach(([productoId, cantidad]) => {
        const precio = PRODUCTOS_BASE[productoId - 1][2];
        insertDetalle.run([detalleId++, id, productoId, cantidad, precio]);
      });
    });

    insertPedido.free();
    insertDetalle.free();

    db.run('COMMIT;');
    db.run('PRAGMA foreign_keys = ON;');
  }

  function run(sql) {
    if (!db) {
      return {
        columns: [],
        values: [],
        error: 'La base de datos todavía se está preparando.'
      };
    }

    if (!sql || !sql.trim()) {
      return {
        columns: [],
        values: [],
        error: 'Escribe una consulta antes de ejecutarla.'
      };
    }

    try {
      const results = db.exec(sql);
      if (results.length === 0) {
        return {
          columns: [],
          values: [],
          error: null,
          rowsAffected: db.getRowsModified()
        };
      }

      const last = results[results.length - 1];
      return {
        columns: last.columns || [],
        values: last.values || [],
        error: null
      };
    } catch (e) {
      return {
        columns: [],
        values: [],
        error: e.message
      };
    }
  }

  function getStateFingerprint() {
    if (!db) return '';

    const objects = db.exec(`
      SELECT type, name, tbl_name, sql
      FROM sqlite_master
      WHERE type IN ('table', 'view', 'index')
      ORDER BY type, name
    `);

    const tables = schema.map(info => {
      const result = db.exec(
        `SELECT * FROM "${info.table}" ORDER BY rowid`
      );

      return {
        table: info.table,
        columns: result[0]?.columns || [],
        values: result[0]?.values || []
      };
    });

    return JSON.stringify({
      objects: objects[0]?.values || [],
      tables
    });
  }

  /**
   * Ejecuta una consulta en una copia de la base.
   * La copia se restaura al terminar, por lo que es segura para validar.
   */
  function runInTransaction(sql) {
    if (!db) {
      return {
        columns: [],
        values: [],
        error: 'La base de datos todavía se está preparando.'
      };
    }

    if (!sql || !sql.trim()) {
      return {
        columns: [],
        values: [],
        error: 'Escribe una consulta antes de comprobarla.'
      };
    }

    const snapshot = db.export();
    let result;

    try {
      const results = db.exec(sql);

      if (results.length === 0) {
        result = {
          columns: [],
          values: [],
          error: null,
          rowsAffected: db.getRowsModified(),
          stateFingerprint: getStateFingerprint()
        };
      } else {
        const last = results[results.length - 1];
        result = {
          columns: last.columns || [],
          values: last.values || [],
          error: null,
          stateFingerprint: getStateFingerprint()
        };
      }
    } catch (e) {
      result = {
        columns: [],
        values: [],
        error: e.message
      };
    }

    try {
      db.close();
      db = new SQL.Database(snapshot);
      db.run('PRAGMA foreign_keys = ON;');
    } catch (e) {
      console.error('No se pudo restaurar la base de validación:', e);
      try {
        buildDatabase();
      } catch (restoreError) {
        console.error('No se pudo reconstruir la base:', restoreError);
      }
    }

    return result;
  }

  function persist(sql) {
    const result = run(sql);
    return result;
  }

  function exportRows(sql) {
    const { columns, values, error } = run(sql);
    if (error) return { rows: [], error };

    return {
      rows: values.map(row =>
        Object.fromEntries(columns.map((column, index) => [column, row[index]]))
      ),
      error: null
    };
  }

  const schema = [
    { table: 'clientes', columns: ['id','nombre','apellido','email','edad','barrio','fecha_registro'] },
    { table: 'empleados', columns: ['id','nombre','cargo','turno'] },
    { table: 'mesas', columns: ['id','numero','capacidad','estado'] },
    { table: 'productos', columns: ['id','nombre','categoria','precio','stock'] },
    { table: 'pedidos', columns: ['id','cliente_id','mesa_id','empleado_id','fecha','total','estado'] },
    { table: 'detalle_pedido', columns: ['id','pedido_id','producto_id','cantidad','precio'] }
  ];

  let readyResolve;
  let readyReject;

  const ready = new Promise((resolve, reject) => {
    readyResolve = resolve;
    readyReject = reject;
  });

  async function init() {
    try {
      SQL = await initSqlJs({
        locateFile: file =>
          `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
      });
      buildDatabase();
      readyResolve();
    } catch (err) {
      console.error('No se pudo inicializar SQLite:', err);
      readyReject(err);
    }
  }

  function reset() {
    if (!SQL) return false;
    buildDatabase();
    return true;
  }

  init();

  return {
    ready,
    run,
    runInTransaction,
    persist,
    exportRows,
    getStateFingerprint,
    reset,
    schema
  };
})();
