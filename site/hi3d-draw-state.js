(function (root) {
  'use strict';
  const phases = ['idle', 'fallen', 'preview'];
  const validCount = value => Number.isInteger(value) && value >= 0 && value <= 6;
  const validIndex = value => Number.isInteger(value) && value >= 0 && value < 6;
  const uniqueIds = (values, ids) => Array.isArray(values) && values.length <= ids.length && new Set(values).size === values.length && values.every(id => ids.includes(id));
  function initial() { return { first: 0, collectedIds: [], order: null, position: 0, drawn: null, phase: 'idle' }; }
  function restore(value, ids, legacyIds) {
    try {
      if (!value || !phases.includes(value.phase) || !validCount(value.position)) return initial();
      let collectedIds, randomIds, drawnId;
      if (value.version === 2) {
        collectedIds = value.collectedIds;
        randomIds = value.randomOrder;
        drawnId = value.drawnId;
      } else {
        if (value.version !== undefined || !validCount(value.first) || !(value.drawn === null || validIndex(value.drawn))) return initial();
        if (value.order !== null && (!Array.isArray(value.order) || value.order.length !== 6 || new Set(value.order).size !== 6 || !value.order.every(validIndex))) return initial();
        collectedIds = legacyIds.slice(0, value.first);
        randomIds = value.order === null ? null : value.order.map(index => legacyIds[index]);
        drawnId = value.drawn === null ? null : legacyIds[value.drawn];
      }
      if (!uniqueIds(collectedIds, ids) || randomIds !== null && (!uniqueIds(randomIds, ids) || randomIds.length !== ids.length)) return initial();
      if (collectedIds.length < ids.length && randomIds !== null || randomIds === null && value.position !== 0) return initial();
      if (!(drawnId === null || ids.includes(drawnId)) || value.phase !== 'idle' && drawnId === null) return initial();
      return { first: collectedIds.length, collectedIds: [...collectedIds], order: randomIds === null ? null : randomIds.map(id => ids.indexOf(id)), position: value.position, drawn: drawnId === null ? null : ids.indexOf(drawnId), phase: value.phase };
    } catch { return initial(); }
  }
  function serialize(state, ids) {
    return { version: 2, collectedIds: [...state.collectedIds], randomOrder: state.order === null ? null : state.order.map(index => ids[index]), position: state.position, drawnId: state.drawn === null ? null : ids[state.drawn], phase: state.phase };
  }
  function nextIndex(state, ids) {
    return state.first < ids.length ? ids.findIndex(id => !state.collectedIds.includes(id)) : state.order?.[state.position] ?? -1;
  }
  const api = Object.freeze({ initial, restore, serialize, nextIndex });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PortfolioDrawState = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
