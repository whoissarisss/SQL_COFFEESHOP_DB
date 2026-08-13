/**
 * progress.js
 * ---------------------------------------------------------------------------
 * Guarda y recupera el progreso del estudiante usando localStorage, para que
 * pueda cerrar y volver a abrir la página sin perder avance.
 * ---------------------------------------------------------------------------
 */

const Progress = (() => {
  const STORAGE_KEY = 'cozy_cafe_progreso_v2';

  const TOTAL_LEVELS = LESSONS.length;
  const TOTAL_LESSONS = LESSONS.reduce((acc, lvl) => acc + lvl.lessons.length, 0);

  function defaultState() {
    return {
      completedLessons: [],   // ids de lecciones completadas, ej '1-1'
      solvedExercises: [],    // ids de lecciones cuyo ejercicio fue resuelto
      unlockedLevels: [1],    // nivel 1 siempre desbloqueado
      xp: 0,
      challengesWon: 0
    };
  }

  function load() {
    const base = defaultState();

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;

      const validLessonIds = new Set(
        LESSONS.flatMap(level => level.lessons.map(lesson => lesson.id))
      );

      const completedLessons = Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons.filter(id => validLessonIds.has(id))
        : [];

      const solvedExercises = Array.isArray(parsed.solvedExercises)
        ? parsed.solvedExercises.filter(id => validLessonIds.has(id))
        : [];

      const xp = Number.isFinite(Number(parsed.xp))
        ? Math.max(0, Number(parsed.xp))
        : 0;

      const challengesWon = Number.isFinite(Number(parsed.challengesWon))
        ? Math.max(0, Number(parsed.challengesWon))
        : 0;

      const unlocked = new Set(
        Array.isArray(parsed.unlockedLevels)
          ? parsed.unlockedLevels
              .map(Number)
              .filter(id => Number.isInteger(id) && id >= 1 && id <= TOTAL_LEVELS)
          : []
      );

      unlocked.add(1);

      // Reconstruye desbloqueos válidos a partir de los ejercicios realmente
      // resueltos, evitando estados imposibles si el localStorage fue editado
      // o quedó de una versión anterior.
      for (const level of LESSONS) {
        const complete = level.lessons.every(lesson =>
          solvedExercises.includes(lesson.id)
        );

        if (complete && level.id < TOTAL_LEVELS) {
          unlocked.add(level.id + 1);
        } else if (!complete) {
          break;
        }
      }

      return {
        completedLessons,
        solvedExercises,
        unlockedLevels: [...unlocked].sort((a, b) => a - b),
        xp,
        challengesWon
      };
    } catch (e) {
      console.warn('No se pudo leer el progreso guardado. Se usará un progreso limpio.', e);
      return base;
    }
  }

  let state = load();

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function markExerciseSolved(lessonId, levelId) {
    if (!state.solvedExercises.includes(lessonId)) {
      state.solvedExercises.push(lessonId);
      state.xp += 20;
    }
    if (!state.completedLessons.includes(lessonId)) {
      state.completedLessons.push(lessonId);
    }
    unlockNextLevelIfReady(levelId);
    save();
  }

  function markLessonViewed(lessonId) {
    if (!state.completedLessons.includes(lessonId)) {
      state.completedLessons.push(lessonId);
      save();
    }
  }

  function isLevelComplete(levelId) {
    const level = LESSONS.find(l => l.id === levelId);
    if (!level) return false;
    return level.lessons.every(l => state.solvedExercises.includes(l.id));
  }

  function unlockNextLevelIfReady(levelId) {
    if (isLevelComplete(levelId)) {
      const nextId = levelId + 1;
      if (nextId <= TOTAL_LEVELS && !state.unlockedLevels.includes(nextId)) {
        state.unlockedLevels.push(nextId);
      }
    }
  }

  function isLevelUnlocked(levelId) {
    return state.unlockedLevels.includes(levelId);
  }

  function addChallengeXp(points) {
    state.xp += points;
    state.challengesWon += 1;
    save();
  }

  function getStats() {
    const completedLessons = state.completedLessons.length;
    const solvedExercises = state.solvedExercises.length;
    const percent = TOTAL_LESSONS > 0 ? Math.round((solvedExercises / TOTAL_LESSONS) * 100) : 0;
    let nivel = 'Principiante';
    if (percent >= 75) nivel = 'Avanzado';
    else if (percent >= 35) nivel = 'Intermedio';
    return {
      completedLessons,
      totalLessons: TOTAL_LESSONS,
      solvedExercises,
      percent,
      xp: state.xp,
      nivel,
      challengesWon: state.challengesWon
    };
  }

  function reset() {
    state = defaultState();
    save();
  }

  return {
    markExerciseSolved,
    markLessonViewed,
    isLevelComplete,
    isLevelUnlocked,
    addChallengeXp,
    getStats,
    reset,
    get state() { return state; }
  };
})();
