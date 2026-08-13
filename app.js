/**
 * app.js
 * ---------------------------------------------------------------------------
 * SQL DESDE CERO — COZY CAFÉ ☕🌸
 *
 * Orquesta:
 * - Sidebar de niveles
 * - Terminal SQL
 * - Lecciones
 * - Ejercicios
 * - Diccionario
 * - Explicador de consultas
 * - Panel de base de datos
 * - Modo desafío
 * - Buenas prácticas
 * - Bienvenida personalizada
 * - Celebración final 🎀
 *
 * No usa ningún framework:
 * DOM + módulos DB, Exercises, Progress, Cozy,
 * SQL_DICTIONARY, QueryExplainer, Challenge.
 * ---------------------------------------------------------------------------
 */

const App = (() => {

  // -------------------------------------------------------------------------
  // ESTADO GENERAL
  // -------------------------------------------------------------------------

  let editor = null;

  let currentLevelId = 1;

  let currentView = 'course';

  let challengeState = null;

  let dictionaryCache = null;

  let saveToastTimer = null;

  // -------------------------------------------------------------------------
  // ARRANQUE
  // -------------------------------------------------------------------------

  async function init() {

    // Inicializar sistema Cozy
    Cozy.init();

    // Terminal
    setupTerminalEditor();
    setupTerminalActions();

    // Sidebar
    renderSidebarLevels();
    renderSidebarNav();

    // Progreso
    updateProgressUI();

    // Base de datos
    try {

      await DB.ready;

    } catch (err) {

      const overlay = document.getElementById('boot-overlay');

      overlay.innerHTML =
        '⚠️ No se pudo cargar la base de datos SQLite.<br>' +
        'Revisa tu conexión a internet e intenta recargar la página.';

      overlay.style.color = 'var(--accent-danger)';

      return;
    }

    // Ocultar pantalla de carga
    document.getElementById('boot-overlay').style.display = 'none';

    // Indicador de conexión
    const dot =
      document.querySelector('.terminal-dock__title .dot');

    if (dot) {
      dot.style.background = 'var(--accent-string)';
    }

    // Consulta inicial
    runQuery(
      'SELECT * FROM productos LIMIT 5;',
      true
    );

    // Render inicial
    renderLevel(currentLevelId);

    renderDictionary('');

    renderSchemaPanel();

    // Render bienvenida
    updateWelcome();

    // Comprobar si ya terminó el curso
    checkCourseCompletion(false);
  }

  // =========================================================================
  // TERMINAL SQL
  // =========================================================================

  function setupTerminalEditor() {

    editor = CodeMirror(
      document.getElementById('cm-container'),
      {
        value:
          '-- Prepara tu consulta aquí ☕\n' +
          'SELECT * FROM productos;',

        mode: 'text/x-sql',

        theme: 'default',

        lineNumbers: true,

        indentUnit: 2,

        tabSize: 2,

        viewportMargin: Infinity
      }
    );
  }

  function setupTerminalActions() {

    const runButton =
      document.getElementById('btn-run');

    if (runButton) {

      runButton.addEventListener(
        'click',
        () => {
          runQuery(editor.getValue());
        }
      );

    }

    const clearButton =
      document.getElementById('btn-clear');

    if (clearButton) {

      clearButton.addEventListener(
        'click',
        () => {

          editor.setValue('');

          editor.focus();

        }
      );

    }

    const resetButton =
      document.getElementById('btn-reset-db');

    if (resetButton) {

      resetButton.addEventListener(
        'click',
        () => {

          const ok = confirm(
            '¿Reiniciar la base de datos?\n\n' +
            'Se perderán los cambios que hayas hecho con ' +
            'INSERT / UPDATE / DELETE en la terminal.\n\n' +
            'Tu progreso de lecciones y XP NO se verá afectado.'
          );

          if (!ok) return;

          DB.reset();

          runQuery(
            'SELECT * FROM productos LIMIT 5;',
            true
          );

          renderSchemaPanel();

        }
      );

    }

    // -----------------------------------------------------------------------
    // Abrir / cerrar terminal
    // -----------------------------------------------------------------------

    const handle =
      document.getElementById('terminal-handle');

    const dock =
      document.getElementById('terminal-dock');

    if (!handle || !dock) return;

    const toggleTerminal = () => {

      dock.classList.toggle('collapsed');

      handle.setAttribute(
        'aria-expanded',
        String(
          !dock.classList.contains('collapsed')
        )
      );

    };

    handle.addEventListener(
      'click',
      toggleTerminal
    );

    handle.addEventListener(
      'keydown',
      (e) => {

        if (
          e.key === 'Enter' ||
          e.key === ' '
        ) {

          e.preventDefault();

          toggleTerminal();

        }

      }
    );

  }

  function openTerminal() {

    const dock =
      document.getElementById('terminal-dock');

    if (dock) {
      dock.classList.remove('collapsed');
    }

  }

  function runInTerminal(sql) {

    openTerminal();

    editor.setValue(sql);

    runQuery(sql);

    document
      .getElementById('terminal-dock')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'end'
      });

  }

  function runQuery(sql, silent) {

    const result = DB.run(sql);

    renderResult(result, silent);

    return result;

  }

  function renderResult(result, silent) {

    const pane =
      document.getElementById('result-content');

    const meta =
      document.getElementById('result-meta');

    if (!pane || !meta) return;

    // Error
    if (result.error) {

      pane.innerHTML =
        `<div class="result-error">
          ⚠ ${escapeHtml(result.error)}
        </div>`;

      meta.textContent = '';

      return;
    }

    // Sentencia sin resultados
    if (result.columns.length === 0) {

      pane.innerHTML =
        `<div class="result-meta">
          Sentencia ejecutada correctamente.${
            result.rowsAffected !== undefined
              ? ` (${result.rowsAffected} fila(s) afectadas)`
              : ''
          }
        </div>`;

      meta.textContent = '';

      return;
    }

    // Encabezado
    const thead =
      `<tr>${
        result.columns
          .map(
            c =>
              `<th>${escapeHtml(c)}</th>`
          )
          .join('')
      }</tr>`;

    // Filas
    const tbody =
      result.values
        .map(
          row =>
            `<tr>${
              row
                .map(
                  v =>
                    `<td>${
                      v === null
                        ? '<span class="text-dim">NULL</span>'
                        : escapeHtml(String(v))
                    }</td>`
                )
                .join('')
            }</tr>`
        )
        .join('');

    pane.innerHTML =
      `<table class="result-table">
        <thead>${thead}</thead>
        <tbody>${tbody}</tbody>
      </table>`;

    meta.textContent =
      silent
        ? ''
        : `${result.values.length} fila(s)`;

  }

  // =========================================================================
  // SEGURIDAD HTML
  // =========================================================================

  function escapeHtml(str) {

    return String(str).replace(
      /[&<>"']/g,
      s => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[s])
    );

  }

  function escapeAttr(str) {

    return escapeHtml(str)
      .replace(/\n/g, '&#10;');

  }

  // =========================================================================
  // TOAST DE PROGRESO
  // =========================================================================

  function showSaveToast(message) {

    const toast =
      document.getElementById('save-toast');

    if (!toast) return;

    toast.textContent = message;

    toast.classList.add('show');

    clearTimeout(saveToastTimer);

    saveToastTimer =
      setTimeout(
        () => {
          toast.classList.remove('show');
        },
        2200
      );

  }

  // =========================================================================
  // SIDEBAR — NIVELES
  // =========================================================================

  function renderSidebarLevels() {

    const container =
      document.getElementById('sidebar-levels');

    if (!container) return;

    container.innerHTML =
      LESSONS
        .map(level => {

          const unlocked =
            Progress.isLevelUnlocked(level.id);

          const complete =
            Progress.isLevelComplete(level.id);

          let status = '';

          if (complete) {

            status =
              '<span class="status done">✓</span>';

          }

          else if (
            unlocked &&
            level.id === currentLevelId
          ) {

            status =
              '<span class="status current">→</span>';

          }

          else if (!unlocked) {

            status =
              '<span class="status">🔒</span>';

          }

          return `
            <div
              class="level-item
                ${!unlocked ? 'locked' : ''}
                ${
                  level.id === currentLevelId &&
                  currentView === 'course'
                    ? 'active'
                    : ''
                }"
              data-level="${level.id}"
            >

              <span class="icon">
                ${level.icon}
              </span>

              <span>
                ${level.id}. ${level.title}
              </span>

              ${status}

            </div>
          `;

        })
        .join('');

    container
      .querySelectorAll('.level-item')
      .forEach(el => {

        el.addEventListener(
          'click',
          () => {

            const id =
              Number(el.dataset.level);

            if (!Progress.isLevelUnlocked(id)) {

              flashLocked(el);

              return;
            }

            currentLevelId = id;

            switchView('course');

            renderLevel(id);

          }
        );

      });

  }

  function flashLocked(el) {

    el.style.transition = 'none';

    el.style.background =
      'rgba(209,73,91,0.15)';

    requestAnimationFrame(
      () => {

        el.style.transition =
          'background 0.6s ease';

        el.style.background = '';

      }
    );

  }

  // =========================================================================
  // SIDEBAR — NAVEGACIÓN
  // =========================================================================

  function renderSidebarNav() {

    const nav =
      document.getElementById('sidebar-nav');

    if (!nav) return;

    const items = [

      {
        id: 'course',
        label: '☕ Mesas de aprendizaje'
      },

      {
        id: 'dictionary',
        label: '📖 Recetario SQL'
      },

      {
        id: 'explainer',
        label: '🧭 Barista de consultas'
      },

      {
        id: 'exec-order',
        label: '🧮 Orden de ejecución'
      },

      {
        id: 'schema',
        label: '🗄️ Panel de base de datos'
      },

      {
        id: 'challenge',
        label: '🍰 Pedido del día'
      },

      {
        id: 'practices',
        label: '🌷 Buenas prácticas'
      }

    ];

    nav.innerHTML =
      items
        .map(
          it =>
            `<button
              data-view="${it.id}"
              class="${
                it.id === currentView
                  ? 'active'
                  : ''
              }"
            >
              ${it.label}
            </button>`
        )
        .join('');

    nav
      .querySelectorAll('button')
      .forEach(btn => {

        btn.addEventListener(
          'click',
          () => {

            switchView(
              btn.dataset.view
            );

          }
        );

      });

  }

  function switchView(view) {

    currentView = view;

    document
      .querySelectorAll('.view')
      .forEach(
        v =>
          v.classList.remove('active')
      );

    const target =
      document.getElementById(
        'view-' + view
      );

    if (target) {
      target.classList.add('active');
    }

    if (view === 'dictionary') {
      const dictInput =
        document.getElementById(
          'dict-search'
        );

      if (dictInput) {
        dictInput.value = '';
      }

      renderDictionary('');
    }

    renderSidebarNav();

    renderSidebarLevels();

  }

  // =========================================================================
  // PROGRESO
  // =========================================================================

  function updateProgressUI() {

    const stats =
      Progress.getStats();

    const progressFill =
      document.getElementById(
        'sidebar-progress-fill'
      );

    const progressLabel =
      document.getElementById(
        'sidebar-progress-label'
      );

    const xpBadge =
      document.getElementById(
        'xp-badge'
      );

    if (progressFill) {

      progressFill.style.width =
        stats.percent + '%';

    }

    if (progressLabel) {

      progressLabel.textContent =
        `${stats.solvedExercises}/${stats.totalLessons} ejercicios · ${stats.percent}%`;

    }

    if (xpBadge) {

      xpBadge.textContent =
        `🫘 ${stats.xp} granos · ${stats.nivel}`;

    }

  }

  // =========================================================================
  // LECCIONES
  // =========================================================================

  function renderLevel(levelId) {

    const level =
      LESSONS.find(
        l => l.id === levelId
      );

    if (!level) return;

    const container =
      document.getElementById(
        'view-course'
      );

    if (!container) return;

    const header = `
      <div class="level-header">

        <span class="icon">
          ${level.icon}
        </span>

        <h1>
          ${level.icon} ${level.title}
        </h1>

      </div>

      <p class="level-subtitle">
        Completa los pedidos de esta mesa
        para abrir la siguiente. ☕
      </p>
    `;

    const cards =
      level.lessons
        .map(
          lesson =>
            renderLessonCard(
              lesson,
              level.id
            )
        )
        .join('');

    container.innerHTML =
      header + cards;

    // Botones "probar"
    container
      .querySelectorAll('[data-try]')
      .forEach(btn => {

        btn.addEventListener(
          'click',
          () => {

            runInTerminal(
              btn.dataset.try
            );

          }
        );

      });

    // Ejercicios
    level.lessons.forEach(
      lesson =>
        wireExercise(
          lesson,
          level.id
        )
    );

  }

  function renderLessonCard(
    lesson,
    levelId
  ) {

    const solved =
      Progress.state.solvedExercises
        .includes(lesson.id);

    return `

      <div class="lesson-card">

        <h2>

          ${lesson.title}

          ${
            solved
              ? '<span class="solved-badge">✓ resuelto</span>'
              : ''
          }

        </h2>

        <div class="lesson-step">

          <div class="lesson-step__label">
            ¿Qué es?
          </div>

          <p>
            ${lesson.what}
          </p>

        </div>

        <div class="lesson-step">

          <div class="lesson-step__label">
            ¿Para qué sirve?
          </div>

          <p>
            ${lesson.why}
          </p>

        </div>

        <div class="lesson-step">

          <div class="lesson-step__label">
            Sintaxis
          </div>

          <div class="code-block">
            ${escapeHtml(lesson.syntax)}
          </div>

        </div>

        <div class="lesson-step">

          <div class="lesson-step__label">
            Ejemplo
          </div>

          <div class="code-block">
            ${escapeHtml(lesson.example)}
          </div>

          <div class="flex-row mt-16">

            <button
              class="btn btn-sm"
              data-try="${escapeAttr(lesson.example)}"
            >
              ▶ Probar en la terminal
            </button>

          </div>

        </div>

        <div class="lesson-step">

          <div class="lesson-step__label">
            Explicación del resultado
          </div>

          <p>
            ${lesson.explanation}
          </p>

        </div>

        <!-- EJERCICIO -->

        <div
          class="exercise-box"
          id="exercise-${lesson.id}"
        >

          <div class="exercise-box__title">
            🧪 Ejercicio
          </div>

          <p>
            ${lesson.exercise.prompt}
          </p>

          <textarea
            class="explainer-input"
            id="input-${lesson.id}"
            rows="3"
            placeholder="Escribe tu consulta aquí..."
          ></textarea>

          <div class="exercise-actions">

            <button
              class="btn btn-primary btn-sm"
              data-check="${lesson.id}"
            >
              Ejecutar respuesta
            </button>

            <button
              class="btn btn-sm"
              data-hint="${lesson.id}"
            >
              💡 Pista
            </button>

            <button
              class="btn btn-sm"
              data-solution="${lesson.id}"
            >
              Ver solución
            </button>

          </div>

          <div
            class="exercise-hint"
            id="hint-${lesson.id}"
          >
            ${lesson.exercise.hint}
          </div>

          <div
            class="exercise-feedback"
            id="feedback-${lesson.id}"
          ></div>

        </div>

      </div>

    `;

  }

  // =========================================================================
  // EJERCICIOS
  // =========================================================================

  function wireExercise(
    lesson,
    levelId
  ) {

    const checkBtn =
      document.querySelector(
        `[data-check="${lesson.id}"]`
      );

    const hintBtn =
      document.querySelector(
        `[data-hint="${lesson.id}"]`
      );

    const solutionBtn =
      document.querySelector(
        `[data-solution="${lesson.id}"]`
      );

    const input =
      document.getElementById(
        `input-${lesson.id}`
      );

    const feedback =
      document.getElementById(
        `feedback-${lesson.id}`
      );

    const hint =
      document.getElementById(
        `hint-${lesson.id}`
      );

    if (
      !checkBtn ||
      !hintBtn ||
      !solutionBtn ||
      !input ||
      !feedback ||
      !hint
    ) {
      return;
    }

    // -----------------------------------------------------------------------
    // COMPROBAR EJERCICIO
    // -----------------------------------------------------------------------

    checkBtn.addEventListener(
      'click',
      () => {

        const result =
          Exercises.check(
            input.value,
            lesson.exercise.solution
          );

        feedback.textContent =
          result.message;

        feedback.className =
          'exercise-feedback show ' +
          (
            result.ok
              ? 'ok'
              : 'fail'
          );

        // Mostrar resultado SQL
        if (
          result.studentResult &&
          !result.studentResult.error
        ) {

          renderResult(
            result.studentResult,
            true
          );

        }

        // -------------------------------------------------------------------
        // RESPUESTA CORRECTA
        // -------------------------------------------------------------------

        if (result.ok) {

          // Guardar ejercicio
          Progress.markExerciseSolved(
            lesson.id,
            levelId
          );

          // Actualizar progreso
          updateProgressUI();

          // Actualizar sidebar
          renderSidebarLevels();

          // Agregar badge
          const card =
            document
              .querySelector(
                `#exercise-${lesson.id}`
              )
              ?.closest('.lesson-card');

          const badge =
            card?.querySelector('h2');

          if (
            badge &&
            !badge.innerHTML.includes(
              'resuelto'
            )
          ) {

            badge.innerHTML +=
              ' <span class="solved-badge">' +
              '✓ resuelto' +
              '</span>';

          }

          // Toast
          showSaveToast(
            '💾 ¡Progreso guardado!'
          );

          // -----------------------------------------------------------------
          // 🎀 COMPROBAR SI TERMINÓ TODO
          // -----------------------------------------------------------------

          checkCourseCompletion(true);

        }

      }
    );

    // -----------------------------------------------------------------------
    // PISTA
    // -----------------------------------------------------------------------

    hintBtn.addEventListener(
      'click',
      () => {

        hint.classList.toggle(
          'show'
        );

      }
    );

    // -----------------------------------------------------------------------
    // SOLUCIÓN
    // -----------------------------------------------------------------------

    solutionBtn.addEventListener(
      'click',
      () => {

        input.value =
          lesson.exercise.solution;

        feedback.textContent =
          'Esta es una posible solución. ' +
          'Ejecútala para comparar el resultado.';

        feedback.className =
          'exercise-feedback show ok';

      }
    );

  }

  // =========================================================================
  // 🎀 CELEBRACIÓN FINAL
  // =========================================================================

  function checkCourseCompletion(
    showCelebration = true
  ) {

    const stats =
      Progress.getStats();

    // No hay ejercicios
    if (
      !stats.totalLessons ||
      stats.totalLessons <= 0
    ) {
      return;
    }

    // Todavía no termina
    if (
      stats.solvedExercises <
      stats.totalLessons
    ) {
      return;
    }

    // -----------------------------------------------------------------------
    // Ya terminó todo
    // -----------------------------------------------------------------------

    if (!showCelebration) {
      return;
    }

    /*
     * Evita que el modal aparezca varias veces
     * durante la misma sesión.
     */

    if (
      sessionStorage.getItem(
        'sqlCafeCompletionShown'
      ) === 'true'
    ) {
      return;
    }

    sessionStorage.setItem(
      'sqlCafeCompletionShown',
      'true'
    );

    showCompletionModal();

  }

  function getUserName() {
    try {
      if (
        typeof Cozy !== 'undefined' &&
        typeof Cozy.getName === 'function'
      ) {
        const name = Cozy.getName();
        if (name && String(name).trim()) {
          return String(name).trim();
        }
      }
    } catch (error) {
      console.warn('No se pudo obtener el nombre desde Cozy.', error);
    }

    return 'amiguita';
  }

  function showCompletionModal() {

    const modal =
      document.getElementById(
        'completionModal'
      );

    if (!modal) {

      console.warn(
        'No se encontró #completionModal en el HTML.'
      );

      return;
    }

    const name =
      getUserName();

    const title =
      document.getElementById(
        'completionTitle'
      );

    const message =
      document.getElementById(
        'completionMessage'
      );

    const stats =
      Progress.getStats();

    // -----------------------------------------------------------------------
    // TÍTULO
    // -----------------------------------------------------------------------

    if (title) {

      title.textContent =
        `¡Lo lograste, ${name}! ☕`;

    }

    // -----------------------------------------------------------------------
    // MENSAJE
    // -----------------------------------------------------------------------

    if (message) {

      message.innerHTML = `
        Terminaste todos los ejercicios
        de <strong>SQL desde Cero</strong>. 🌸
        <br><br>

        Completaste
        <strong>
          ${stats.solvedExercises}/${stats.totalLessons}
        </strong>
        ejercicios y reuniste
        <strong>${stats.xp} granos</strong> 🫘.
        <br><br>

        Cada consulta que escribiste,
        cada error que corregiste y cada
        pequeño intento te trajo hasta aquí.
        ♡
      `;

    }

    // -----------------------------------------------------------------------
    // MOSTRAR MODAL
    // -----------------------------------------------------------------------

    modal.classList.add('show');

    modal.setAttribute(
      'aria-hidden',
      'false'
    );

    document.body.classList.add(
      'modal-open'
    );

    // -----------------------------------------------------------------------
    // Animación / celebración
    // -----------------------------------------------------------------------

    createCompletionConfetti();

  }

  function closeCompletionModal() {

    const modal =
      document.getElementById(
        'completionModal'
      );

    if (!modal) return;

    modal.classList.remove(
      'show'
    );

    modal.setAttribute(
      'aria-hidden',
      'true'
    );

    document.body.classList.remove(
      'modal-open'
    );

  }

  function setupCompletionModal() {

    const modal =
      document.getElementById(
        'completionModal'
      );

    if (!modal) {

      console.warn(
        'No existe #completionModal. ' +
        'Agrega el modal al HTML para utilizar la celebración.'
      );

      return;

    }

    const closeButton =
      document.getElementById(
        'completionClose'
      );

    const continueButton =
      document.getElementById(
        'completionContinue'
      );

    const overlay =
      modal.querySelector(
        '.completion-modal__overlay'
      );

    // Botón X
    closeButton?.addEventListener(
      'click',
      closeCompletionModal
    );

    // Botón continuar
    continueButton?.addEventListener(
      'click',
      closeCompletionModal
    );

    // Click fuera de la tarjeta
    overlay?.addEventListener(
      'click',
      closeCompletionModal
    );

    // ESC
    document.addEventListener(
      'keydown',
      event => {

        if (
          event.key === 'Escape' &&
          modal.classList.contains('show')
        ) {

          closeCompletionModal();

        }

      }
    );

  }

  function createCompletionConfetti() {

    const modal =
      document.getElementById(
        'completionModal'
      );

    if (!modal) return;

    const container =
      modal.querySelector(
        '.completion-confetti'
      );

    if (!container) return;

    // Limpiar anteriores
    container.innerHTML = '';

    const decorations = [

      '🌸',
      '🌷',
      '✨',
      '♡',
      '☕',
      '🌼',
      '🍪',
      '🫘',
      '💗',
      '✦'

    ];

    for (
      let i = 0;
      i < 18;
      i++
    ) {

      const item =
        document.createElement('span');

      item.textContent =
        decorations[
          Math.floor(
            Math.random() *
            decorations.length
          )
        ];

      item.style.left =
        Math.random() * 100 + '%';

      item.style.animationDelay =
        Math.random() * 1.5 + 's';

      item.style.animationDuration =
        2.5 +
        Math.random() * 2 +
        's';

      container.appendChild(item);

    }

  }

  // =========================================================================
  // DICCIONARIO
  // =========================================================================

  async function loadDictionaryData() {

    if (dictionaryCache) {
      return dictionaryCache;
    }

    if (
      typeof SQL_DICTIONARY !== 'undefined' &&
      Array.isArray(SQL_DICTIONARY)
    ) {
      dictionaryCache = SQL_DICTIONARY;
      return dictionaryCache;
    }

    try {

      const source =
        await fetch(
          'js/sql-explainer.js'
        ).then(
          response => response.text()
        );

      const match =
        source.match(
          /(?:const|let|var)\s+SQL_DICTIONARY\s*=\s*(\[[\s\S]*?\])\s*;/
        );

      if (match) {
        const parsed = Function(
          'return (' + match[1] + ');'
        )();

        if (Array.isArray(parsed)) {
          dictionaryCache = parsed;
          return dictionaryCache;
        }
      }

    } catch (error) {
      console.warn(
        'No se pudo cargar el diccionario desde el origen original.',
        error
      );
    }

    return [];

  }

  function renderDictionary(query) {

    const container =
      document.getElementById(
        'dict-results'
      );

    if (!container) return;

    const q =
      query
        .trim()
        .toLowerCase();

    const dictionary =
      dictionaryCache ||
      (
        typeof SQL_DICTIONARY !== 'undefined' &&
        Array.isArray(SQL_DICTIONARY)
          ? SQL_DICTIONARY
          : []
      );

    if (!dictionary.length) {
      loadDictionaryData().then(data => {
        if (!data.length) return;
        dictionaryCache = data;
        renderDictionary(query);
      });
      return;
    }

    const results =
      dictionary.filter(
        e =>
          e.term
            .toLowerCase()
            .includes(q) ||

          e.description
            .toLowerCase()
            .includes(q)
      );

    container.innerHTML =
      results
        .map(
          e => `

            <div class="dict-entry">

              <div class="dict-entry__term">
                ${e.term}
              </div>

              <div class="dict-entry__desc">
                ${e.description}
              </div>

              <div class="code-block">
                ${escapeHtml(e.syntax)}
              </div>

            </div>

          `
        )
        .join('') ||

      '<p class="text-dim">' +
      'No se encontraron comandos con ese término.' +
      '</p>';

  }

  function setupDictionary() {

    let debounceTimer = null;

    const input =
      document.getElementById(
        'dict-search'
      );

    if (!input) return;

    input.addEventListener(
      'input',
      e => {

        const value =
          e.target.value;

        clearTimeout(
          debounceTimer
        );

        debounceTimer =
          setTimeout(
            () => {

              renderDictionary(
                value
              );

            },
            120
          );

      }
    );

  }

  // =========================================================================
  // EXPLICADOR
  // =========================================================================

  function setupExplainer() {

    const button =
      document.getElementById(
        'btn-explain'
      );

    if (!button) return;

    button.addEventListener(
      'click',
      () => {

        const input =
          document.getElementById(
            'explainer-input'
          );

        const container =
          document.getElementById(
            'explainer-steps'
          );

        if (!input || !container) {
          return;
        }

        const sql =
          input.value;

        const steps =
          QueryExplainer.explain(
            sql
          );

        if (steps.length === 0) {

          container.innerHTML =
            '<p class="text-dim">' +
            'No se detectaron cláusulas SQL reconocibles. ' +
            'Verifica tu consulta.' +
            '</p>';

          return;

        }

        container.innerHTML =
          steps
            .map(
              (s, i) => `

                <div class="explainer-step">

                  <div class="explainer-step__num">
                    ${i + 1}
                  </div>

                  <div>

                    <div class="explainer-step__clause">
                      ${s.clause}
                    </div>

                    <div>
                      ${escapeHtml(s.text)}
                    </div>

                  </div>

                </div>

              `
            )
            .join('');

      }
    );

  }

  // =========================================================================
  // PANEL DE BASE DE DATOS
  // =========================================================================

  async function renderSchemaPanel() {

    await DB.ready;

    const tabsContainer =
      document.getElementById(
        'schema-tabs'
      );

    if (!tabsContainer) return;

    tabsContainer.innerHTML =
      DB.schema
        .map(
          (t, i) => `

            <button
              class="schema-table-btn ${
                i === 0
                  ? 'active'
                  : ''
              }"
              data-table="${t.table}"
            >
              ${t.table}
            </button>

          `
        )
        .join('');

    tabsContainer
      .querySelectorAll(
        '.schema-table-btn'
      )
      .forEach(btn => {

        btn.addEventListener(
          'click',
          () => {

            tabsContainer
              .querySelectorAll(
                '.schema-table-btn'
              )
              .forEach(
                b =>
                  b.classList.remove(
                    'active'
                  )
              );

            btn.classList.add(
              'active'
            );

            showSchemaTable(
              btn.dataset.table
            );

          }
        );

      });

    if (DB.schema.length) {

      showSchemaTable(
        DB.schema[0].table
      );

    }

  }

  function showSchemaTable(
    tableName
  ) {

    const info =
      DB.schema.find(
        t =>
          t.table === tableName
      );

    if (!info) return;

    const result =
      DB.run(
        `SELECT * FROM ${tableName} LIMIT 8;`
      );

    const columnsHtml =
      `<p class="text-dim">
        Columnas: ${info.columns.join(', ')}
      </p>`;

    const container =
      document.getElementById(
        'schema-preview'
      );

    if (!container) return;

    let tableHtml = '';

    if (!result.error) {

      const thead =
        `<tr>${
          result.columns
            .map(
              c =>
                `<th>${escapeHtml(c)}</th>`
            )
            .join('')
        }</tr>`;

      const tbody =
        result.values
          .map(
            row =>
              `<tr>${
                row
                  .map(
                    v =>
                      `<td>${
                        v === null
                          ? '<span class="text-dim">NULL</span>'
                          : escapeHtml(
                              String(v)
                            )
                      }</td>`
                  )
                  .join('')
              }</tr>`
          )
          .join('');

      tableHtml =
        `<table class="result-table">
          ${thead}
          ${tbody}
        </table>`;

    }

    container.innerHTML =
      columnsHtml +
      `<div
        class="code-block"
        style="overflow-x:auto"
      >
        ${tableHtml}
      </div>`;

  }

  // =========================================================================
  // MODO DESAFÍO
  // =========================================================================

  function setupChallenge() {

    let selectedDifficulty = null;

    document
      .querySelectorAll('.diff-btn')
      .forEach(btn => {

        btn.addEventListener(
          'click',
          () => {

            document
              .querySelectorAll(
                '.diff-btn'
              )
              .forEach(
                b =>
                  b.classList.remove(
                    'active'
                  )
              );

            btn.classList.add(
              'active'
            );

            selectedDifficulty =
              btn.dataset.diff ||
              null;

          }
        );

      });

    const newChallengeButton =
      document.getElementById(
        'btn-new-challenge'
      );

    if (newChallengeButton) {

      newChallengeButton.addEventListener(
        'click',
        () => {

          startChallenge(
            selectedDifficulty
          );

        }
      );

    }

    const checkButton =
      document.getElementById(
        'btn-challenge-check'
      );

    if (checkButton) {

      checkButton.addEventListener(
        'click',
        checkChallenge
      );

    }

  }

  function startChallenge(
    difficulty
  ) {

    if (
      challengeState &&
      challengeState.timerId
    ) {

      clearInterval(
        challengeState.timerId
      );

    }

    const challenge =
      Challenge.getRandom(
        difficulty
      );

    challengeState = {

      challenge,

      secondsLeft:
        challenge.seconds,

      startedAt:
        Date.now(),

      timerId: null,
      active: true

    };

    document.getElementById(
      'challenge-prompt'
    ).textContent =
      challenge.prompt;

    document.getElementById(
      'challenge-difficulty-tag'
    ).textContent =
      challenge.difficulty
        .toUpperCase();

    document.getElementById(
      'challenge-input'
    ).value = '';

    const resultBox =
      document.getElementById(
        'challenge-result'
      );

    resultBox.className =
      'challenge-result';

    resultBox.textContent = '';

    document.getElementById(
      'challenge-active'
    ).style.display =
      'block';

    const checkButton = document.getElementById('btn-challenge-check');
    if (checkButton) {
      checkButton.disabled = false;
    }

    updateChallengeTimerUI();

    challengeState.timerId =
      setInterval(
        () => {

          challengeState.secondsLeft -= 1;

          updateChallengeTimerUI();

          if (
            challengeState.secondsLeft <= 0
          ) {

            clearInterval(
              challengeState.timerId
            );

            challengeState.timerId = null;
            challengeState.active = false;

            finishChallenge(
              false,
              0
            );

          }

        },
        1000
      );

  }

  function updateChallengeTimerUI() {

    if (!challengeState) return;

    const el =
      document.getElementById(
        'challenge-timer'
      );

    if (!el) return;

    el.textContent =
      `${challengeState.secondsLeft}s`;

    el.classList.toggle(
      'low',
      challengeState.secondsLeft <= 10
    );

  }

  function checkChallenge() {

    if (!challengeState || !challengeState.active) return;

    const input =
      document.getElementById(
        'challenge-input'
      );

    if (!input) return;

    const sql =
      input.value;

    const result =
      Exercises.check(
        sql,
        challengeState.challenge.solution
      );

    const elapsed =
      Math.round(
        (
          Date.now() -
          challengeState.startedAt
        ) / 1000
      );

    if (result.ok) {

      clearInterval(
        challengeState.timerId
      );

      challengeState.timerId = null;
      challengeState.active = false;

      finishChallenge(
        true,
        elapsed
      );

    }

    else {

      const resultBox =
        document.getElementById(
          'challenge-result'
        );

      resultBox.className =
        'challenge-result show fail';

      resultBox.textContent =
        result.message;

    }

  }

  function finishChallenge(
    ok,
    elapsed
  ) {

    if (!challengeState) return;

    const resultBox =
      document.getElementById(
        'challenge-result'
      );

    if (!resultBox) return;

    const checkButton = document.getElementById('btn-challenge-check');
    if (checkButton) {
      checkButton.disabled = true;
    }

    resultBox.className =
      'challenge-result show ' +
      (
        ok
          ? 'ok'
          : 'fail'
      );

    if (ok) {

      Progress.addChallengeXp(
        challengeState.challenge.xp
      );

      updateProgressUI();

      resultBox.innerHTML =
        `
          ✓ Correcto<br>
          Tiempo: ${elapsed} segundos<br>
          Dificultad:
          ${challengeState.challenge.difficulty}<br>
          Recompensa:
          +${challengeState.challenge.xp}
          granos 🫘
        `;

      showSaveToast(
        '💾 ¡Progreso guardado!'
      );

    }

    else {

      resultBox.innerHTML =
        `
          ⏱ Se acabó el tiempo.<br>

          La solución era:

          <div class="code-block">
            ${escapeHtml(
              challengeState.challenge.solution
            )}
          </div>
        `;

    }

  }

  // =========================================================================
  // BUENAS PRÁCTICAS
  // =========================================================================

  function renderPractices() {

    const container =
      document.getElementById(
        'view-practices'
      );

    if (!container) return;

    container.innerHTML = `

      <div class="level-header">

        <span class="icon">
          ✅
        </span>

        <h1>
          🌷 Buenas prácticas de la casa
        </h1>

      </div>

      <div class="lesson-card">

        <ul
          style="
            line-height:1.9;
            padding-left:20px;
          "
        >

          ${
            BUENAS_PRACTICAS
              .map(
                p =>
                  `<li>${p}</li>`
              )
              .join('')
          }

        </ul>

      </div>

    `;

  }

  // =========================================================================
  // BIENVENIDA
  // =========================================================================

  function updateWelcome() {

    if (
      typeof Cozy !== 'undefined' &&
      typeof Cozy.renderUser === 'function'
    ) {

      Cozy.renderUser();

    }

  }

  // =========================================================================
  // RESET
  // =========================================================================

  function reset() {

    Progress.reset();

    // También permitimos volver a mostrar
    // la celebración después de reiniciar.
    try {

      sessionStorage.removeItem(
        'sqlCafeCompletionShown'
      );

    } catch (error) {

      console.warn(
        'No se pudo limpiar el estado de celebración.',
        error
      );

    }

    location.reload();

  }

  // =========================================================================
  // API PÚBLICA
  // =========================================================================

  return {

    init,

    setupDictionary,

    setupExplainer,

    setupChallenge,

    setupCompletionModal,

    renderPractices,

    updateWelcome,

    checkCourseCompletion,

    reset

  };

})();

// =============================================================================
// DOM READY
// =============================================================================

document.addEventListener(
  'DOMContentLoaded',
  () => {

    // Inicializar aplicación
    App.init();

    // Diccionario
    App.setupDictionary();

    // Explicador
    App.setupExplainer();

    // Desafío
    App.setupChallenge();

    // Buenas prácticas
    App.renderPractices();

    // 🎀 Modal de finalización
    App.setupCompletionModal();

    // -------------------------------------------------------------------------
    // Reiniciar progreso
    // -------------------------------------------------------------------------

    const resetProgressButton =
      document.getElementById(
        'btn-reset-progress'
      );

    if (resetProgressButton) {

      resetProgressButton.addEventListener(
        'click',
        () => {

          const ok =
            confirm(
              '¿Seguro que quieres reiniciar todo tu progreso?\n\n' +
              'Esta acción no se puede deshacer.'
            );

          if (ok) {

            App.reset();

          }

        }
      );

    }

  }
);
