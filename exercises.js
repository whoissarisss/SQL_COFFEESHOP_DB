/**
 * exercises.js
 * ---------------------------------------------------------------------------
 * Valida ejercicios comparando el RESULTADO de la consulta del estudiante
 * contra una consulta solución. Se permiten alias distintos y formas
 * equivalentes de escribir la consulta.
 *
 * Las sentencias de escritura correctas se aplican a la base real para que
 * ejercicios encadenados (INSERT -> DELETE, CREATE VIEW -> SELECT, etc.)
 * funcionen como una práctica real.
 * ---------------------------------------------------------------------------
 */

const Exercises = (() => {

  function normalizeValue(value) {
    if (value === null || value === undefined) return 'NULL';

    if (typeof value === 'number') {
      return String(Math.round(value * 1000) / 1000);
    }

    return String(value).trim();
  }

  function normalizeRow(row) {
    return row.map(normalizeValue);
  }

  function resultToComparableRows(result, preserveOrder) {
    const rows = result.values.map(normalizeRow);

    if (preserveOrder) {
      return rows.map(row => JSON.stringify(row));
    }

    // Sin ORDER BY, SQL no garantiza un orden de filas.
    // Ordenamos la representación completa de cada fila para comparar
    // como un multiconjunto sin perder filas repetidas.
    return rows
      .map(row => JSON.stringify(row))
      .sort();
  }

  function hasTopLevelOrderBy(sql) {
    let depth = 0;
    let quote = null;
    const text = String(sql || '');

    for (let i = 0; i < text.length; i++) {
      const char = text[i];

      if (quote) {
        if (char === quote) {
          // SQL escapa una comilla simple duplicándola.
          if (text[i + 1] === quote) {
            i++;
          } else {
            quote = null;
          }
        }
        continue;
      }

      if (char === "'" || char === '"' || char === '`') {
        quote = char;
        continue;
      }

      if (char === '(') {
        depth++;
        continue;
      }

      if (char === ')') {
        depth = Math.max(0, depth - 1);
        continue;
      }

      if (depth === 0 && /^order\s+by\b/i.test(text.slice(i))) {
        return true;
      }
    }

    return false;
  }

  function isWriteStatement(sql) {
    const cleaned = String(sql || '')
      .replace(/\/\*[\s\S]*?\*\//g, ' ')
      .replace(/--[^\n\r]*/g, ' ')
      .trim();

    return /^(INSERT|UPDATE|DELETE|REPLACE|CREATE|ALTER|DROP|BEGIN|COMMIT|ROLLBACK|VACUUM)\b/i.test(cleaned);
  }

  function check(studentSql, solutionSql) {
    if (!studentSql || !studentSql.trim()) {
      return {
        ok: false,
        message: 'Escribe una consulta antes de comprobarla.'
      };
    }

    const studentResult = DB.runInTransaction(studentSql);

    if (studentResult.error) {
      return {
        ok: false,
        message: `Tu consulta tiene un error: ${studentResult.error}`,
        studentResult
      };
    }

    const solutionResult = DB.runInTransaction(solutionSql);

    if (solutionResult.error) {
      return {
        ok: false,
        message: 'Error interno validando la solución.',
        studentResult
      };
    }

    const studentHasRows = studentResult.columns.length > 0;
    const solutionHasRows = solutionResult.columns.length > 0;

    // -----------------------------------------------------------------------
    // Sentencias que no devuelven filas: INSERT / UPDATE / DELETE / DDL
    // -----------------------------------------------------------------------
    if (!solutionHasRows) {
      if (studentHasRows) {
        return {
          ok: false,
          message:
            'Se esperaba una sentencia que no devuelve filas ' +
            '(por ejemplo INSERT, UPDATE o DELETE), pero tu consulta ' +
            'devolvió resultados.',
          studentResult,
          solutionResult
        };
      }

      const expectedRows = solutionResult.rowsAffected;
      const studentRows = studentResult.rowsAffected;

      if (
        typeof expectedRows === 'number' &&
        typeof studentRows === 'number' &&
        studentRows !== expectedRows
      ) {
        return {
          ok: false,
          message:
            `Tu sentencia afectó ${studentRows} fila(s), ` +
            `pero se esperaban ${expectedRows}.`,
          studentResult,
          solutionResult
        };
      }

      if (
        solutionResult.stateFingerprint &&
        studentResult.stateFingerprint &&
        solutionResult.stateFingerprint !== studentResult.stateFingerprint
      ) {
        return {
          ok: false,
          message:
            'La sentencia se ejecuta, pero el cambio realizado en la base ' +
            'no coincide con lo esperado.',
          studentResult,
          solutionResult
        };
      }

      const persisted = isWriteStatement(studentSql)
        ? DB.persist(studentSql)
        : { error: null };

      if (persisted.error) {
        return {
          ok: false,
          message: `La consulta era correcta, pero no pudo guardarse el cambio: ${persisted.error}`,
          studentResult,
          solutionResult
        };
      }

      return {
        ok: true,
        message:
          '✓ ¡Correcto! La sentencia se ejecutó y el cambio quedó guardado.',
        studentResult,
        solutionResult
      };
    }

    // -----------------------------------------------------------------------
    // Consultas que devuelven filas
    // -----------------------------------------------------------------------
    if (!studentHasRows) {
      return {
        ok: false,
        message: 'Tu consulta no devolvió resultados, pero se esperaba una tabla de resultados.',
        studentResult,
        solutionResult
      };
    }

    if (studentResult.columns.length !== solutionResult.columns.length) {
      return {
        ok: false,
        message:
          `Tu consulta devuelve ${studentResult.columns.length} columna(s), ` +
          `pero se esperaban ${solutionResult.columns.length}.`,
        studentResult,
        solutionResult
      };
    }

    const studentRowCount = studentResult.values.length;
    const solutionRowCount = solutionResult.values.length;

    if (studentRowCount !== solutionRowCount) {
      return {
        ok: false,
        message:
          `Tu consulta devolvió ${studentRowCount} fila(s), ` +
          `pero se esperaban ${solutionRowCount}.`,
        studentResult,
        solutionResult
      };
    }

    const preserveOrder = hasTopLevelOrderBy(solutionSql);

    const studentRows = resultToComparableRows(
      studentResult,
      preserveOrder
    );

    const solutionRows = resultToComparableRows(
      solutionResult,
      preserveOrder
    );

    const matches =
      studentRows.length === solutionRows.length &&
      studentRows.every(
        (value, index) => value === solutionRows[index]
      );

    if (matches) {
      const writeExpected = isWriteStatement(solutionSql);

      if (writeExpected) {
        if (
          solutionResult.stateFingerprint &&
          studentResult.stateFingerprint &&
          solutionResult.stateFingerprint !== studentResult.stateFingerprint
        ) {
          return {
            ok: false,
            message:
              'Los resultados visibles coinciden, pero el cambio realizado ' +
              'en la base no coincide con la solución.',
            studentResult,
            solutionResult
          };
        }

        const persisted = DB.persist(studentSql);

        if (persisted.error) {
          return {
            ok: false,
            message:
              `La consulta era correcta, pero no pudo guardarse el cambio: ${persisted.error}`,
            studentResult,
            solutionResult
          };
        }
      }

      return {
        ok: true,
        message: preserveOrder
          ? '✓ ¡Correcto! Los resultados coinciden, incluido el orden solicitado.'
          : '✓ ¡Correcto! El resultado coincide con lo esperado.',
        studentResult,
        solutionResult
      };
    }

    return {
      ok: false,
      message:
        'Tu consulta se ejecuta, pero el resultado no coincide con lo esperado. ' +
        'Revisa las columnas, condiciones y datos.',
      studentResult,
      solutionResult
    };
  }

  return { check };
})();
