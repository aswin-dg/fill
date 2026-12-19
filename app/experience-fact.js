(() => {
  'use strict';

  const key = 'fill.learned.experience';
  const version = 1;

  function isYears(value) {
    return Number.isFinite(value) && value >= 0;
  }

  function fromCorrection(note) {
    const text = note.trim().toLowerCase().replace(/’/g, "'").replace(/[.!]$/, '');
    if (/^(?:i'm|i am) a fresher$/.test(text) || /^i have no (?:work )?experience$/.test(text)) {
      return 0;
    }

    const match = /^(?:i have )?(\d+(?:\.\d+)?) years?(?: of (?:work )?experience)?$/.exec(text);
    const years = match ? Number(match[1]) : null;
    return isYears(years) ? years : null;
  }

  function read() {
    try {
      const fact = JSON.parse(window.localStorage.getItem(key));
      return fact?.version === version && fact.unit === 'years' && isYears(fact.value)
        ? fact.value
        : null;
    } catch {
      return null;
    }
  }

  function save(years) {
    if (!isYears(years)) return false;
    try {
      window.localStorage.setItem(key, JSON.stringify({ version, unit: 'years', value: years }));
      return true;
    } catch {
      return false;
    }
  }

  function remove() {
    try {
      window.localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  const preferenceKey = 'fill.settings.learn';

  function learningEnabled() {
    try {
      return window.localStorage.getItem(preferenceKey) !== 'off';
    } catch {
      return true;
    }
  }

  function setLearningEnabled(enabled) {
    try {
      window.localStorage.setItem(preferenceKey, enabled ? 'on' : 'off');
      return true;
    } catch {
      return false;
    }
  }

  window.FillExperience = { fromCorrection, read, save, remove, learningEnabled, setLearningEnabled };
})();
