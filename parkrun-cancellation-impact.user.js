// ==UserScript==
// @name         parkrun Cancellation Impact
// @description  Analyses the impact of cancelled parkrun events on nearby alternatives within about 50 km, with a map and table. A free userscript for parkrun.
// @author       Pete Johns (@johnsyweb)
// @downloadURL  https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/parkrun-cancellation-impact.user.js
// @grant        GM_xmlhttpRequest
// @homepage     https://www.johnsy.com/tampermonkey-parkrun/
// @icon         https://www.google.com/s2/favicons?sz=64&domain=parkrun.com.au
// @license      MIT
// @match        *://www.parkrun.ca/*/results/eventhistory/*
// @match        *://www.parkrun.co.at/*/results/eventhistory/*
// @match        *://www.parkrun.co.nl/*/results/eventhistory/*
// @match        *://www.parkrun.co.nz/*/results/eventhistory/*
// @match        *://www.parkrun.co.za/*/results/eventhistory/*
// @match        *://www.parkrun.com.au/*/results/eventhistory/*
// @match        *://www.parkrun.com.de/*/results/eventhistory/*
// @match        *://www.parkrun.dk/*/results/eventhistory/*
// @match        *://www.parkrun.fi/*/results/eventhistory/*
// @match        *://www.parkrun.fr/*/results/eventhistory/*
// @match        *://www.parkrun.ie/*/results/eventhistory/*
// @match        *://www.parkrun.it/*/results/eventhistory/*
// @match        *://www.parkrun.jp/*/results/eventhistory/*
// @match        *://www.parkrun.lt/*/results/eventhistory/*
// @match        *://www.parkrun.my/*/results/eventhistory/*
// @match        *://www.parkrun.no/*/results/eventhistory/*
// @match        *://www.parkrun.org.uk/*/results/eventhistory/*
// @match        *://www.parkrun.pl/*/results/eventhistory/*
// @match        *://www.parkrun.se/*/results/eventhistory/*
// @match        *://www.parkrun.sg/*/results/eventhistory/*
// @match        *://www.parkrun.us/*/results/eventhistory/*
// @namespace    http://tampermonkey.net/
// @run-at       document-end
// @supportURL   https://github.com/johnsyweb/tampermonkey-parkrun/issues/
// @tag          parkrun
// @updateURL    https://raw.githubusercontent.com/johnsyweb/tampermonkey-parkrun/refs/heads/main/parkrun-cancellation-impact.user.js
// @require      https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js
// @require      https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js
// @version      0.3.6
// ==/UserScript==
// DO NOT EDIT - generated from src/ by scripts/build-scripts.js

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _createForOfIteratorHelper(e, t) { var _n = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"]; if (!_n) { if (Array.isArray(e) || (_n = _unsupportedIterableToArray(e)) || t && e && "number" == typeof e.length) { _n && (e = _n); var o = 0, F = function F() {}; return { s: F, n: function n() { return o >= e.length ? { done: !0 } : { done: !1, value: e[o++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var a, i, u = !0; return { s: function s() { _n = _n.call(e); }, n: function n() { u = !0; var r = _n.next(); return r.done ? { done: !0 } : { value: r.value, done: u = !1 }; }, e: function e(r) { a = !0, i = r; }, f: function f() { try { if (!u && null != _n.return) { var r = _n.return(); if (Object(r) !== r) throw TypeError("iterator result is not an object"); } } finally { if (a) throw i; } } }; }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var r, e, o = "function" == typeof Symbol ? Symbol : {}, n = o.iterator || "@@iterator", a = o.toStringTag || "@@toStringTag"; function i(o, n, a, i) { var u = n && n.prototype instanceof Generator ? n : Generator, f = Object.create(u.prototype); return _regeneratorDefine2(f, "_invoke", function (t, o, n) { var a, i, u, f = 0, p = n || [], y = !1, G = { p: 0, n: 0, v: r, a: l, f: l.bind(r, 4), d: function d(t, e) { return a = t, i = 0, u = r, G.n = e, c; } }; function l(t, o) { for (i = t, u = o, e = 0; !y && f && !n && e < p.length; e++) { var n, a = p[e], l = G.p, F = a[2]; t > 3 ? (n = F === o) && (u = a[(i = a[4]) ? 5 : (i = 3, 3)], a[4] = a[5] = r) : a[0] <= l && ((n = t < 2 && l < a[1]) ? (i = 0, G.v = o, G.n = a[1]) : l < F && (n = t < 3 || a[0] > o || o > F) && (a[4] = t, a[5] = o, G.n = F, i = 0)); } if (n || t > 1) return c; throw y = !0, o; } return function (n, p, F) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && l(p, F), i = p, u = F; (e = i < 2 ? r : u) || !y;) { a || (i ? (i > 1 && (G.n = i < 3 ? -1 : u), l(i, u)) : G.v = u); try { if (f = 2, a) { if (i || (n = "next"), e = a[n]) { if (!(e = e.call(a, u))) throw TypeError("iterator result is not an object"); if (!e.done) return e; u = e.value, i < 2 && (i = 0); } else 1 === i && (e = a.return) && e.call(a), i < 2 && (u = TypeError("The iterator does not provide a '" + n + "' method"), i = 1); a = r; } else if ((e = (y = G.n < 0) ? u : t.call(o, G)) !== c) break; } catch (t) { a = r, i = 1, u = t; } finally { f = 1; } } return { value: e, done: y }; }; }(o, a, i), !0), f; } var c = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} e = Object.getPrototypeOf; var u = [][n] ? e(e([][n]())) : (_regeneratorDefine2(e = {}, n, function () { return this; }), e), f = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(u); function p(r) { return Object.setPrototypeOf ? Object.setPrototypeOf(r, GeneratorFunctionPrototype) : (r.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(r, a, "GeneratorFunction")), r.prototype = Object.create(f), r; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(f, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, a, "GeneratorFunction"), _regeneratorDefine2(f), _regeneratorDefine2(f, a, "Generator"), _regeneratorDefine2(f, n, function () { return this; }), _regeneratorDefine2(f, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: p }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(r) { for (var t = 1; t < arguments.length; t++) { var o = null != arguments[t] ? arguments[t] : {}; t % 2 ? ownKeys(Object(o), !0).forEach(function (t) { _defineProperty(r, t, o[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(r, Object.getOwnPropertyDescriptors(o)) : ownKeys(Object(o)).forEach(function (e) { Object.defineProperty(r, e, Object.getOwnPropertyDescriptor(o, e)); }); } return r; }
function _defineProperty(r, t, o) { return (t = _toPropertyKey(t)) in r ? Object.defineProperty(r, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : r[t] = o, r; }
function _toPropertyKey(r) { var o = _toPrimitive(r, "string"); return "symbol" == _typeof(o) ? o : o + ""; }
function _toPrimitive(t, e) { if ("object" != _typeof(t) && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != _typeof(o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function _slicedToArray(e, i) { return _iterableToArrayLimit(e, i) || _unsupportedIterableToArray(e, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, t) { var e = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { var l, n, i, a, u = [], o = !0, f = !1; try { if (i = (e = e.call(r)).next, 0 === t) { if (Object(e) !== e) return; o = !1; } else for (; !(o = (l = i.call(e)).done) && (u.push(l.value), u.length !== t); o = !0); } catch (r) { f = !0, n = r; } finally { try { if (!o && null != e.return && (a = e.return(), Object(a) !== a)) return; } finally { if (f) throw n; } } return u; } }
function _callSpread(a, e, l) { return a.apply(e, l); }
function _toConsumableArray(t) { var m = _iterableToArray(t); return m === t ? _arrayLikeToArray(t) : m || _unsupportedIterableToArray(t) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(t, e) { if (t) { if ("string" == typeof t) return _arrayLikeToArray(t, e); var o = {}.toString.call(t).slice(8, -1); return "Object" === o && t.constructor && (o = t.constructor.name), "Map" === o || "Set" === o ? Array.from(t) : "Arguments" === o || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? _arrayLikeToArray(t, e) : void 0; } }
function _iterableToArray(r) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value); return o; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }


var BASELINE_EVENTS = 12;
var GAP_THRESHOLD_DAYS = 7;
function calculateBaseline(data) {
  if (data.dates.length === 0) {
    return {
      avgFinishers: 0,
      avgVolunteers: 0,
      totalEvents: 0,
      minFinishers: 0,
      maxFinishers: 0,
      minVolunteers: 0,
      maxVolunteers: 0
    };
  }
  var avgFinishers = Math.round(data.finishers.reduce(function (a, b) {
    return a + b;
  }, 0) / data.dates.length);
  var avgVolunteers = Math.round(data.volunteers.reduce(function (a, b) {
    return a + b;
  }, 0) / data.dates.length);
  return {
    avgFinishers: avgFinishers,
    avgVolunteers: avgVolunteers,
    totalEvents: data.dates.length,
    minFinishers: _callSpread(Math.min, Math, _toConsumableArray(data.finishers)),
    maxFinishers: _callSpread(Math.max, Math, _toConsumableArray(data.finishers)),
    minVolunteers: _callSpread(Math.min, Math, _toConsumableArray(data.volunteers)),
    maxVolunteers: _callSpread(Math.max, Math, _toConsumableArray(data.volunteers))
  };
}
function calculateDistance(lat1, lon1, lat2, lon2) {
  var R = 6371;
  var dLat = (lat2 - lat1) * Math.PI / 180;
  var dLon = (lon2 - lon1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
function calculateBearing(lat1, lon1, lat2, lon2) {
  var dLon = (lon2 - lon1) * Math.PI / 180;
  var lat1r = lat1 * Math.PI / 180;
  var lat2r = lat2 * Math.PI / 180;
  var y = Math.sin(dLon) * Math.cos(lat2r);
  var x = Math.cos(lat1r) * Math.sin(lat2r) - Math.sin(lat1r) * Math.cos(lat2r) * Math.cos(dLon);
  var bearing = Math.atan2(y, x) * 180 / Math.PI;
  if (bearing < 0) bearing += 360;
  return bearing;
}
function detectAllEventGaps(historyData, referenceDate) {
  var dates = historyData.rawDates.map(function (d) {
    return parseDateString(d);
  });
  if (dates.length < 1) {
    return [];
  }
  var gaps = [];
  var sortedDates = _toConsumableArray(dates).sort(function (a, b) {
    return a.getTime() - b.getTime();
  });
  for (var i = 1; i < sortedDates.length; i++) {
    var prevDate = sortedDates[i - 1];
    var currDate = sortedDates[i];
    var daysDiff = (currDate - prevDate) / (1000 * 60 * 60 * 24);
    if (daysDiff > GAP_THRESHOLD_DAYS) {
      gaps.push({
        gapStartDate: prevDate,
        gapEndDate: currDate,
        daysDiff: daysDiff,
        eventsBefore: i,
        eventsAfter: sortedDates.length - i
      });
    }
  }
  if (referenceDate && sortedDates.length >= 1) {
    var lastDate = sortedDates[sortedDates.length - 1];
    var refStr = toLocalDateString(referenceDate);
    var refDate = parseDateString(refStr);
    var _daysDiff = (refDate - lastDate) / (1000 * 60 * 60 * 24);
    if (_daysDiff >= GAP_THRESHOLD_DAYS) {
      gaps.push({
        gapStartDate: lastDate,
        gapEndDate: refDate,
        gapEndDateStr: refStr,
        daysDiff: _daysDiff,
        eventsBefore: dates.length,
        eventsAfter: 0
      });
    }
  }
  return gaps;
}
function detectEventGap(historyData, referenceDate) {
  var dates = historyData.rawDates.map(function (d) {
    return parseDateString(d);
  });
  if (dates.length < 1) {
    return null;
  }
  var lastDate = new Date(_callSpread(Math.max, Math, _toConsumableArray(dates.map(function (d) {
    return d.getTime();
  }))));

  // Prefer ongoing cancellation (last event to reference date) when it exists
  if (referenceDate) {
    var refStr = toLocalDateString(referenceDate);
    var refDate = parseDateString(refStr);
    var daysDiff = (refDate - lastDate) / (1000 * 60 * 60 * 24);
    if (daysDiff >= GAP_THRESHOLD_DAYS) {
      return {
        gapStartDate: lastDate,
        gapEndDate: refDate,
        gapEndDateStr: refStr,
        daysDiff: daysDiff,
        eventsBefore: dates.length,
        eventsAfter: 0
      };
    }
  }
  var gaps = [];
  for (var i = 1; i < dates.length; i++) {
    var prevDate = dates[i - 1];
    var currDate = dates[i];
    var _daysDiff2 = (currDate - prevDate) / (1000 * 60 * 60 * 24);
    if (_daysDiff2 > GAP_THRESHOLD_DAYS) {
      gaps.push({
        gapStartDate: prevDate,
        gapEndDate: currDate,
        daysDiff: _daysDiff2,
        eventsBefore: i,
        eventsAfter: dates.length - i
      });
    }
  }
  if (gaps.length > 0) {
    return gaps[gaps.length - 1];
  }
  return null;
}
function filterEventsByDateRange(historyData, startDate, endDate) {
  var filtered = {
    dates: [],
    finishers: [],
    volunteers: []
  };
  historyData.rawDates.forEach(function (dateStr, index) {
    var date = new Date(dateStr);
    if (date >= startDate && date <= endDate) {
      filtered.dates.push(historyData.dates[index]);
      filtered.finishers.push(historyData.finishers[index]);
      filtered.volunteers.push(historyData.volunteers[index]);
    }
  });
  return filtered;
}
function getBaselineEventsBefore(historyData, targetDate) {
  var n = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : BASELINE_EVENTS;
  var targetStr = targetDate.toISOString().split('T')[0];
  var parsedTarget = parseDateString(targetStr);
  var indices = [];
  for (var i = historyData.rawDates.length - 1; i >= 0; i--) {
    var eventDate = parseDateString(historyData.rawDates[i]);
    if (eventDate < parsedTarget) {
      indices.push(i);
      if (indices.length >= n) break;
    }
  }
  indices.reverse();
  var filtered = {
    dates: indices.map(function (i) {
      return historyData.dates[i];
    }),
    finishers: indices.map(function (i) {
      return historyData.finishers[i];
    }),
    volunteers: indices.map(function (i) {
      return historyData.volunteers[i];
    })
  };
  var baseline = calculateBaseline(filtered);
  var window = indices.length > 0 ? {
    start: parseDateString(historyData.rawDates[indices[0]]),
    end: parseDateString(historyData.rawDates[indices[indices.length - 1]])
  } : {
    start: new Date(parsedTarget),
    end: new Date(parsedTarget)
  };
  return {
    filtered: filtered,
    window: window,
    baseline: baseline
  };
}
function dayOfWeekForDateString(dateStr) {
  var _dateStr$split$map = dateStr.split('-').map(Number),
    _dateStr$split$map2 = _slicedToArray(_dateStr$split$map, 3),
    y = _dateStr$split$map2[0],
    m = _dateStr$split$map2[1],
    d = _dateStr$split$map2[2];
  var q = d;
  var month = m < 3 ? m + 12 : m;
  var year = m < 3 ? y - 1 : y;
  var K = year % 100;
  var J = Math.floor(year / 100);
  var h = (q + Math.floor(13 * (month + 1) / 5) + K + Math.floor(K / 4) + Math.floor(J / 4) - 2 * J) % 7;
  return (h + 6) % 7; // 0=Sun, 6=Sat
}
function addDaysToDateString(dateStr, days) {
  var d = parseDateString(dateStr);
  var msPerDay = 24 * 60 * 60 * 1000;
  var result = new Date(d.getTime() + days * msPerDay);
  return result.toISOString().split('T')[0];
}
function getCancellationSaturdays(gapStartDate, gapEndDate) {
  var saturdays = [];
  var startStr = gapStartDate.toISOString().split('T')[0];
  var startDayOfWeek = dayOfWeekForDateString(startStr);
  var daysUntilSaturday = (6 - startDayOfWeek) % 7;
  if (daysUntilSaturday === 0) {
    daysUntilSaturday = 7;
  }
  var currentStr = addDaysToDateString(startStr, daysUntilSaturday);
  var current = parseDateString(currentStr);
  while (current < gapEndDate) {
    saturdays.push(new Date(current));
    currentStr = addDaysToDateString(currentStr, 7);
    current = parseDateString(currentStr);
  }
  return saturdays;
}
function getMostRecentCancellationDate(gapInfo) {
  var referenceDate = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
  if (!gapInfo) return null;
  var refDateStr = referenceDate && gapInfo.gapEndDateStr ? toLocalDateString(referenceDate) : gapInfo.gapEndDateStr;
  if (refDateStr && dayOfWeekForDateString(refDateStr) === 6) {
    var _refDateStr$split$map = refDateStr.split('-').map(Number),
      _refDateStr$split$map2 = _slicedToArray(_refDateStr$split$map, 3),
      y = _refDateStr$split$map2[0],
      m = _refDateStr$split$map2[1],
      d = _refDateStr$split$map2[2];
    return new Date(y, m - 1, d);
  }
  var endDate = refDateStr ? parseDateString(refDateStr) : gapInfo.gapEndDate;
  var sats = getCancellationSaturdays(gapInfo.gapStartDate, endDate);
  return sats.length > 0 ? sats[sats.length - 1] : null;
}
function parseDateString(dateStr) {
  return new Date("".concat(dateStr, "T00:00:00Z"));
}
function toLocalDateString(date) {
  var y = date.getFullYear();
  var m = String(date.getMonth() + 1).padStart(2, '0');
  var d = String(date.getDate()).padStart(2, '0');
  return "".concat(y, "-").concat(m, "-").concat(d);
}
function getNotHeldLabel(historyData, cancellationDate) {
  var _historyData$rawDates;
  if (!(historyData !== null && historyData !== void 0 && (_historyData$rawDates = historyData.rawDates) !== null && _historyData$rawDates !== void 0 && _historyData$rawDates.length)) return null;
  var launchDate = parseDateString(historyData.rawDates[0]);
  var cancelStr = cancellationDate.toISOString().split('T')[0];
  var cancelDate = parseDateString(cancelStr);
  if (launchDate <= cancelDate) return null;
  return "Launched ".concat(historyData.dates[0]);
}
function isFinishersMaxUpToEvent(historyData, targetEventNumber, targetFinishers) {
  if (!historyData || !historyData.eventNumbers || historyData.eventNumbers.length === 0) {
    return false;
  }
  var targetIdx = historyData.eventNumbers.indexOf(String(targetEventNumber));
  if (targetIdx === -1) {
    return false;
  }

  // Check if targetFinishers is the max from event 1 (index 0) to targetEventNumber (targetIdx, inclusive)
  var eventFinishersUpToTarget = historyData.finishers.slice(0, targetIdx + 1);
  var maxUpToTarget = Math.max.apply(Math, _toConsumableArray(eventFinishersUpToTarget));
  return targetFinishers === maxUpToTarget;
}
var WAF_TITLE = 'JavaScript is disabled';
function isInvalidHistoryData(data) {
  return !data || data.title === WAF_TITLE;
}
var NOTIFY_NEIGHBOURS_HASH = '#notify-neighbours';
var CONTACT_LINK_SELECTOR = '#footerStats > div > p > a';
var MAILTO_PREFIX = 'mailto:';
function isNotifyNeighboursRequested(hash) {
  return hash === NOTIFY_NEIGHBOURS_HASH;
}
function emailFromMailtoHref(href) {
  if (!href || !href.startsWith(MAILTO_PREFIX)) return null;
  return decodeURIComponent(href.slice(MAILTO_PREFIX.length).split('?')[0]) || null;
}
var HUMAN_CHECK_PATTERN = /confirm you are human/i;
function isBlockedDocument(doc) {
  var _doc$querySelector$te, _doc$querySelector;
  var heading = (_doc$querySelector$te = (_doc$querySelector = doc.querySelector('h1')) === null || _doc$querySelector === void 0 ? void 0 : _doc$querySelector.textContent.trim()) !== null && _doc$querySelector$te !== void 0 ? _doc$querySelector$te : '';
  return heading === WAF_TITLE || HUMAN_CHECK_PATTERN.test(heading) || HUMAN_CHECK_PATTERN.test(doc.title);
}
function parseContactPage(html) {
  var _emails$find;
  var doc = new DOMParser().parseFromString(html, 'text/html');
  if (isBlockedDocument(doc)) return {
    blocked: true,
    email: null
  };
  var links = Array.from(doc.querySelectorAll(CONTACT_LINK_SELECTOR));
  var emails = links.map(function (link) {
    return emailFromMailtoHref(link.getAttribute('href'));
  });
  return {
    blocked: false,
    email: (_emails$find = emails.find(Boolean)) !== null && _emails$find !== void 0 ? _emails$find : null
  };
}
var CONTACT_EMAIL_DOMAIN = 'parkrun.com';
function guessContactEmail(eventName) {
  return "".concat(eventName.replace(/[^a-z0-9]/gi, ''), "@").concat(CONTACT_EMAIL_DOMAIN);
}
function quoteDisplayName(name) {
  return "\"".concat(name.replace(/[\\"]/g, '\\$&'), "\"");
}
function formatContactEntry(_ref) {
  var name = _ref.name,
    distance = _ref.distance,
    email = _ref.email;
  var displayName = quoteDisplayName("".concat(name, " (").concat(Number(distance).toFixed(1), "km)"));
  return "".concat(displayName, " <").concat(email !== null && email !== void 0 ? email : 'email unavailable', ">");
}
function joinContactEntries(contacts) {
  return contacts.map(formatContactEntry).join('\n');
}
function knownAddresses(contacts) {
  return contacts.map(function (contact) {
    return contact.email;
  }).filter(Boolean);
}
function joinContactAddresses(contacts) {
  return knownAddresses(contacts).join(', ');
}
function buildMailtoLink(addresses) {
  if (addresses.length === 0) return null;
  return "mailto:?bcc=".concat(addresses.map(encodeURIComponent).join(','));
}
var CONTACT_CACHE_PREFIX = 'parkrun_contact_';
var CONTACT_RETRY_DELAY_MS = 1000;
var CONTACT_FETCH_PAUSE_MS = 100;
var RETRYABLE_OUTCOMES = new Set(['blocked', 'failed']);
function createContactCache(storage, ttlMs) {
  var now = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : Date.now;
  var keyFor = function keyFor(eventName) {
    return "".concat(CONTACT_CACHE_PREFIX).concat(eventName);
  };
  return {
    get: function get(eventName) {
      try {
        var _JSON$parse = JSON.parse(storage.getItem(keyFor(eventName))),
          email = _JSON$parse.email,
          timestamp = _JSON$parse.timestamp;
        return now() - timestamp < ttlMs ? email : null;
      } catch (_unused) {
        return null;
      }
    },
    set: function set(eventName, email) {
      try {
        storage.setItem(keyFor(eventName), JSON.stringify({
          email: email,
          timestamp: now()
        }));
      } catch (error) {
        console.warn("Failed to cache contact for ".concat(eventName, ":"), error);
      }
    },
    clear: function clear() {
      var keys = Array.from({
        length: storage.length
      }, function (_, index) {
        return storage.key(index);
      });
      var contactKeys = keys.filter(function (key) {
        return key.startsWith(CONTACT_CACHE_PREFIX);
      });
      contactKeys.forEach(function (key) {
        return storage.removeItem(key);
      });
      return contactKeys.length;
    }
  };
}
function fetchContactPage(_x, _x2) {
  return _fetchContactPage.apply(this, arguments);
}
function _fetchContactPage() {
  _fetchContactPage = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee0(url, fetchFn) {
    var response, html;
    return _regenerator().w(function (_context0) {
      while (1) switch (_context0.n) {
        case 0:
          _context0.n = 1;
          return fetchFn(url);
        case 1:
          response = _context0.v;
          _context0.n = 2;
          return response.text();
        case 2:
          html = _context0.v;
          if (!(!response.ok && !parseContactPage(html).blocked)) {
            _context0.n = 3;
            break;
          }
          throw new Error("HTTP ".concat(response.status));
        case 3:
          return _context0.a(2, html);
      }
    }, _callee0);
  }));
  return _fetchContactPage.apply(this, arguments);
}
function attemptContactFetch(_x3, _x4) {
  return _attemptContactFetch.apply(this, arguments);
}
function _attemptContactFetch() {
  _attemptContactFetch = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee1(url, fetchPage) {
    var _parseContactPage, blocked, email, _t9, _t0;
    return _regenerator().w(function (_context1) {
      while (1) switch (_context1.p = _context1.n) {
        case 0:
          _context1.p = 0;
          _t9 = parseContactPage;
          _context1.n = 1;
          return fetchPage(url);
        case 1:
          _parseContactPage = _t9(_context1.v);
          blocked = _parseContactPage.blocked;
          email = _parseContactPage.email;
          if (!blocked) {
            _context1.n = 2;
            break;
          }
          return _context1.a(2, {
            outcome: 'blocked'
          });
        case 2:
          return _context1.a(2, email ? {
            outcome: 'found',
            email: email
          } : {
            outcome: 'missing'
          });
        case 3:
          _context1.p = 3;
          _t0 = _context1.v;
          console.error("Failed to fetch ".concat(url, ":"), _t0);
          return _context1.a(2, {
            outcome: 'failed'
          });
      }
    }, _callee1, null, [[0, 3]]);
  }));
  return _attemptContactFetch.apply(this, arguments);
}
function contactFromAttempt(attempt, _ref2) {
  var eventName = _ref2.eventName,
    cache = _ref2.cache;
  if (attempt.outcome === 'found') {
    cache.set(eventName, attempt.email);
    return {
      email: attempt.email,
      source: 'scraped'
    };
  }
  if (attempt.outcome === 'blocked') {
    return {
      email: guessContactEmail(eventName),
      source: 'guessed'
    };
  }
  return {
    email: null,
    source: 'unavailable'
  };
}
function resolveNeighbourContact(_x5) {
  return _resolveNeighbourContact.apply(this, arguments);
}
function _resolveNeighbourContact() {
  _resolveNeighbourContact = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee10(_ref3) {
    var eventName, origin, fetchPage, cache, wait, cachedEmail, url, attempt;
    return _regenerator().w(function (_context10) {
      while (1) switch (_context10.n) {
        case 0:
          eventName = _ref3.eventName, origin = _ref3.origin, fetchPage = _ref3.fetchPage, cache = _ref3.cache, wait = _ref3.wait;
          cachedEmail = cache.get(eventName);
          if (!cachedEmail) {
            _context10.n = 1;
            break;
          }
          return _context10.a(2, {
            email: cachedEmail,
            source: 'scraped'
          });
        case 1:
          url = "".concat(origin, "/").concat(eventName, "/results/eventhistory/");
          _context10.n = 2;
          return attemptContactFetch(url, fetchPage);
        case 2:
          attempt = _context10.v;
          if (!RETRYABLE_OUTCOMES.has(attempt.outcome)) {
            _context10.n = 5;
            break;
          }
          _context10.n = 3;
          return wait(CONTACT_RETRY_DELAY_MS);
        case 3:
          _context10.n = 4;
          return attemptContactFetch(url, fetchPage);
        case 4:
          attempt = _context10.v;
        case 5:
          return _context10.a(2, contactFromAttempt(attempt, {
            eventName: eventName,
            cache: cache
          }));
      }
    }, _callee10);
  }));
  return _resolveNeighbourContact.apply(this, arguments);
}
var PLURAL_RULES = new Intl.PluralRules('en-AU');
function pluralise(count, singular, plural) {
  return "".concat(count, " ").concat(PLURAL_RULES.select(count) === 'one' ? singular : plural);
}
function countBySource(contacts, source) {
  return contacts.filter(function (contact) {
    return contact.source === source;
  }).length;
}
function describeContactOutcome(contacts, total, stopped) {
  var found = countBySource(contacts, 'scraped');
  var guessed = countBySource(contacts, 'guessed');
  var unavailable = countBySource(contacts, 'unavailable');
  var tally = "".concat(pluralise(found, 'email', 'emails'), " found, ").concat(guessed, " guessed, ").concat(unavailable, " unavailable");
  var heading = stopped ? "Partial list (stopped at ".concat(contacts.length, " of ").concat(total, " neighbours)") : pluralise(contacts.length, 'neighbour', 'neighbours');
  return "".concat(heading, ": ").concat(tally);
}
function styleContactButton(button, styles, enabled) {
  button.style.padding = '8px 14px';
  button.style.marginRight = '8px';
  button.style.border = 'none';
  button.style.borderRadius = '4px';
  button.style.fontSize = '14px';
  button.style.fontWeight = '600';
  button.style.textDecoration = 'none';
  button.style.display = 'inline-block';
  button.style.color = '#1c1b2a';
  button.style.backgroundColor = enabled ? styles.lineColor : styles.gridColor;
  button.style.cursor = enabled ? 'pointer' : 'not-allowed';
}
function createContactButton(doc, styles, label, enabled) {
  var button = doc.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.disabled = !enabled;
  styleContactButton(button, styles, enabled);
  return button;
}
function setContactButtonEnabled(button, styles, enabled) {
  button.disabled = !enabled;
  styleContactButton(button, styles, enabled);
}
function createComposeLink(doc, styles) {
  var link = doc.createElement('a');
  link.textContent = 'Compose email (Bcc)';
  link.setAttribute('aria-disabled', 'true');
  styleContactButton(link, styles, false);
  return link;
}
function enableComposeLink(link, styles, addresses) {
  var href = buildMailtoLink(addresses);
  if (!href) return;
  link.setAttribute('href', href);
  link.removeAttribute('aria-disabled');
  styleContactButton(link, styles, true);
}
var CONTACT_SOURCE_KEY = [{
  source: 'scraped',
  label: "Read from the event's page"
}, {
  source: 'guessed',
  label: "Guessed from the event's web address name (parkrun blocked its page)"
}, {
  source: 'unavailable',
  label: 'No address found'
}];
function contactSourceColour(source, styles) {
  var colours = {
    scraped: styles.successColor,
    guessed: styles.barColor,
    unavailable: styles.alertColor
  };
  return colours[source];
}
function createContactKey(doc, styles) {
  var key = doc.createElement('div');
  key.setAttribute('role', 'group');
  key.setAttribute('aria-label', 'Key');
  key.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 20px;margin:12px 0;font-size:13px;';
  CONTACT_SOURCE_KEY.forEach(function (_ref4) {
    var source = _ref4.source,
      label = _ref4.label;
    var entry = doc.createElement('span');
    entry.dataset.source = source;
    entry.style.color = styles.subtleTextColor;
    var swatch = doc.createElement('span');
    swatch.setAttribute('aria-hidden', 'true');
    swatch.style.cssText = "display:inline-block;width:12px;height:12px;margin-right:6px;border-radius:2px;vertical-align:middle;background-color:".concat(contactSourceColour(source, styles), ";");
    entry.appendChild(swatch);
    entry.appendChild(doc.createTextNode(label));
    key.appendChild(entry);
  });
  return key;
}
function contactEntryItem(doc, styles, contact, pageUrlFor) {
  var colour = contactSourceColour(contact.source, styles);
  var item = doc.createElement('li');
  item.dataset.source = contact.source;
  item.style.cssText = "margin:4px 0;padding:2px 8px;border-left:4px solid ".concat(colour, ";background-color:").concat(colour, "22;");
  item.appendChild(doc.createTextNode(formatContactEntry(contact)));
  if (contact.source === 'guessed') {
    item.appendChild(doc.createTextNode(' (guessed: parkrun blocked its page)'));
  }
  if (contact.source === 'unavailable') {
    var link = doc.createElement('a');
    link.href = pageUrlFor(contact);
    link.textContent = 'check its page';
    link.style.color = styles.lineColor;
    item.appendChild(doc.createTextNode(' ('));
    item.appendChild(link);
    item.appendChild(doc.createTextNode(')'));
  }
  return item;
}
function createContactPanel(_ref5) {
  var doc = _ref5.doc,
    styles = _ref5.styles,
    pageUrlFor = _ref5.pageUrlFor,
    copyText = _ref5.copyText,
    onStop = _ref5.onStop,
    onClearCache = _ref5.onClearCache;
  var element = doc.createElement('div');
  element.className = 'parkrun-notify-neighbours';
  element.style.cssText = "width:100%;max-width:1200px;margin:20px auto;padding:20px;box-sizing:border-box;text-align:left;border-radius:8px;background-color:".concat(styles.backgroundColor, ";color:").concat(styles.textColor, ";");
  var heading = doc.createElement('h3');
  heading.textContent = 'Neighbouring parkruns to notify';
  heading.style.color = styles.barColor;
  element.appendChild(heading);
  var status = doc.createElement('p');
  status.setAttribute('role', 'status');
  status.style.color = styles.subtleTextColor;
  element.appendChild(status);
  var controls = doc.createElement('div');
  var stopButton = createContactButton(doc, styles, 'Stop', true);
  var copyListButton = createContactButton(doc, styles, 'Copy list', false);
  var copyAddressesButton = createContactButton(doc, styles, 'Copy addresses only', false);
  var composeLink = createComposeLink(doc, styles);
  var clearCacheButton = createContactButton(doc, styles, 'Clear cache and recheck', false);
  [stopButton, copyListButton, copyAddressesButton, composeLink, clearCacheButton].forEach(function (control) {
    return controls.appendChild(control);
  });
  element.appendChild(controls);
  element.appendChild(createContactKey(doc, styles));
  var list = doc.createElement('ul');
  list.style.listStyle = 'none';
  list.style.padding = '0';
  list.style.fontFamily = 'monospace';
  element.appendChild(list);
  var total = 0;
  var copy = function copy(text, successMessage) {
    return copyText(text).then(function () {
      status.textContent = successMessage;
    }, function (error) {
      console.error('Failed to copy to the clipboard:', error);
      status.textContent = 'Could not copy to the clipboard.';
    });
  };
  stopButton.addEventListener('click', onStop);
  clearCacheButton.addEventListener('click', onClearCache);
  return {
    element: element,
    update: function update(contact, done, expected) {
      total = expected;
      status.textContent = "Checked ".concat(done, "/").concat(expected, " neighbours (latest: ").concat(contact.name, ")");
      list.appendChild(contactEntryItem(doc, styles, contact, pageUrlFor));
    },
    finish: function finish(contacts, _ref6) {
      var stopped = _ref6.stopped;
      stopButton.remove();
      status.textContent = describeContactOutcome(contacts, total, stopped);
      var addresses = knownAddresses(contacts);
      setContactButtonEnabled(copyListButton, styles, contacts.length > 0);
      setContactButtonEnabled(copyAddressesButton, styles, addresses.length > 0);
      setContactButtonEnabled(clearCacheButton, styles, true);
      enableComposeLink(composeLink, styles, addresses);
      copyListButton.addEventListener('click', function () {
        return copy(joinContactEntries(contacts), 'Copied the list.');
      });
      copyAddressesButton.addEventListener('click', function () {
        return copy(joinContactAddresses(contacts), "Copied ".concat(pluralise(addresses.length, 'address', 'addresses'), "."));
      });
    }
  };
}
function collectNeighbourContacts(_x6) {
  return _collectNeighbourContacts.apply(this, arguments);
}
function _collectNeighbourContacts() {
  _collectNeighbourContacts = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee11(_ref7) {
    var neighbours, resolve, onContact, shouldStop, wait, contacts, _iterator, _step, neighbour, _neighbour$properties, eventname, EventShortName, resolved, contact, _t1;
    return _regenerator().w(function (_context11) {
      while (1) switch (_context11.p = _context11.n) {
        case 0:
          neighbours = _ref7.neighbours, resolve = _ref7.resolve, onContact = _ref7.onContact, shouldStop = _ref7.shouldStop, wait = _ref7.wait;
          contacts = [];
          _iterator = _createForOfIteratorHelper(neighbours);
          _context11.p = 1;
          _iterator.s();
        case 2:
          if ((_step = _iterator.n()).done) {
            _context11.n = 6;
            break;
          }
          neighbour = _step.value;
          if (!shouldStop()) {
            _context11.n = 3;
            break;
          }
          return _context11.a(3, 6);
        case 3:
          _neighbour$properties = neighbour.properties, eventname = _neighbour$properties.eventname, EventShortName = _neighbour$properties.EventShortName;
          _context11.n = 4;
          return resolve(eventname);
        case 4:
          resolved = _context11.v;
          contact = _objectSpread({
            eventName: eventname,
            name: EventShortName || eventname,
            distance: neighbour.distance
          }, resolved);
          contacts.push(contact);
          onContact(contact, contacts.length, neighbours.length);
          _context11.n = 5;
          return wait(CONTACT_FETCH_PAUSE_MS);
        case 5:
          _context11.n = 2;
          break;
        case 6:
          _context11.n = 8;
          break;
        case 7:
          _context11.p = 7;
          _t1 = _context11.v;
          _iterator.e(_t1);
        case 8:
          _context11.p = 8;
          _iterator.f();
          return _context11.f(8);
        case 9:
          return _context11.a(2, contacts);
      }
    }, _callee11, null, [[1, 7, 8, 9]]);
  }));
  return _collectNeighbourContacts.apply(this, arguments);
}
function runNeighbourContacts(_x7) {
  return _runNeighbourContacts.apply(this, arguments);
}
function _runNeighbourContacts() {
  _runNeighbourContacts = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee13(_ref8) {
    var doc, styles, neighbours, origin, fetchPage, storage, ttlMs, copyText, wait, insertPanel, cache, _run;
    return _regenerator().w(function (_context13) {
      while (1) switch (_context13.n) {
        case 0:
          doc = _ref8.doc, styles = _ref8.styles, neighbours = _ref8.neighbours, origin = _ref8.origin, fetchPage = _ref8.fetchPage, storage = _ref8.storage, ttlMs = _ref8.ttlMs, copyText = _ref8.copyText, wait = _ref8.wait, insertPanel = _ref8.insertPanel;
          cache = createContactCache(storage, ttlMs);
          _run = /*#__PURE__*/function () {
            var _run2 = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee12() {
              var stopRequested, panel, contacts;
              return _regenerator().w(function (_context12) {
                while (1) switch (_context12.n) {
                  case 0:
                    stopRequested = false;
                    panel = createContactPanel({
                      doc: doc,
                      styles: styles,
                      pageUrlFor: function pageUrlFor(contact) {
                        return "".concat(origin, "/").concat(contact.eventName, "/results/eventhistory/");
                      },
                      copyText: copyText,
                      onStop: function onStop() {
                        stopRequested = true;
                      },
                      onClearCache: function onClearCache() {
                        panel.element.remove();
                        cache.clear();
                        _run();
                      }
                    });
                    insertPanel(panel.element);
                    _context12.n = 1;
                    return collectNeighbourContacts({
                      neighbours: neighbours,
                      resolve: function resolve(eventName) {
                        return resolveNeighbourContact({
                          eventName: eventName,
                          origin: origin,
                          fetchPage: fetchPage,
                          cache: cache,
                          wait: wait
                        });
                      },
                      onContact: panel.update,
                      shouldStop: function shouldStop() {
                        return stopRequested;
                      },
                      wait: wait
                    });
                  case 1:
                    contacts = _context12.v;
                    panel.finish(contacts, {
                      stopped: stopRequested && contacts.length < neighbours.length
                    });
                    return _context12.a(2, contacts);
                }
              }, _callee12);
            }));
            function run() {
              return _run2.apply(this, arguments);
            }
            return run;
          }();
          return _context13.a(2, _run());
      }
    }, _callee13);
  }));
  return _runNeighbourContacts.apply(this, arguments);
}
(function () {
  'use strict';

  var STYLES = {
    backgroundColor: '#1c1b2a',
    barColor: '#f59e0b',
    // amber 500
    alertColor: '#ef4444',
    // red 500
    lineColor: '#22d3ee',
    // cyan 400
    textColor: '#f3f4f6',
    subtleTextColor: '#d1d5db',
    gridColor: 'rgba(243, 244, 246, 0.18)',
    successColor: '#10b981' // emerald 500
  };
  var CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

  var state = {
    currentEvent: null,
    allParkruns: null,
    gapInfo: null,
    nearbyParkruns: [],
    fetchController: null,
    analysisComplete: false,
    impactData: null,
    currentCancellationIndex: -1,
    cancellationDates: [],
    sortColumn: 'distance',
    sortDirection: 'asc'
  };
  function insertAfterFirst(selector, element) {
    var pageTitle = document.querySelector(selector);
    if (pageTitle && pageTitle.parentNode) {
      if (pageTitle.nextSibling) {
        pageTitle.parentNode.insertBefore(element, pageTitle.nextSibling);
      } else {
        pageTitle.parentNode.appendChild(element);
      }
    }
  }
  function fetchAllParkruns() {
    return _fetchAllParkruns.apply(this, arguments);
  }
  function _fetchAllParkruns() {
    _fetchAllParkruns = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3() {
      var CACHE_KEY, _data$events, cached, _JSON$parse2, _data, timestamp, age, response, data, features, _t3, _t4;
      return _regenerator().w(function (_context3) {
        while (1) switch (_context3.p = _context3.n) {
          case 0:
            CACHE_KEY = 'parkrun_events_cache';
            _context3.p = 1;
            cached = localStorage.getItem(CACHE_KEY);
            if (!cached) {
              _context3.n = 5;
              break;
            }
            _context3.p = 2;
            _JSON$parse2 = JSON.parse(cached), _data = _JSON$parse2.data, timestamp = _JSON$parse2.timestamp;
            age = Date.now() - timestamp;
            if (!(age < CACHE_DURATION_MS)) {
              _context3.n = 3;
              break;
            }
            console.log("Using cached parkrun events (".concat(Math.round(age / 1000 / 60), " minutes old)"));
            return _context3.a(2, _data);
          case 3:
            _context3.n = 5;
            break;
          case 4:
            _context3.p = 4;
            _t3 = _context3.v;
            console.log('Cache parse error, fetching fresh data', _t3);
          case 5:
            console.log('Fetching parkrun events from https://images.parkrun.com/events.json');
            _context3.n = 6;
            return fetch('https://images.parkrun.com/events.json');
          case 6:
            response = _context3.v;
            if (response.ok) {
              _context3.n = 7;
              break;
            }
            console.error('Fetch failed with status:', response.status);
            return _context3.a(2, []);
          case 7:
            _context3.n = 8;
            return response.json();
          case 8:
            data = _context3.v;
            features = ((_data$events = data.events) === null || _data$events === void 0 ? void 0 : _data$events.features) || data.features || [];
            if (!(!features || features.length === 0)) {
              _context3.n = 9;
              break;
            }
            console.error('No features found in response data');
            return _context3.a(2, []);
          case 9:
            try {
              localStorage.setItem(CACHE_KEY, JSON.stringify({
                data: features,
                timestamp: Date.now()
              }));
            } catch (cacheError) {
              console.warn('Failed to cache parkrun events:', cacheError);
            }
            console.log('Successfully loaded', features.length, 'parkrun events');
            return _context3.a(2, features);
          case 10:
            _context3.p = 10;
            _t4 = _context3.v;
            console.error('Failed to fetch parkruns:', _t4);
            return _context3.a(2, []);
        }
      }, _callee3, null, [[2, 4], [1, 10]]);
    }));
    return _fetchAllParkruns.apply(this, arguments);
  }
  function getCurrentEventInfo() {
    var pathParts = window.location.pathname.split('/');
    var eventName = pathParts[1];
    var domain = window.location.hostname;
    return {
      eventName: eventName,
      domain: domain,
      url: window.location.origin
    };
  }
  function findNearbyParkruns(currentEvent, allParkruns) {
    var maxDistanceKm = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 50;
    var current = allParkruns.find(function (p) {
      return p.properties.eventname === currentEvent.eventName;
    });
    if (!current) return [];
    var _current$geometry$coo = _slicedToArray(current.geometry.coordinates, 2),
      currentLon = _current$geometry$coo[0],
      currentLat = _current$geometry$coo[1];
    var currentCountry = current.properties.countrycode;
    var currentSeries = current.properties.seriesid;
    return allParkruns.filter(function (parkrun) {
      if (parkrun.properties.eventname === currentEvent.eventName) return false;
      if (parkrun.properties.countrycode !== currentCountry) return false;
      if (parkrun.properties.seriesid !== currentSeries) return false;
      var _parkrun$geometry$coo = _slicedToArray(parkrun.geometry.coordinates, 2),
        lon = _parkrun$geometry$coo[0],
        lat = _parkrun$geometry$coo[1];
      var latDiff = Math.abs(lat - currentLat);
      var lonDiff = Math.abs(lon - currentLon);
      if (latDiff > 0.5 || lonDiff > 0.5) return false;
      var distance = calculateDistance(currentLat, currentLon, lat, lon);
      return distance <= maxDistanceKm;
    }).map(function (parkrun) {
      var _parkrun$geometry$coo2 = _slicedToArray(parkrun.geometry.coordinates, 2),
        lon = _parkrun$geometry$coo2[0],
        lat = _parkrun$geometry$coo2[1];
      var distance = calculateDistance(currentLat, currentLon, lat, lon);
      return _objectSpread(_objectSpread({}, parkrun), {}, {
        distance: distance
      });
    }).sort(function (a, b) {
      return a.distance - b.distance;
    });
  }
  function extractEventHistoryData() {
    var _document$querySelect, _document$querySelect2;
    var title = (_document$querySelect = (_document$querySelect2 = document.querySelector('h1')) === null || _document$querySelect2 === void 0 ? void 0 : _document$querySelect2.textContent.trim()) !== null && _document$querySelect !== void 0 ? _document$querySelect : 'Event History';
    var eventNumbers = [];
    var dates = [];
    var rawDates = [];
    var finishers = [];
    var volunteers = [];
    var rows = document.querySelectorAll('tr.Results-table-row');
    Array.from(rows).reverse().forEach(function (row) {
      var eventNumber = row.getAttribute('data-parkrun');
      if (eventNumber) {
        eventNumbers.push(eventNumber);
      }
      var date = row.getAttribute('data-date');
      if (date) {
        rawDates.push(date);
        var dateObj = new Date(date);
        var formattedDate = dateObj.toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
        dates.push(formattedDate);
      }
      var finishersCount = row.getAttribute('data-finishers');
      if (finishersCount) {
        finishers.push(parseInt(finishersCount, 10));
      }
      var volunteersCount = row.getAttribute('data-volunteers');
      if (volunteersCount) {
        volunteers.push(parseInt(volunteersCount, 10));
      }
    });
    return {
      title: title,
      eventNumbers: eventNumbers,
      dates: dates,
      rawDates: rawDates,
      finishers: finishers,
      volunteers: volunteers
    };
  }
  function findEventOnDate(historyData, targetDate) {
    var targetStr = targetDate.toISOString().split('T')[0];
    for (var i = 0; i < historyData.rawDates.length; i++) {
      if (historyData.rawDates[i] === targetStr) {
        return {
          date: historyData.dates[i],
          eventNumber: historyData.eventNumbers[i],
          finishers: historyData.finishers[i],
          volunteers: historyData.volunteers[i]
        };
      }
    }
    return null;
  }
  function fetchEventHistory(_x8, _x9) {
    return _fetchEventHistory.apply(this, arguments);
  }
  function _fetchEventHistory() {
    _fetchEventHistory = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4(eventName, domain) {
      var CACHE_KEY, _doc$querySelector$te2, _doc$querySelector2, cached, _JSON$parse3, data, timestamp, age, url, response, html, parser, doc, title, eventNumbers, dates, rawDates, finishers, volunteers, rows, historyData, _t5, _t6;
      return _regenerator().w(function (_context4) {
        while (1) switch (_context4.p = _context4.n) {
          case 0:
            CACHE_KEY = "parkrun_history_".concat(eventName);
            _context4.p = 1;
            cached = localStorage.getItem(CACHE_KEY);
            if (!cached) {
              _context4.n = 6;
              break;
            }
            _context4.p = 2;
            _JSON$parse3 = JSON.parse(cached), data = _JSON$parse3.data, timestamp = _JSON$parse3.timestamp;
            if (!isInvalidHistoryData(data)) {
              _context4.n = 3;
              break;
            }
            localStorage.removeItem(CACHE_KEY);
            console.log("Discarding invalid cached history for ".concat(eventName, ", re-fetching"));
            _context4.n = 4;
            break;
          case 3:
            age = Date.now() - timestamp;
            if (!(age < CACHE_DURATION_MS)) {
              _context4.n = 4;
              break;
            }
            console.log("Using cached history for ".concat(eventName, " (").concat(Math.round(age / 1000 / 60), " minutes old)"));
            return _context4.a(2, data);
          case 4:
            _context4.n = 6;
            break;
          case 5:
            _context4.p = 5;
            _t5 = _context4.v;
            console.log("Cache parse error for ".concat(eventName, ", fetching fresh data"), _t5);
          case 6:
            // Fetch from network
            url = "".concat(domain, "/").concat(eventName, "/results/eventhistory/");
            _context4.n = 7;
            return fetch(url);
          case 7:
            response = _context4.v;
            if (response.ok) {
              _context4.n = 8;
              break;
            }
            throw new Error("HTTP ".concat(response.status));
          case 8:
            _context4.n = 9;
            return response.text();
          case 9:
            html = _context4.v;
            parser = new DOMParser();
            doc = parser.parseFromString(html, 'text/html');
            title = (_doc$querySelector$te2 = (_doc$querySelector2 = doc.querySelector('h1')) === null || _doc$querySelector2 === void 0 ? void 0 : _doc$querySelector2.textContent.trim()) !== null && _doc$querySelector$te2 !== void 0 ? _doc$querySelector$te2 : eventName;
            eventNumbers = [];
            dates = [];
            rawDates = [];
            finishers = [];
            volunteers = [];
            rows = doc.querySelectorAll('tr.Results-table-row');
            Array.from(rows).reverse().forEach(function (row) {
              var eventNumber = row.getAttribute('data-parkrun');
              if (eventNumber) {
                eventNumbers.push(eventNumber);
              }
              var date = row.getAttribute('data-date');
              if (date) {
                rawDates.push(date);
                var dateObj = new Date(date);
                var formattedDate = dateObj.toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                });
                dates.push(formattedDate);
              }
              var finishersCount = row.getAttribute('data-finishers');
              if (finishersCount) {
                finishers.push(parseInt(finishersCount, 10));
              }
              var volunteersCount = row.getAttribute('data-volunteers');
              if (volunteersCount) {
                volunteers.push(parseInt(volunteersCount, 10));
              }
            });
            historyData = {
              eventName: eventName,
              title: title,
              eventNumbers: eventNumbers,
              dates: dates,
              rawDates: rawDates,
              finishers: finishers,
              volunteers: volunteers
            };
            if (!isInvalidHistoryData(historyData)) {
              _context4.n = 10;
              break;
            }
            console.warn("Event history for ".concat(eventName, " looks invalid (e.g. WAF block), not caching. Retry later."));
            return _context4.a(2, null);
          case 10:
            try {
              localStorage.setItem(CACHE_KEY, JSON.stringify({
                data: historyData,
                timestamp: Date.now()
              }));
            } catch (cacheError) {
              console.warn("Failed to cache history for ".concat(eventName, ":"), cacheError);
            }
            return _context4.a(2, historyData);
          case 11:
            _context4.p = 11;
            _t6 = _context4.v;
            console.error("Failed to fetch event history for ".concat(eventName, ":"), _t6);
            return _context4.a(2, null);
        }
      }, _callee4, null, [[2, 5], [1, 11]]);
    }));
    return _fetchEventHistory.apply(this, arguments);
  }
  function createProgressUI() {
    var progressSection = document.createElement('div');
    progressSection.className = 'parkrun-cancellation-progress';
    progressSection.style.padding = '15px';
    progressSection.style.backgroundColor = STYLES.backgroundColor;
    progressSection.style.borderRadius = '6px';
    progressSection.style.marginBottom = '15px';
    progressSection.style.border = "1px solid ".concat(STYLES.gridColor);
    var heading = document.createElement('h4');
    heading.textContent = 'Analyzing Nearby parkrun Impact';
    heading.style.margin = '0 0 12px 0';
    heading.style.color = STYLES.barColor;
    progressSection.appendChild(heading);
    var progressBar = document.createElement('div');
    progressBar.style.width = '100%';
    progressBar.style.height = '20px';
    progressBar.style.backgroundColor = '#3a3250';
    progressBar.style.borderRadius = '4px';
    progressBar.style.marginBottom = '10px';
    progressBar.style.overflow = 'hidden';
    var progressFill = document.createElement('div');
    progressFill.style.width = '0%';
    progressFill.style.height = '100%';
    progressFill.style.backgroundColor = STYLES.lineColor;
    progressFill.style.transition = 'width 0.3s ease';
    progressBar.appendChild(progressFill);
    progressSection.appendChild(progressBar);
    var progressText = document.createElement('div');
    progressText.style.fontSize = '13px';
    progressText.style.color = STYLES.subtleTextColor;
    progressText.style.marginBottom = '12px';
    progressSection.appendChild(progressText);
    var statusText = document.createElement('div');
    statusText.style.fontSize = '12px';
    statusText.style.color = STYLES.lineColor;
    statusText.style.fontWeight = 'bold';
    statusText.style.marginBottom = '10px';
    progressSection.appendChild(statusText);
    var stopButton = document.createElement('button');
    stopButton.textContent = 'Stop Analysis';
    stopButton.style.padding = '6px 12px';
    stopButton.style.backgroundColor = STYLES.alertColor;
    stopButton.style.color = STYLES.textColor;
    stopButton.style.border = 'none';
    stopButton.style.borderRadius = '4px';
    stopButton.style.cursor = 'pointer';
    stopButton.style.fontWeight = 'bold';
    stopButton.style.fontSize = '12px';
    progressSection.appendChild(stopButton);
    return {
      progressSection: progressSection,
      updateProgress: function updateProgress(current, total) {
        var percent = Math.round(current / total * 100);
        progressFill.style.width = percent + '%';
        progressText.textContent = "".concat(current, "/").concat(total, " parkruns analyzed");
      },
      updateStatus: function updateStatus(message) {
        statusText.textContent = message;
      },
      stop: stopButton,
      hide: function hide() {
        progressSection.style.display = 'none';
      }
    };
  }
  function renderCancellationSummary(eventShortName) {
    var section = document.createElement('div');
    section.style.padding = '20px';
    section.style.backgroundColor = '#2b223d';
    section.style.borderRadius = '8px';
    section.style.marginBottom = '20px';
    section.style.border = "1px solid ".concat(STYLES.gridColor);
    var heading = document.createElement('h3');
    heading.textContent = 'Cancellation Impact Analysis';
    heading.style.color = STYLES.barColor;
    heading.style.margin = '0 0 15px 0';
    heading.style.fontSize = '20px';
    section.appendChild(heading);
    var eventNameDiv = document.createElement('div');
    eventNameDiv.style.fontSize = '16px';
    eventNameDiv.style.color = STYLES.textColor;
    eventNameDiv.style.marginBottom = '4px';
    eventNameDiv.innerHTML = "<strong style=\"color: ".concat(STYLES.lineColor, ";\">").concat(eventShortName, "</strong>");
    section.appendChild(eventNameDiv);
    if (state.gapInfo) {
      var mostRecent = getMostRecentCancellationDate(state.gapInfo, new Date());
      if (mostRecent) {
        var cancellationDateLine = document.createElement('div');
        cancellationDateLine.style.fontSize = '14px';
        cancellationDateLine.style.color = STYLES.subtleTextColor;
        cancellationDateLine.style.marginBottom = '15px';
        cancellationDateLine.textContent = "Most recent cancellation date: ".concat(mostRecent.toLocaleDateString('en-AU', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }));
        section.appendChild(cancellationDateLine);
      }
    }
    var details = document.createElement('div');
    details.style.fontSize = '14px';
    details.style.lineHeight = '1.8';
    details.style.color = STYLES.subtleTextColor;
    details.style.marginBottom = '18px';
    details.innerHTML = "\uD83D\uDCCD Analyzing impact on nearby parkruns within 50km";
    section.appendChild(details);
    var startButton = document.createElement('button');
    startButton.textContent = '▶ Start Analysis';
    startButton.className = 'start-analysis-btn';
    startButton.style.padding = '12px 24px';
    startButton.style.backgroundColor = STYLES.lineColor;
    startButton.style.color = '#1c1b2a';
    startButton.style.border = 'none';
    startButton.style.borderRadius = '6px';
    startButton.style.cursor = 'pointer';
    startButton.style.fontWeight = 'bold';
    startButton.style.fontSize = '14px';
    startButton.style.transition = 'all 0.2s';
    startButton.addEventListener('mouseenter', function () {
      startButton.style.backgroundColor = '#0ea5e9'; // brighter cyan
      startButton.style.transform = 'translateY(-1px)';
    });
    startButton.addEventListener('mouseleave', function () {
      startButton.style.backgroundColor = STYLES.lineColor;
      startButton.style.transform = 'translateY(0)';
    });
    section.appendChild(startButton);
    return {
      section: section,
      startButton: startButton
    };
  }
  function renderCancellationAnalysis() {
    return _renderCancellationAnalysis.apply(this, arguments);
  }
  function _renderCancellationAnalysis() {
    _renderCancellationAnalysis = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee5() {
      var _currentParkrun$prope2;
      var existing, historyData, gapInfo, eventInfo, container, msg, _msg, currentParkrun, eventShortName, _renderCancellationSu, summarySection, startButton;
      return _regenerator().w(function (_context5) {
        while (1) switch (_context5.n) {
          case 0:
            existing = document.querySelector('.parkrun-cancellation-impact');
            if (existing) {
              existing.remove();
            }
            historyData = extractEventHistoryData();
            if (!(historyData.eventNumbers.length === 0)) {
              _context5.n = 1;
              break;
            }
            console.log('No event history data found');
            return _context5.a(2);
          case 1:
            gapInfo = detectEventGap(historyData, new Date());
            if (gapInfo) {
              _context5.n = 2;
              break;
            }
            console.log('No cancellation gap detected');
            return _context5.a(2);
          case 2:
            state.currentEvent = _objectSpread(_objectSpread({}, historyData), {}, {
              eventName: getCurrentEventInfo().eventName
            });
            state.gapInfo = gapInfo;
            eventInfo = getCurrentEventInfo();
            container = document.createElement('div');
            container.className = 'parkrun-cancellation-impact';
            container.style.width = '100%';
            container.style.maxWidth = '1200px';
            container.style.margin = '20px auto';
            container.style.padding = '15px';
            container.style.backgroundColor = STYLES.backgroundColor;
            container.style.borderRadius = '8px';
            container.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';

            // Check for nearby parkruns
            if (!(!state.allParkruns || state.allParkruns.length === 0)) {
              _context5.n = 3;
              break;
            }
            msg = document.createElement('div');
            msg.style.padding = '10px';
            msg.style.color = STYLES.subtleTextColor;
            msg.style.textAlign = 'center';
            msg.textContent = 'Loading nearby parkruns...';
            container.appendChild(msg);
            insertAfterFirst('h1', container);
            return _context5.a(2);
          case 3:
            state.nearbyParkruns = findNearbyParkruns(eventInfo, state.allParkruns);
            if (!(state.nearbyParkruns.length === 0)) {
              _context5.n = 4;
              break;
            }
            _msg = document.createElement('div');
            _msg.style.padding = '10px';
            _msg.style.color = STYLES.subtleTextColor;
            _msg.style.textAlign = 'center';
            _msg.textContent = 'No nearby parkruns found within 50km.';
            container.appendChild(_msg);
            insertAfterFirst('h1', container);
            return _context5.a(2);
          case 4:
            // Get EventShortName for the current event
            currentParkrun = state.allParkruns.find(function (p) {
              return p.properties.eventname === eventInfo.eventName;
            });
            eventShortName = (currentParkrun === null || currentParkrun === void 0 || (_currentParkrun$prope2 = currentParkrun.properties) === null || _currentParkrun$prope2 === void 0 ? void 0 : _currentParkrun$prope2.EventShortName) || null; // Cancellation summary with start button
            _renderCancellationSu = renderCancellationSummary(eventShortName), summarySection = _renderCancellationSu.section, startButton = _renderCancellationSu.startButton;
            container.appendChild(summarySection);
            insertAfterFirst('h1', container);

            // Setup analysis trigger
            startButton.addEventListener('click', function () {
              startButton.disabled = true;
              startButton.textContent = 'Starting...';
              startButton.style.opacity = '0.6';
              startButton.style.cursor = 'not-allowed';

              // Create and show progress UI
              var progressUI = createProgressUI();
              summarySection.insertAdjacentElement('afterend', progressUI.progressSection);

              // Background fetch
              state.fetchController = new AbortController();
              startBackgroundAnalysis(progressUI, container, summarySection);
            });
          case 5:
            return _context5.a(2);
        }
      }, _callee5);
    }));
    return _renderCancellationAnalysis.apply(this, arguments);
  }
  function startBackgroundAnalysis(_x0, _x1, _x10) {
    return _startBackgroundAnalysis.apply(this, arguments);
  }
  function _startBackgroundAnalysis() {
    _startBackgroundAnalysis = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee6(progressUI, container, summarySection) {
      var eventInfo, nearbyParkruns, allGaps, cancellationSaturdays, nearbyHistories, fetchFailures, i, parkrun, eventName, shortName, distance, historyData, histByEvent, failByEvent, resultsByDate, validCancellationDates, finalCancellationDates, noDataMsg, startBtn, navSection, _t7;
      return _regenerator().w(function (_context6) {
        while (1) switch (_context6.p = _context6.n) {
          case 0:
            eventInfo = getCurrentEventInfo();
            nearbyParkruns = state.nearbyParkruns; // Find all cancellation Saturdays from all gaps
            allGaps = detectAllEventGaps(state.currentEvent, new Date());
            cancellationSaturdays = [];
            allGaps.forEach(function (gap) {
              var saturdays = getCancellationSaturdays(gap.gapStartDate, gap.gapEndDate);
              cancellationSaturdays.push.apply(cancellationSaturdays, _toConsumableArray(saturdays));
              if (gap.gapEndDateStr && dayOfWeekForDateString(gap.gapEndDateStr) === 6) {
                cancellationSaturdays.push(parseDateString(gap.gapEndDateStr));
              }
            });

            // Sort by date descending (newest first)
            cancellationSaturdays.sort(function (a, b) {
              return b - a;
            });
            state.cancellationDates = cancellationSaturdays;
            console.log('All Cancellation Saturdays:', cancellationSaturdays);

            // Fetch all nearby parkrun histories once
            nearbyHistories = [];
            fetchFailures = [];
            i = 0;
          case 1:
            if (!(i < nearbyParkruns.length)) {
              _context6.n = 8;
              break;
            }
            if (!state.fetchController.signal.aborted) {
              _context6.n = 2;
              break;
            }
            console.log('Analysis stopped by user');
            return _context6.a(3, 8);
          case 2:
            parkrun = nearbyParkruns[i];
            eventName = parkrun.properties.eventname;
            shortName = parkrun.properties.EventShortName || eventName;
            distance = parkrun.distance.toFixed(1);
            progressUI.updateStatus("Fetching: ".concat(shortName, " (").concat(distance, "km)"));
            progressUI.updateProgress(i, nearbyParkruns.length);
            _context6.p = 3;
            _context6.n = 4;
            return fetchEventHistory(eventName, eventInfo.url);
          case 4:
            historyData = _context6.v;
            if (historyData) {
              nearbyHistories.push({
                parkrun: parkrun,
                historyData: historyData,
                shortName: shortName,
                distance: distance
              });
            } else {
              fetchFailures.push({
                parkrun: parkrun,
                shortName: shortName,
                distance: distance
              });
            }
            _context6.n = 6;
            break;
          case 5:
            _context6.p = 5;
            _t7 = _context6.v;
            console.error("Failed to fetch ".concat(eventName, ":"), _t7);
            fetchFailures.push({
              parkrun: parkrun,
              shortName: shortName,
              distance: distance
            });
          case 6:
            _context6.n = 7;
            return new Promise(function (resolve) {
              return setTimeout(resolve, 100);
            });
          case 7:
            i++;
            _context6.n = 1;
            break;
          case 8:
            histByEvent = new Map();
            nearbyHistories.forEach(function (h) {
              return histByEvent.set(h.parkrun.properties.eventname, h);
            });
            failByEvent = new Map();
            fetchFailures.forEach(function (f) {
              return failByEvent.set(f.parkrun.properties.eventname, f);
            });

            // Compute results for all cancellation dates (one result per nearby parkrun, order preserved)
            resultsByDate = {};
            validCancellationDates = [];
            cancellationSaturdays.forEach(function (targetDate) {
              var dateKey = targetDate.toISOString().split('T')[0];
              var results = [];
              nearbyParkruns.forEach(function (parkrun) {
                var eventName = parkrun.properties.eventname;
                var hist = histByEvent.get(eventName);
                var fail = failByEvent.get(eventName);
                if (hist) {
                  var _historyData = hist.historyData,
                    _shortName = hist.shortName,
                    _distance = hist.distance;
                  var base = getBaselineEventsBefore(_historyData, targetDate);
                  var eventOnDate = findEventOnDate(_historyData, targetDate);
                  results.push({
                    eventName: parkrun.properties.eventname,
                    title: _historyData.title,
                    displayName: _shortName,
                    distance: _distance,
                    baseline: base.baseline,
                    eventOnDate: eventOnDate,
                    historyData: _historyData,
                    seasonalTrend: base,
                    change: eventOnDate ? {
                      finishersChange: eventOnDate.finishers - base.baseline.avgFinishers,
                      volunteersChange: eventOnDate.volunteers - base.baseline.avgVolunteers,
                      finishersPct: base.baseline.avgFinishers > 0 ? (eventOnDate.finishers - base.baseline.avgFinishers) / base.baseline.avgFinishers * 100 : 0,
                      volunteersPct: base.baseline.avgVolunteers > 0 ? (eventOnDate.volunteers - base.baseline.avgVolunteers) / base.baseline.avgVolunteers * 100 : 0
                    } : null
                  });
                } else if (fail) {
                  results.push({
                    eventName: eventName,
                    title: eventName,
                    displayName: fail.shortName,
                    distance: fail.distance,
                    baseline: {
                      avgFinishers: 0,
                      avgVolunteers: 0
                    },
                    eventOnDate: null,
                    historyData: null,
                    seasonalTrend: null,
                    change: null,
                    fetchFailed: true
                  });
                }
              });

              // Check whether any nearby parkrun ran on this date
              var eventsHeld = results.filter(function (r) {
                return r.eventOnDate;
              }).length;
              if (eventsHeld >= 1) {
                resultsByDate[dateKey] = results;
                validCancellationDates.push(targetDate);
              } else {
                console.log("Skipping ".concat(dateKey, ": 0/").concat(results.length, " parkruns ran (regional or global closure)"));
              }
            });

            // Use filtered valid dates
            finalCancellationDates = validCancellationDates.length > 0 ? validCancellationDates : cancellationSaturdays;
            progressUI.updateProgress(nearbyParkruns.length, nearbyParkruns.length);
            if (!(validCancellationDates.length === 0)) {
              _context6.n = 9;
              break;
            }
            progressUI.updateStatus('No valid cancellation dates found - no nearby parkruns held events on any detected date');
            progressUI.stop.textContent = 'Close';
            progressUI.stop.style.backgroundColor = STYLES.alertColor;
            noDataMsg = document.createElement('div');
            noDataMsg.style.padding = '15px';
            noDataMsg.style.backgroundColor = '#3a3250';
            noDataMsg.style.borderRadius = '6px';
            noDataMsg.style.marginTop = '15px';
            noDataMsg.style.color = STYLES.textColor;
            noDataMsg.style.textAlign = 'center';
            noDataMsg.innerHTML = "\n        <h3 style=\"color: ".concat(STYLES.alertColor, "; margin: 0 0 10px 0;\">\u26A0 No Valid Analysis Dates</h3>\n        <p style=\"margin: 0 0 8px 0;\">No nearby parkruns held events on any detected cancellation date, so there is nothing to compare.</p>\n        <p style=\"margin: 0; color: ").concat(STYLES.subtleTextColor, "; font-size: 13px;\">\n          This suggests a regional or global closure (e.g. floods or COVID-19) rather than a single-event cancellation.\n        </p>\n      ");
            container.appendChild(noDataMsg);
            progressUI.stop.addEventListener('click', function () {
              progressUI.hide();
            });
            return _context6.a(2);
          case 9:
            progressUI.updateStatus("Analysis complete! Found ".concat(validCancellationDates.length, " valid cancellation date(s)"));
            startBtn = document.querySelector('.start-analysis-btn');
            if (startBtn) {
              startBtn.style.display = 'none';
            }
            progressUI.stop.textContent = 'Close';
            progressUI.stop.style.backgroundColor = STYLES.successColor;
            state.resultsByDate = resultsByDate;
            state.cancellationDates = finalCancellationDates;
            state.analysisComplete = true;

            // Set initial index and render
            if (state.currentCancellationIndex === -1 && finalCancellationDates.length > 0) {
              state.currentCancellationIndex = 0; // Start with first (newest) date
            }

            // Create navigation controls at the top
            navSection = createNavigationControls(container, resultsByDate, finalCancellationDates, state.currentCancellationIndex);
            summarySection.insertAdjacentElement('afterend', navSection);
            renderImpactResults(container, resultsByDate, finalCancellationDates, state.currentCancellationIndex);

            // Auto-hide progress UI after results are shown
            setTimeout(function () {
              progressUI.hide();
            }, 500);

            // Close progress UI on click (if user wants to close it manually before auto-hide)
            progressUI.stop.addEventListener('click', function () {
              progressUI.hide();
            });
          case 10:
            return _context6.a(2);
        }
      }, _callee6, null, [[3, 5]]);
    }));
    return _startBackgroundAnalysis.apply(this, arguments);
  }
  function createNavigationControls(container, resultsByDate, cancellationDates, currentDateIndex) {
    var navSection = document.createElement('div');
    navSection.className = 'parkrun-cancellation-nav';
    navSection.style.padding = '15px';
    navSection.style.backgroundColor = '#2b223d';
    navSection.style.borderRadius = '8px';
    navSection.style.marginBottom = '20px';
    navSection.style.border = "1px solid ".concat(STYLES.gridColor);
    var navInfo = document.createElement('div');
    navInfo.style.color = STYLES.textColor;
    navInfo.style.fontSize = '14px';
    navInfo.style.marginBottom = '12px';
    navInfo.innerHTML = "\n      <strong>".concat(cancellationDates.length, " Cancellation Date").concat(cancellationDates.length !== 1 ? 's' : '', " Available</strong>\n      <div style=\"color: ").concat(STYLES.subtleTextColor, "; font-size: 12px; margin-top: 4px;\">\n        Use dropdown or buttons to navigate \u2022 Keyboard: <kbd style=\"background: #3a3250; padding: 2px 6px; border-radius: 3px; font-family: monospace; border: 1px solid ").concat(STYLES.gridColor, ";\">\u2190</kbd> <kbd style=\"background: #3a3250; padding: 2px 6px; border-radius: 3px; font-family: monospace; border: 1px solid ").concat(STYLES.gridColor, ";\">\u2192</kbd>\n      </div>\n    ");
    navSection.appendChild(navInfo);
    var navControlsWrapper = document.createElement('div');
    navControlsWrapper.style.display = 'flex';
    navControlsWrapper.style.alignItems = 'center';
    navControlsWrapper.style.gap = '8px';
    navControlsWrapper.style.flexWrap = 'wrap';
    var prevBtn = document.createElement('button');
    prevBtn.textContent = '←';
    prevBtn.style.padding = '6px 10px';
    var prevEnabled = currentDateIndex < cancellationDates.length - 1;
    prevBtn.style.backgroundColor = prevEnabled ? STYLES.lineColor : '#3a3250';
    prevBtn.style.color = prevEnabled ? '#2b223d' : STYLES.subtleTextColor;
    prevBtn.style.border = "1px solid ".concat(STYLES.gridColor);
    prevBtn.style.borderRadius = '4px';
    prevBtn.style.cursor = prevEnabled ? 'pointer' : 'not-allowed';
    prevBtn.style.fontWeight = 'bold';
    prevBtn.style.fontSize = '14px';
    prevBtn.style.transition = 'all 0.2s ease';
    prevBtn.disabled = !prevEnabled;
    if (prevEnabled) {
      prevBtn.addEventListener('mouseenter', function () {
        prevBtn.style.transform = 'translateY(-1px)';
        prevBtn.style.boxShadow = '0 2px 4px rgba(34, 211, 238, 0.3)';
      });
      prevBtn.addEventListener('mouseleave', function () {
        prevBtn.style.transform = 'translateY(0)';
        prevBtn.style.boxShadow = 'none';
      });
    }
    var dateDropdown = document.createElement('select');
    dateDropdown.style.padding = '6px 8px';
    dateDropdown.style.backgroundColor = '#3a3250';
    dateDropdown.style.color = STYLES.textColor;
    dateDropdown.style.border = "1px solid ".concat(STYLES.gridColor);
    dateDropdown.style.borderRadius = '4px';
    dateDropdown.style.cursor = 'pointer';
    dateDropdown.style.fontWeight = 'bold';
    dateDropdown.style.fontSize = '12px';
    dateDropdown.style.minWidth = '220px';
    dateDropdown.style.flex = '1';
    cancellationDates.forEach(function (date, index) {
      var option = document.createElement('option');
      var optionDateStr = date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        weekday: 'short'
      });
      option.value = index;
      option.textContent = optionDateStr;
      option.selected = index === currentDateIndex;
      dateDropdown.appendChild(option);
    });
    var nextBtn = document.createElement('button');
    nextBtn.textContent = '→';
    nextBtn.style.padding = '6px 10px';
    var nextEnabled = currentDateIndex > 0;
    nextBtn.style.backgroundColor = nextEnabled ? STYLES.lineColor : '#3a3250';
    nextBtn.style.color = nextEnabled ? '#2b223d' : STYLES.subtleTextColor;
    nextBtn.style.border = "1px solid ".concat(STYLES.gridColor);
    nextBtn.style.borderRadius = '4px';
    nextBtn.style.cursor = nextEnabled ? 'pointer' : 'not-allowed';
    nextBtn.style.fontWeight = 'bold';
    nextBtn.style.fontSize = '14px';
    nextBtn.style.transition = 'all 0.2s ease';
    nextBtn.disabled = !nextEnabled;
    if (nextEnabled) {
      nextBtn.addEventListener('mouseenter', function () {
        nextBtn.style.transform = 'translateY(-1px)';
        nextBtn.style.boxShadow = '0 2px 4px rgba(34, 211, 238, 0.3)';
      });
      nextBtn.addEventListener('mouseleave', function () {
        nextBtn.style.transform = 'translateY(0)';
        nextBtn.style.boxShadow = 'none';
      });
    }
    navControlsWrapper.appendChild(prevBtn);
    navControlsWrapper.appendChild(dateDropdown);
    navControlsWrapper.appendChild(nextBtn);
    navSection.appendChild(navControlsWrapper);
    var updateResults = function updateResults() {
      var resultsDiv = container.querySelector('.parkrun-cancellation-results');
      if (resultsDiv) {
        resultsDiv.remove();
      }
      renderImpactResults(container, resultsByDate, cancellationDates, state.currentCancellationIndex);

      // Refresh nav UI state (buttons/dropdown) to reflect new index
      var latestNav = container.querySelector('.parkrun-cancellation-nav');
      if (latestNav) {
        var selects = latestNav.querySelectorAll('select');
        if (selects[0]) selects[0].value = state.currentCancellationIndex;
        var buttons = latestNav.querySelectorAll('button');
        var prev = buttons[0];
        var next = buttons[1];
        if (prev) {
          var enabled = state.currentCancellationIndex < cancellationDates.length - 1;
          prev.disabled = !enabled;
          prev.style.backgroundColor = enabled ? STYLES.lineColor : '#3a3250';
          prev.style.color = enabled ? '#2b223d' : STYLES.subtleTextColor;
          prev.style.cursor = enabled ? 'pointer' : 'not-allowed';
        }
        if (next) {
          var _enabled = state.currentCancellationIndex > 0;
          next.disabled = !_enabled;
          next.style.backgroundColor = _enabled ? STYLES.lineColor : '#3a3250';
          next.style.color = _enabled ? '#2b223d' : STYLES.subtleTextColor;
          next.style.cursor = _enabled ? 'pointer' : 'not-allowed';
        }
      }
    };
    var handlePrev = function handlePrev() {
      if (state.currentCancellationIndex < cancellationDates.length - 1) {
        state.currentCancellationIndex += 1; // move to older date
        updateResults();
      }
    };
    var handleNext = function handleNext() {
      if (state.currentCancellationIndex > 0) {
        state.currentCancellationIndex -= 1; // move to newer date
        updateResults();
      }
    };
    var handleDropdownChange = function handleDropdownChange(e) {
      state.currentCancellationIndex = parseInt(e.target.value, 10);
      updateResults();
    };
    prevBtn.addEventListener('click', handlePrev);
    nextBtn.addEventListener('click', handleNext);
    dateDropdown.addEventListener('change', handleDropdownChange);

    // Keyboard navigation (one handler at a time)
    if (state.keyboardHandler) {
      document.removeEventListener('keydown', state.keyboardHandler);
    }
    state.keyboardHandler = function (e) {
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    document.addEventListener('keydown', state.keyboardHandler);
    return navSection;
  }
  function sortResults(results, column, direction) {
    var sorted = _toConsumableArray(results);
    var getValue = function getValue(result) {
      switch (column) {
        case 'name':
          return result.displayName || result.eventName;
        case 'distance':
          return parseFloat(result.distance);
        case 'eventNumber':
          return result.eventOnDate ? parseInt(result.eventOnDate.eventNumber, 10) : -1;
        case 'baselineFinishers':
          return result.baseline.avgFinishers;
        case 'baselineVolunteers':
          return result.baseline.avgVolunteers;
        case 'onDateFinishers':
          return result.eventOnDate ? result.eventOnDate.finishers : -1;
        case 'onDateVolunteers':
          return result.eventOnDate ? result.eventOnDate.volunteers : -1;
        case 'changeFinishers':
          return result.change ? result.change.finishersChange : -999999;
        case 'changeVolunteers':
          return result.change ? result.change.volunteersChange : -999999;
        case 'changePct':
          return result.change ? result.change.finishersPct : -999999;
        default:
          return 0;
      }
    };
    sorted.sort(function (a, b) {
      var aVal = getValue(a);
      var bVal = getValue(b);
      return direction === 'asc' ? aVal - bVal : bVal - aVal;
    });
    return sorted;
  }
  function buildHtmlReport(_x11, _x12) {
    return _buildHtmlReport.apply(this, arguments);
  }
  function _buildHtmlReport() {
    _buildHtmlReport = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee7(resultsSection, meta) {
      var clone, originalCanvases, clonedCanvases, mapSection, leafletHead, mapScript, mapDiv, newMapDiv, gridColor, stylesheet, header;
      return _regenerator().w(function (_context7) {
        while (1) switch (_context7.n) {
          case 0:
            clone = resultsSection.cloneNode(true);
            originalCanvases = resultsSection.querySelectorAll('canvas');
            clonedCanvases = clone.querySelectorAll('canvas');
            originalCanvases.forEach(function (canvas, idx) {
              try {
                var dataUrl = canvas.toDataURL('image/png');
                var img = document.createElement('img');
                img.src = dataUrl;
                img.alt = 'Chart snapshot';
                img.style.maxWidth = '100%';
                img.style.display = 'block';
                img.style.backgroundColor = '#2b223d';
                if (clonedCanvases[idx]) {
                  clonedCanvases[idx].replaceWith(img);
                }
              } catch (error) {
                console.error('Failed to serialize chart canvas:', error);
              }
            });
            mapSection = clone.querySelector('.parkrun-cancellation-impact-map');
            leafletHead = '';
            mapScript = '';
            if (mapSection && mapSection.getAttribute('data-map-state')) {
              mapDiv = mapSection.querySelector('[id^="parkrun-impact-map-"]');
              if (mapDiv) {
                newMapDiv = document.createElement('div');
                newMapDiv.id = 'parkrun-standalone-map';
                newMapDiv.style.height = '400px';
                newMapDiv.style.width = '100%';
                newMapDiv.style.borderRadius = '4px';
                newMapDiv.setAttribute('aria-label', 'Map of nearby parkruns: cancelled event at centre.');
                mapDiv.replaceWith(newMapDiv);
              }
              leafletHead = '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css" crossorigin="anonymous">';
              gridColor = STYLES.gridColor;
              mapScript = '<script src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js" crossorigin="anonymous"></' + 'script>' + '<script>(function(){' + 'var s=document.querySelector(".parkrun-cancellation-impact-map");' + 'if(!s)return;' + 'var j=s.getAttribute("data-map-state");' + 'if(!j)return;' + 'var d=JSON.parse(j);' + 'var m=L.map("parkrun-standalone-map",{preferCanvas:true}).setView([d.centreLat,d.centreLon],10);' + 'L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"&copy; <a href=\\"https://www.openstreetmap.org/copyright\\">OpenStreetMap</a>"}).addTo(m);' + 'L.marker([d.centreLat,d.centreLon],{icon:L.divIcon({className:"impact-map-centre-marker",html:"<span style=\\"background:' + STYLES.barColor + ';width:24px;height:24px;border-radius:50%;border:2px solid ' + gridColor + ';display:block;\\"></span>",iconSize:[24,24],iconAnchor:[12,12]})}).addTo(m).bindTooltip("Cancelled: "+d.centreTitle,{permanent:false,direction:"top",className:"impact-map-tooltip",opacity:1});' + 'd.points.forEach(function(p){' + 'L.circleMarker([p.lat,p.lon],{radius:p.radius,fillColor:p.fillColor,color:"' + gridColor + '",weight:1,fillOpacity:1}).addTo(m).bindTooltip(p.tooltipHtml,{permanent:false,direction:"top",className:"impact-map-tooltip",offset:[0,-p.radius],opacity:1});' + '});' + 'var b=L.latLngBounds([d.bounds[0][0],d.bounds[0][1]],[d.bounds[1][0],d.bounds[1][1]]);' + 'if(b.getNorthEast().equals(b.getSouthWest()))b=b.pad(0.02);' + 'm.fitBounds(b,{padding:[40,40],maxZoom:12});' + '})();</' + 'script>';
            }
            stylesheet = "\n      :root { color-scheme: dark; }\n      body { margin: 0; padding: 20px; background: ".concat(STYLES.backgroundColor, "; color: ").concat(STYLES.textColor, "; font-family: \"Segoe UI\", \"Helvetica Neue\", Arial, sans-serif; line-height: 1.5; }\n      a { color: ").concat(STYLES.lineColor, "; }\n      h1, h2, h3, h4 { color: ").concat(STYLES.barColor, "; margin: 0 0 10px 0; }\n      table { width: 100%; border-collapse: collapse; }\n      th, td { border: 1px solid ").concat(STYLES.gridColor, "; padding: 10px; text-align: left; }\n      th { background: #2b223d; color: ").concat(STYLES.barColor, "; }\n      tr:nth-child(even) td { background: #241c35; }\n      tr:nth-child(odd) td { background: #1f182e; }\n      .parkrun-cancellation-results { background: ").concat(STYLES.backgroundColor, "; padding: 16px; border-radius: 6px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25); }\n      .chart-img { max-width: 100%; display: block; }\n      .meta { margin-bottom: 16px; color: ").concat(STYLES.subtleTextColor, "; font-size: 13px; }\n      .meta strong { color: ").concat(STYLES.textColor, "; }\n      .impact-map-centre-marker{background:transparent!important;border:none!important}\n      .leaflet-tooltip.impact-map-tooltip{background:#2b223d;color:#f3f4f6;border:1px solid rgba(243,244,246,0.18);padding:8px 10px}\n      .leaflet-tooltip.impact-map-tooltip::before{border-top-color:#2b223d}\n    ");
            header = "\n      <header>\n        <h1>parkrun Cancellation Impact</h1>\n        <div class=\"meta\">\n          <div><strong>Event:</strong> ".concat(meta.eventShortName, "</div>\n          <div><strong>Cancelled date:</strong> ").concat(meta.cancellationDateStr, "</div>\n          <div><strong>Generated:</strong> ").concat(meta.generatedAt, "</div>\n        </div>\n      </header>\n    ");
            return _context7.a(2, "<!DOCTYPE html><html><head><meta charset=\"UTF-8\"><title>parkrun Cancellation Impact - ".concat(meta.eventShortName, " - ").concat(meta.cancellationDateStr, "</title><style>").concat(stylesheet, "</style>").concat(leafletHead, "</head><body>").concat(header).concat(clone.outerHTML).concat(mapScript, "</body></html>"));
        }
      }, _callee7);
    }));
    return _buildHtmlReport.apply(this, arguments);
  }
  function generateReportBlob(_x13, _x14) {
    return _generateReportBlob.apply(this, arguments);
  }
  function _generateReportBlob() {
    _generateReportBlob = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee8(resultsSection, meta) {
      var html, filename;
      return _regenerator().w(function (_context8) {
        while (1) switch (_context8.n) {
          case 0:
            _context8.n = 1;
            return buildHtmlReport(resultsSection, meta);
          case 1:
            html = _context8.v;
            filename = "parkrun-cancellation-impact-".concat(meta.eventShortName, "-").concat(meta.cancellationDateStr, ".html");
            return _context8.a(2, {
              blob: new Blob([html], {
                type: 'text/html'
              }),
              filename: filename
            });
        }
      }, _callee8);
    }));
    return _generateReportBlob.apply(this, arguments);
  }
  function buildSeasonalTrend(historyData, targetDate) {
    return getBaselineEventsBefore(historyData, targetDate);
  }
  function renderImpactResults(resultsContainer, resultsByDate, cancellationDates, currentDateIndex) {
    var _state$allParkruns;
    // Get results for current date
    var currentDate = cancellationDates[currentDateIndex];
    var dateKey = currentDate.toISOString().split('T')[0];
    var results = resultsByDate[dateKey] || [];
    var dateStr = currentDate.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });

    // Results section
    var resultsSection = document.createElement('div');
    resultsSection.className = 'parkrun-cancellation-results';
    resultsSection.style.marginTop = '20px';

    // Impact heading with date
    var tableHeading = document.createElement('h3');
    tableHeading.textContent = "Nearby parkrun Impact on ".concat(dateStr);
    tableHeading.style.color = STYLES.barColor;
    tableHeading.style.marginTop = '20px';
    tableHeading.style.marginBottom = '12px';
    resultsSection.appendChild(tableHeading);
    var tableWrap = document.createElement('div');
    tableWrap.style.overflowX = 'auto';
    var table = document.createElement('table');
    table.style.width = '100%';
    table.style.borderCollapse = 'collapse';
    table.style.fontSize = '13px';
    table.style.color = STYLES.textColor;
    var thead = document.createElement('thead');
    thead.style.position = 'sticky';
    thead.style.top = '0';
    thead.style.backgroundColor = '#2b223d';
    thead.style.zIndex = '10';
    var headerRow = document.createElement('tr');
    headerRow.style.borderBottom = "2px solid ".concat(STYLES.gridColor);
    var headers = [{
      label: 'parkrun',
      key: 'name',
      align: 'left',
      info: 'Click column headers to sort. Default ordering is by distance.'
    }, {
      label: 'Distance',
      key: 'distance',
      align: 'right',
      info: 'Distance from cancelled event in kilometers.'
    }, {
      label: 'Event #',
      key: 'eventNumber',
      align: 'right',
      info: "Event number on ".concat(dateStr, ". Lower numbers indicate newer parkruns.")
    }, {
      label: 'Baseline (Avg) Finishers',
      key: 'baselineFinishers',
      align: 'right',
      info: "12-event baseline average finishers for events before ".concat(dateStr, ".")
    }, {
      label: 'Baseline (Avg) Volunteers',
      key: 'baselineVolunteers',
      align: 'right',
      info: "12-event baseline average volunteers for events before ".concat(dateStr, ".")
    }, {
      label: 'On Date Finishers',
      key: 'onDateFinishers',
      align: 'right',
      info: "Actual finishers on ".concat(dateStr, ".")
    }, {
      label: 'On Date Volunteers',
      key: 'onDateVolunteers',
      align: 'right',
      info: "Actual volunteers on ".concat(dateStr, ".")
    }, {
      label: 'Change Finishers',
      key: 'changeFinishers',
      align: 'right',
      info: 'Difference between actual and baseline finishers.'
    }, {
      label: 'Change Volunteers',
      key: 'changeVolunteers',
      align: 'right',
      info: 'Difference between actual and baseline volunteers.'
    }, {
      label: 'Change % (Finishers)',
      key: 'changePct',
      align: 'right',
      info: 'Percentage change in finishers compared to baseline.'
    }, {
      label: 'Trend',
      key: 'trend',
      align: 'right',
      info: 'Gain (+5 or more finishers), Loss (-5 or fewer), Stable (within ±5), Launched (event had not started), No Event, or Fetch failed (refresh page to retry).'
    }];
    var renderTable = function renderTable(sortedResults) {
      // Clear existing tbody if present
      var existingTbody = table.querySelector('tbody');
      if (existingTbody) {
        existingTbody.remove();
      }
      var tbody = document.createElement('tbody');
      sortedResults.forEach(function (result) {
        var row = document.createElement('tr');
        row.style.borderBottom = "1px solid ".concat(STYLES.gridColor);
        row.style.transition = 'background-color 0.15s ease';
        var hasEvent = result.eventOnDate !== null;
        var fetchFailed = result.fetchFailed === true;
        if (!hasEvent && !fetchFailed) {
          row.style.opacity = '0.6';
        }
        row.addEventListener('mouseenter', function () {
          row.style.backgroundColor = hasEvent ? 'rgba(34, 211, 238, 0.08)' : 'rgba(243, 244, 246, 0.03)';
        });
        row.addEventListener('mouseleave', function () {
          row.style.backgroundColor = 'transparent';
        });
        var nameCell = document.createElement('td');
        nameCell.style.padding = '10px';
        nameCell.style.textAlign = 'left';
        nameCell.style.fontWeight = 'bold';
        var link = document.createElement('a');
        link.href = "".concat(getCurrentEventInfo().url, "/").concat(result.eventName, "/results/eventhistory/");
        link.textContent = result.displayName || result.eventName;
        link.style.color = STYLES.lineColor;
        link.style.textDecoration = 'none';
        link.target = '_blank';
        link.addEventListener('mouseenter', function () {
          link.style.textDecoration = 'underline';
        });
        link.addEventListener('mouseleave', function () {
          link.style.textDecoration = 'none';
        });
        nameCell.appendChild(link);
        row.appendChild(nameCell);
        var distanceCell = document.createElement('td');
        distanceCell.style.padding = '10px';
        distanceCell.style.textAlign = 'right';
        distanceCell.style.color = STYLES.subtleTextColor;
        distanceCell.textContent = "".concat(result.distance, "km");
        row.appendChild(distanceCell);
        var eventNumberCell = document.createElement('td');
        eventNumberCell.style.padding = '10px';
        eventNumberCell.style.textAlign = 'right';
        if (result.eventOnDate && result.eventOnDate.eventNumber) {
          eventNumberCell.textContent = result.eventOnDate.eventNumber;
          eventNumberCell.style.color = STYLES.textColor;
        } else {
          eventNumberCell.textContent = '—';
          eventNumberCell.style.color = STYLES.subtleTextColor;
        }
        row.appendChild(eventNumberCell);
        var baselineFinishersCell = document.createElement('td');
        baselineFinishersCell.style.padding = '10px';
        baselineFinishersCell.style.textAlign = 'right';
        if (fetchFailed) {
          baselineFinishersCell.textContent = '—';
          baselineFinishersCell.style.color = STYLES.subtleTextColor;
        } else {
          baselineFinishersCell.innerHTML = "<strong>".concat(result.baseline.avgFinishers, "</strong>");
        }
        row.appendChild(baselineFinishersCell);
        var baselineVolunteersCell = document.createElement('td');
        baselineVolunteersCell.style.padding = '10px';
        baselineVolunteersCell.style.textAlign = 'right';
        if (fetchFailed) {
          baselineVolunteersCell.textContent = '—';
          baselineVolunteersCell.style.color = STYLES.subtleTextColor;
        } else {
          baselineVolunteersCell.textContent = "".concat(result.baseline.avgVolunteers);
        }
        row.appendChild(baselineVolunteersCell);
        var onDateFinishersCell = document.createElement('td');
        onDateFinishersCell.style.padding = '10px';
        onDateFinishersCell.style.textAlign = 'right';
        if (result.eventOnDate) {
          var isMax = isFinishersMaxUpToEvent(result.historyData, result.eventOnDate.eventNumber, result.eventOnDate.finishers);
          var emoji = isMax ? ' 🏆' : '';
          onDateFinishersCell.innerHTML = "<strong>".concat(result.eventOnDate.finishers).concat(emoji, "</strong>");
        } else {
          onDateFinishersCell.textContent = '—';
          onDateFinishersCell.style.color = STYLES.subtleTextColor;
        }
        row.appendChild(onDateFinishersCell);
        var onDateVolunteersCell = document.createElement('td');
        onDateVolunteersCell.style.padding = '10px';
        onDateVolunteersCell.style.textAlign = 'right';
        if (result.eventOnDate) {
          onDateVolunteersCell.textContent = "".concat(result.eventOnDate.volunteers);
        } else {
          onDateVolunteersCell.textContent = '—';
          onDateVolunteersCell.style.color = STYLES.subtleTextColor;
        }
        row.appendChild(onDateVolunteersCell);
        var changeFinishersCell = document.createElement('td');
        changeFinishersCell.style.padding = '10px';
        changeFinishersCell.style.textAlign = 'right';
        if (result.change) {
          var finishersSign = result.change.finishersChange > 0 ? '+' : '';
          var finishersColor = result.change.finishersChange > 0 ? STYLES.successColor : STYLES.alertColor;
          changeFinishersCell.innerHTML = "<span style=\"color: ".concat(finishersColor, ";\">").concat(finishersSign).concat(result.change.finishersChange, "</span>");
        } else {
          changeFinishersCell.textContent = '—';
          changeFinishersCell.style.color = STYLES.subtleTextColor;
        }
        row.appendChild(changeFinishersCell);
        var changeVolunteersCell = document.createElement('td');
        changeVolunteersCell.style.padding = '10px';
        changeVolunteersCell.style.textAlign = 'right';
        if (result.change) {
          var volunteersSign = result.change.volunteersChange > 0 ? '+' : '';
          var volunteersColor = result.change.volunteersChange > 0 ? STYLES.successColor : STYLES.alertColor;
          changeVolunteersCell.innerHTML = "<span style=\"color: ".concat(volunteersColor, ";\">").concat(volunteersSign).concat(result.change.volunteersChange, "</span>");
        } else {
          changeVolunteersCell.textContent = '—';
          changeVolunteersCell.style.color = STYLES.subtleTextColor;
        }
        row.appendChild(changeVolunteersCell);
        var changePctCell = document.createElement('td');
        changePctCell.style.padding = '10px';
        changePctCell.style.textAlign = 'right';
        if (result.change) {
          var pctColor = result.change.finishersPct > 0 ? STYLES.successColor : STYLES.alertColor;
          var sign = result.change.finishersPct > 0 ? '+' : '';
          changePctCell.innerHTML = "<span style=\"color: ".concat(pctColor, ";\">").concat(sign).concat(result.change.finishersPct.toFixed(1), "%</span>");
        } else {
          changePctCell.textContent = '—';
          changePctCell.style.color = STYLES.subtleTextColor;
        }
        row.appendChild(changePctCell);
        var trendCell = document.createElement('td');
        trendCell.style.padding = '10px';
        trendCell.style.textAlign = 'right';
        if (fetchFailed) {
          trendCell.textContent = 'Fetch failed';
          trendCell.style.color = STYLES.alertColor;
          trendCell.title = 'Refresh page to retry';
        } else if (!result.eventOnDate) {
          var notHeldLabel = getNotHeldLabel(result.historyData, currentDate);
          trendCell.textContent = notHeldLabel !== null && notHeldLabel !== void 0 ? notHeldLabel : 'No Event';
          trendCell.style.color = STYLES.subtleTextColor;
        } else if (result.change.finishersChange < -5) {
          trendCell.textContent = '↓ Loss';
          trendCell.style.color = STYLES.alertColor;
        } else if (result.change.finishersChange > 5) {
          trendCell.textContent = '↑ Gain';
          trendCell.style.color = STYLES.successColor;
        } else {
          trendCell.textContent = '→ Stable';
          trendCell.style.color = STYLES.subtleTextColor;
        }
        row.appendChild(trendCell);
        tbody.appendChild(row);
      });
      table.appendChild(tbody);
    };
    headers.forEach(function (header) {
      var th = document.createElement('th');
      th.style.padding = '10px';
      th.style.textAlign = header.align;
      th.style.color = STYLES.barColor;
      th.style.fontWeight = 'bold';
      th.style.cursor = 'pointer';
      th.style.userSelect = 'none';
      th.style.position = 'relative';
      th.style.transition = 'background-color 0.15s ease';
      th.addEventListener('mouseenter', function () {
        th.style.backgroundColor = 'rgba(34, 211, 238, 0.1)';
      });
      th.addEventListener('mouseleave', function () {
        th.style.backgroundColor = 'transparent';
      });
      var headerText = document.createElement('span');
      headerText.textContent = header.label;
      headerText.style.marginRight = '4px';
      th.appendChild(headerText);

      // Sort indicator
      var sortIndicator = document.createElement('span');
      sortIndicator.style.fontSize = '10px';
      sortIndicator.style.opacity = state.sortColumn === header.key ? '1' : '0.3';
      sortIndicator.textContent = state.sortColumn === header.key ? state.sortDirection === 'asc' ? '▲' : '▼' : '▲';
      th.appendChild(sortIndicator);

      // Info icon with tooltip
      var infoIcon = document.createElement('span');
      infoIcon.textContent = ' ℹ';
      infoIcon.style.fontSize = '12px';
      infoIcon.style.opacity = '0.6';
      infoIcon.style.cursor = 'help';
      infoIcon.style.transition = 'opacity 0.2s ease';
      infoIcon.title = header.info;
      infoIcon.addEventListener('mouseenter', function () {
        infoIcon.style.opacity = '1';
      });
      infoIcon.addEventListener('mouseleave', function () {
        infoIcon.style.opacity = '0.6';
      });
      th.appendChild(infoIcon);
      th.addEventListener('click', function () {
        if (state.sortColumn === header.key) {
          state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
          state.sortColumn = header.key;
          state.sortDirection = 'asc';
        }
        var sortedResults = sortResults(results, state.sortColumn, state.sortDirection);
        renderTable(sortedResults);

        // Update all header indicators
        headers.forEach(function (h, idx) {
          var headerCell = headerRow.children[idx];
          var indicator = headerCell.children[1];
          if (h.key === state.sortColumn) {
            indicator.style.opacity = '1';
            indicator.textContent = state.sortDirection === 'asc' ? '▲' : '▼';
          } else {
            indicator.style.opacity = '0.3';
            indicator.textContent = '▲';
          }
        });
      });
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Initial render with default sorting (distance, asc)
    var sortedResults = sortResults(results, state.sortColumn, state.sortDirection);
    renderTable(sortedResults);
    tableWrap.appendChild(table);
    resultsSection.appendChild(tableWrap);

    // Impact map: Leaflet map with cancelled event at centre, nearby events as markers (data on mouseover)
    var resultsHeld = results.filter(function (r) {
      return r.eventOnDate != null;
    });
    var centreParkrun = (_state$allParkruns = state.allParkruns) === null || _state$allParkruns === void 0 ? void 0 : _state$allParkruns.find(function (p) {
      var _state$currentEvent;
      return p.properties.eventname === ((_state$currentEvent = state.currentEvent) === null || _state$currentEvent === void 0 ? void 0 : _state$currentEvent.eventName);
    });
    if (resultsHeld.length > 0 && centreParkrun && typeof L !== 'undefined') {
      var _ref9, _state$currentEvent$t, _state$currentEvent2, _state$currentEvent3;
      /* eslint-disable no-undef */
      var _centreParkrun$geomet = _slicedToArray(centreParkrun.geometry.coordinates, 2),
        centreLon = _centreParkrun$geomet[0],
        centreLat = _centreParkrun$geomet[1];
      var mapPoints = resultsHeld.map(function (r) {
        var parkrun = state.nearbyParkruns.find(function (p) {
          return p.properties.eventname === r.eventName;
        });
        if (!parkrun) return null;
        var _parkrun$geometry$coo3 = _slicedToArray(parkrun.geometry.coordinates, 2),
          lon = _parkrun$geometry$coo3[0],
          lat = _parkrun$geometry$coo3[1];
        var bearing = calculateBearing(centreLat, centreLon, lat, lon);
        var distanceKm = parseFloat(r.distance, 10);
        var pct = r.change ? r.change.finishersPct : 0;
        var absPct = Math.abs(pct);
        var isStable = absPct <= 5;
        return {
          result: r,
          lat: lat,
          lon: lon,
          bearing: bearing,
          distanceKm: distanceKm,
          pct: pct,
          isStable: isStable
        };
      }).filter(Boolean);
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        var leafletCss = document.createElement('link');
        leafletCss.rel = 'stylesheet';
        leafletCss.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css';
        leafletCss.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
        leafletCss.crossOrigin = 'anonymous';
        document.head.appendChild(leafletCss);
      }
      if (!document.getElementById('parkrun-impact-map-styles')) {
        var styleEl = document.createElement('style');
        styleEl.id = 'parkrun-impact-map-styles';
        styleEl.textContent = '.impact-map-centre-marker{background:transparent!important;border:none!important}' + '.leaflet-tooltip.impact-map-tooltip{background:#2b223d;color:#f3f4f6;border:1px solid rgba(243,244,246,0.18);padding:8px 10px}' + '.leaflet-tooltip.impact-map-tooltip::before{border-top-color:#2b223d}';
        document.head.appendChild(styleEl);
      }
      var mapSection = document.createElement('div');
      mapSection.className = 'parkrun-cancellation-impact-map';
      mapSection.style.marginTop = '16px';
      mapSection.style.padding = '12px';
      mapSection.style.backgroundColor = '#3a3250';
      mapSection.style.borderRadius = '4px';
      var mapHeading = document.createElement('h3');
      mapHeading.textContent = 'Impact map';
      mapHeading.style.color = STYLES.barColor;
      mapHeading.style.margin = '0 0 10px 0';
      mapSection.appendChild(mapHeading);
      var mapDiv = document.createElement('div');
      mapDiv.id = 'parkrun-impact-map-' + Date.now();
      mapDiv.style.height = '400px';
      mapDiv.style.width = '100%';
      mapDiv.style.borderRadius = '4px';
      mapDiv.setAttribute('aria-label', 'Map of nearby parkruns: cancelled event at centre.');
      mapSection.appendChild(mapDiv);
      resultsSection.appendChild(mapSection);
      var map = L.map(mapDiv, {
        preferCanvas: true
      }).setView([centreLat, centreLon], 10);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);
      var centreTitle = (_ref9 = (_state$currentEvent$t = (_state$currentEvent2 = state.currentEvent) === null || _state$currentEvent2 === void 0 ? void 0 : _state$currentEvent2.title) !== null && _state$currentEvent$t !== void 0 ? _state$currentEvent$t : (_state$currentEvent3 = state.currentEvent) === null || _state$currentEvent3 === void 0 ? void 0 : _state$currentEvent3.eventName) !== null && _ref9 !== void 0 ? _ref9 : 'Cancelled event';
      L.marker([centreLat, centreLon], {
        icon: L.divIcon({
          className: 'impact-map-centre-marker',
          html: '<span style="background:' + STYLES.barColor + ';width:24px;height:24px;border-radius:50%;border:2px solid ' + STYLES.gridColor + ';display:block;"></span>',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
      }).addTo(map).bindTooltip('Cancelled: ' + centreTitle, {
        permanent: false,
        direction: 'top',
        className: 'impact-map-tooltip',
        opacity: 1,
        openDelay: 0,
        closeDelay: 0
      });
      var STABLE_RADIUS = 8;
      var MIN_RADIUS = 10;
      var MAX_RADIUS = 28;
      var PCT_FOR_MAX = 50;
      function buildEventTooltip(result) {
        var _result$baseline$avgF, _result$baseline, _result$baseline$avgV, _result$baseline2;
        var name = escapeHtml(result.displayName || result.eventName);
        var rows = [];
        rows.push('Distance: ' + result.distance + 'km');
        if (result.eventOnDate && result.eventOnDate.eventNumber) {
          rows.push('Event #: ' + result.eventOnDate.eventNumber);
        }
        rows.push('Baseline (avg) finishers: ' + ((_result$baseline$avgF = (_result$baseline = result.baseline) === null || _result$baseline === void 0 ? void 0 : _result$baseline.avgFinishers) !== null && _result$baseline$avgF !== void 0 ? _result$baseline$avgF : '—'));
        rows.push('Baseline (avg) volunteers: ' + ((_result$baseline$avgV = (_result$baseline2 = result.baseline) === null || _result$baseline2 === void 0 ? void 0 : _result$baseline2.avgVolunteers) !== null && _result$baseline$avgV !== void 0 ? _result$baseline$avgV : '—'));
        if (result.eventOnDate) {
          rows.push('On date finishers: ' + result.eventOnDate.finishers);
          rows.push('On date volunteers: ' + result.eventOnDate.volunteers);
        }
        if (result.change) {
          var fSign = result.change.finishersChange > 0 ? '+' : '';
          var vSign = result.change.volunteersChange > 0 ? '+' : '';
          rows.push('Change finishers: ' + fSign + result.change.finishersChange);
          rows.push('Change volunteers: ' + vSign + result.change.volunteersChange);
          var pctSign = result.change.finishersPct > 0 ? '+' : '';
          rows.push('Change % (finishers): ' + pctSign + result.change.finishersPct.toFixed(1) + '%');
        }
        var trendText = result.change ? result.change.finishersChange > 5 ? '↑ Gain' : result.change.finishersChange < -5 ? '↓ Loss' : '→ Stable' : '—';
        rows.push('Trend: ' + trendText);
        return '<div class="impact-map-tooltip-content" style="min-width:200px;">' + '<div class="impact-map-tooltip-name" style="font-size:14px;font-weight:bold;margin-bottom:6px;padding-bottom:6px;border-bottom:1px solid rgba(243,244,246,0.2);color:#f3f4f6;">' + name + '</div>' + '<div style="font-size:12px;line-height:1.5;color:#d1d5db;">' + rows.join('<br>') + '</div></div>';
      }
      function escapeHtml(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
      }
      var bounds = [[centreLat, centreLon], [centreLat, centreLon]];
      var mapStatePoints = [];
      mapPoints.forEach(function (_ref0) {
        var result = _ref0.result,
          lat = _ref0.lat,
          lon = _ref0.lon,
          pct = _ref0.pct,
          isStable = _ref0.isStable;
        var radius = isStable ? STABLE_RADIUS : MIN_RADIUS + (MAX_RADIUS - MIN_RADIUS) * Math.min(1, Math.abs(pct) / PCT_FOR_MAX);
        var fill = isStable ? STYLES.subtleTextColor : pct > 0 ? STYLES.successColor : STYLES.alertColor;
        bounds[0][0] = Math.min(bounds[0][0], lat);
        bounds[0][1] = Math.min(bounds[0][1], lon);
        bounds[1][0] = Math.max(bounds[1][0], lat);
        bounds[1][1] = Math.max(bounds[1][1], lon);
        mapStatePoints.push({
          lat: lat,
          lon: lon,
          tooltipHtml: buildEventTooltip(result),
          radius: radius,
          fillColor: fill
        });
        L.circleMarker([lat, lon], {
          radius: radius,
          fillColor: fill,
          color: STYLES.gridColor,
          weight: 1,
          fillOpacity: 1
        }).addTo(map).bindTooltip(buildEventTooltip(result), {
          permanent: false,
          direction: 'top',
          className: 'impact-map-tooltip',
          offset: [0, -radius],
          opacity: 1,
          openDelay: 0,
          closeDelay: 0
        });
      });
      var southWest = [bounds[0][0], bounds[0][1]];
      var northEast = [bounds[1][0], bounds[1][1]];
      var latLngBounds = L.latLngBounds(southWest, northEast);
      if (latLngBounds.getNorthEast().equals(latLngBounds.getSouthWest())) {
        latLngBounds = latLngBounds.pad(0.02);
      }
      map.fitBounds(latLngBounds, {
        padding: [40, 40],
        maxZoom: 12
      });
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          map.invalidateSize();
          map.fitBounds(latLngBounds, {
            padding: [40, 40],
            maxZoom: 12
          });
        });
      });
      var mapState = {
        centreLat: centreLat,
        centreLon: centreLon,
        centreTitle: centreTitle,
        bounds: [[latLngBounds.getSouthWest().lat, latLngBounds.getSouthWest().lng], [latLngBounds.getNorthEast().lat, latLngBounds.getNorthEast().lng]],
        points: mapStatePoints
      };
      mapSection.setAttribute('data-map-state', JSON.stringify(mapState));

      /* eslint-enable no-undef */
    }

    // Seasonal trend for cancelled event
    var seasonalTrend = buildSeasonalTrend(state.currentEvent, currentDate);
    var trendSection = document.createElement('div');
    trendSection.style.marginTop = '16px';
    trendSection.style.padding = '12px';
    trendSection.style.backgroundColor = '#3a3250';
    trendSection.style.borderRadius = '4px';
    var trendHeading = document.createElement('h3');
    trendHeading.textContent = 'Cancelled Event Seasonal Trend';
    trendHeading.style.color = STYLES.barColor;
    trendHeading.style.margin = '0 0 8px 0';
    trendSection.appendChild(trendHeading);
    var windowText = document.createElement('div');
    var startStr = seasonalTrend.window.start.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    var endStr = seasonalTrend.window.end.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    windowText.style.color = STYLES.textColor;
    windowText.style.fontSize = '13px';
    windowText.style.marginBottom = '6px';
    windowText.innerHTML = "Window: ".concat(startStr, " \u2192 ").concat(endStr, " (12-event baseline)");
    trendSection.appendChild(windowText);
    var trendStats = document.createElement('div');
    trendStats.style.color = STYLES.textColor;
    trendStats.style.fontSize = '13px';
    trendStats.style.display = 'grid';
    trendStats.style.gridTemplateColumns = 'repeat(auto-fit, minmax(200px, 1fr))';
    trendStats.style.gap = '8px';
    trendStats.innerHTML = "\n      <div>Average finishers: <strong>".concat(seasonalTrend.baseline.avgFinishers, "</strong></div>\n      <div>Min finishers: <strong>").concat(seasonalTrend.baseline.minFinishers, "</strong></div>\n      <div>Max finishers: <strong>").concat(seasonalTrend.baseline.maxFinishers, "</strong></div>\n      <div>Average volunteers: <strong>").concat(seasonalTrend.baseline.avgVolunteers, "</strong></div>\n      <div>Min volunteers: <strong>").concat(seasonalTrend.baseline.minVolunteers, "</strong></div>\n      <div>Max volunteers: <strong>").concat(seasonalTrend.baseline.maxVolunteers, "</strong></div>\n      <div>Total events: <strong>").concat(seasonalTrend.baseline.totalEvents, "</strong></div>\n    ");
    trendSection.appendChild(trendStats);
    if (typeof Chart !== 'undefined' && seasonalTrend.filtered.finishers && seasonalTrend.filtered.finishers.length > 0) {
      var trendCanvas = document.createElement('canvas');
      trendCanvas.style.marginTop = '12px';
      trendSection.appendChild(trendCanvas);

      // eslint-disable-next-line no-undef
      new Chart(trendCanvas.getContext('2d'), {
        type: 'line',
        data: {
          labels: seasonalTrend.filtered.dates,
          datasets: [{
            label: 'Finishers',
            data: seasonalTrend.filtered.finishers,
            borderColor: STYLES.lineColor,
            backgroundColor: 'rgba(34, 211, 238, 0.25)',
            tension: 0.2,
            fill: true
          }, {
            label: 'Volunteers',
            data: seasonalTrend.filtered.volunteers,
            borderColor: STYLES.successColor,
            backgroundColor: 'rgba(16, 185, 129, 0.18)',
            tension: 0.2,
            fill: true
          }, {
            label: 'Finishers baseline avg',
            data: seasonalTrend.filtered.dates.map(function () {
              return seasonalTrend.baseline.avgFinishers;
            }),
            borderColor: STYLES.barColor,
            borderDash: [6, 4],
            pointRadius: 0
          }, {
            label: 'Volunteers baseline avg',
            data: seasonalTrend.filtered.dates.map(function () {
              return seasonalTrend.baseline.avgVolunteers;
            }),
            borderColor: STYLES.gridColor,
            borderDash: [6, 4],
            pointRadius: 0
          }]
        },
        options: {
          animation: false,
          responsive: true,
          maintainAspectRatio: true,
          aspectRatio: 1.6,
          plugins: {
            legend: {
              labels: {
                color: STYLES.textColor
              }
            },
            title: {
              display: true,
              text: 'Finishers & volunteers over baseline window',
              color: STYLES.textColor
            }
          },
          scales: {
            x: {
              ticks: {
                color: STYLES.subtleTextColor
              },
              grid: {
                color: STYLES.gridColor
              }
            },
            y: {
              beginAtZero: true,
              ticks: {
                precision: 0,
                color: STYLES.subtleTextColor
              },
              grid: {
                color: STYLES.gridColor
              },
              title: {
                display: true,
                text: 'Finishers',
                color: STYLES.textColor
              }
            }
          }
        }
      });
    } else {
      var emptyMsg = document.createElement('div');
      emptyMsg.style.color = STYLES.subtleTextColor;
      emptyMsg.style.fontSize = '12px';
      emptyMsg.style.marginTop = '8px';
      emptyMsg.textContent = 'No historical data available for the baseline window.';
      trendSection.appendChild(emptyMsg);
    }
    resultsSection.appendChild(trendSection);

    // Navigation handled by top-level controls injected after summary

    // Most impacted events seasonal trends
    var positiveChanges = results.filter(function (r) {
      return r.change && r.change.finishersChange > 0 && r.change.finishersPct !== undefined;
    });
    var topAbsolute = _toConsumableArray(positiveChanges).sort(function (a, b) {
      return b.change.finishersChange - a.change.finishersChange;
    }).slice(0, 1);
    var topRelative = _toConsumableArray(positiveChanges).filter(function (r) {
      return r.change.finishersPct > 0;
    }).sort(function (a, b) {
      return b.change.finishersPct - a.change.finishersPct;
    }).slice(0, 1);
    var impactedSection = document.createElement('div');
    impactedSection.style.marginTop = '18px';
    impactedSection.style.padding = '12px';
    impactedSection.style.backgroundColor = '#2b223d';
    impactedSection.style.borderRadius = '4px';
    var impactedHeading = document.createElement('h3');
    impactedHeading.textContent = 'Most Impacted parkruns';
    impactedHeading.style.color = STYLES.barColor;
    impactedHeading.style.margin = '0 0 10px 0';
    impactedSection.appendChild(impactedHeading);
    var impactedSummary = document.createElement('div');
    impactedSummary.style.color = STYLES.textColor;
    impactedSummary.style.fontSize = '13px';
    if (topAbsolute.length === 0) {
      impactedSummary.textContent = 'No nearby parkruns saw an attendance increase on this date.';
      impactedSection.appendChild(impactedSummary);
    } else {
      var summaries = [];
      if (topAbsolute[0]) {
        var r = topAbsolute[0];
        summaries.push("Largest absolute gain: <strong>".concat(r.displayName || r.eventName, "</strong> (+").concat(r.change.finishersChange, " finishers, ").concat(r.change.finishersPct.toFixed(1), "%)"));
      }
      if (topRelative[0]) {
        var _r = topRelative[0];
        summaries.push("Largest relative gain: <strong>".concat(_r.displayName || _r.eventName, "</strong> (+").concat(_r.change.finishersPct.toFixed(1), "%, +").concat(_r.change.finishersChange, " finishers)"));
      }
      impactedSummary.innerHTML = summaries.join('<br>');
      impactedSection.appendChild(impactedSummary);
      var impactedList = [topAbsolute[0], topRelative[0]].filter(Boolean);
      var seen = new Set();
      impactedList.forEach(function (r) {
        if (!r || !r.seasonalTrend || !r.seasonalTrend.filtered) return;
        if (seen.has(r.eventName)) return;
        seen.add(r.eventName);
        var card = document.createElement('div');
        card.style.marginTop = '12px';
        card.style.padding = '10px';
        card.style.backgroundColor = '#3a3250';
        card.style.borderRadius = '4px';
        var title = document.createElement('div');
        title.style.color = STYLES.textColor;
        title.style.fontWeight = 'bold';
        title.style.marginBottom = '6px';
        title.textContent = r.displayName || r.eventName;
        card.appendChild(title);
        var stats = document.createElement('div');
        stats.style.color = STYLES.textColor;
        stats.style.fontSize = '12px';
        stats.style.display = 'grid';
        stats.style.gridTemplateColumns = 'repeat(auto-fit, minmax(160px, 1fr))';
        stats.style.gap = '6px';
        stats.innerHTML = "\n          <div>Avg finishers: <strong>".concat(r.seasonalTrend.baseline.avgFinishers, "</strong></div>\n          <div>Min finishers: <strong>").concat(r.seasonalTrend.baseline.minFinishers, "</strong></div>\n          <div>Max finishers: <strong>").concat(r.seasonalTrend.baseline.maxFinishers, "</strong></div>\n          <div>Avg volunteers: <strong>").concat(r.seasonalTrend.baseline.avgVolunteers, "</strong></div>\n          <div>Min volunteers: <strong>").concat(r.seasonalTrend.baseline.minVolunteers, "</strong></div>\n          <div>Max volunteers: <strong>").concat(r.seasonalTrend.baseline.maxVolunteers, "</strong></div>\n        ");
        card.appendChild(stats);
        if (typeof Chart !== 'undefined' && r.seasonalTrend.filtered.finishers && r.seasonalTrend.filtered.finishers.length > 0) {
          var canvas = document.createElement('canvas');
          canvas.style.marginTop = '10px';
          card.appendChild(canvas);

          // Build chart data including cancellation date
          var chartLabels = _toConsumableArray(r.seasonalTrend.filtered.dates);
          var chartFinishers = _toConsumableArray(r.seasonalTrend.filtered.finishers);
          var chartVolunteers = _toConsumableArray(r.seasonalTrend.filtered.volunteers);
          var cancelDateStr = dateStr;

          // Add cancellation date point
          if (r.eventOnDate) {
            chartLabels.push(cancelDateStr);
            chartFinishers.push(r.eventOnDate.finishers);
            chartVolunteers.push(r.eventOnDate.volunteers);
          }

          // eslint-disable-next-line no-undef
          new Chart(canvas.getContext('2d'), {
            type: 'line',
            data: {
              labels: chartLabels,
              datasets: [{
                label: 'Finishers',
                data: chartFinishers,
                borderColor: STYLES.lineColor,
                backgroundColor: 'rgba(34, 211, 238, 0.25)',
                tension: 0.2,
                fill: true
              }, {
                label: 'Volunteers',
                data: chartVolunteers,
                borderColor: STYLES.successColor,
                backgroundColor: 'rgba(16, 185, 129, 0.18)',
                tension: 0.2,
                fill: true
              }, {
                label: 'Finishers baseline avg',
                data: chartLabels.map(function () {
                  return r.seasonalTrend.baseline.avgFinishers;
                }),
                borderColor: STYLES.barColor,
                borderDash: [6, 4],
                pointRadius: 0
              }, {
                label: 'Volunteers baseline avg',
                data: chartLabels.map(function () {
                  return r.seasonalTrend.baseline.avgVolunteers;
                }),
                borderColor: STYLES.gridColor,
                borderDash: [6, 4],
                pointRadius: 0
              }]
            },
            options: {
              animation: false,
              responsive: true,
              maintainAspectRatio: true,
              aspectRatio: 1.6,
              plugins: {
                legend: {
                  labels: {
                    color: STYLES.textColor
                  }
                },
                title: {
                  display: true,
                  text: 'Seasonal trend',
                  color: STYLES.textColor
                }
              },
              scales: {
                x: {
                  ticks: {
                    color: STYLES.subtleTextColor
                  },
                  grid: {
                    color: STYLES.gridColor
                  }
                },
                y: {
                  beginAtZero: true,
                  ticks: {
                    precision: 0,
                    color: STYLES.subtleTextColor
                  },
                  grid: {
                    color: STYLES.gridColor
                  },
                  title: {
                    display: true,
                    text: 'Count',
                    color: STYLES.textColor
                  }
                }
              }
            }
          });
        }
        impactedSection.appendChild(card);
      });
    }
    resultsSection.appendChild(impactedSection);

    // Charts section
    if (typeof Chart !== 'undefined') {
      var chartsContainer = document.createElement('div');
      chartsContainer.style.marginTop = '30px';
      var chartsHeading = document.createElement('h3');
      chartsHeading.textContent = 'Visual Impact Analysis';
      chartsHeading.style.color = STYLES.barColor;
      chartsHeading.style.marginBottom = '15px';
      chartsContainer.appendChild(chartsHeading);
      var chartsGrid = document.createElement('div');
      chartsGrid.style.display = 'grid';
      chartsGrid.style.gridTemplateColumns = '1fr 1fr';
      chartsGrid.style.gap = '20px';

      // Chart 1: Finishers - Baseline vs Actual
      var finishersCanvas = document.createElement('canvas');
      var finishersContainer = document.createElement('div');
      finishersContainer.style.minWidth = '0';
      finishersContainer.appendChild(finishersCanvas);
      chartsGrid.appendChild(finishersContainer);

      // Chart 2: Volunteers - Baseline vs Actual
      var volunteersCanvas = document.createElement('canvas');
      var volunteersContainer = document.createElement('div');
      volunteersContainer.style.minWidth = '0';
      volunteersContainer.appendChild(volunteersCanvas);
      chartsGrid.appendChild(volunteersContainer);
      chartsContainer.appendChild(chartsGrid);
      resultsSection.appendChild(chartsContainer);

      // Render finishers chart
      var finishersLabels = results.filter(function (r) {
        return r.eventOnDate;
      }).map(function (r) {
        return r.title || r.eventName;
      });
      var finishersBaseline = results.filter(function (r) {
        return r.eventOnDate;
      }).map(function (r) {
        return r.baseline.avgFinishers;
      });
      var finishersActual = results.filter(function (r) {
        return r.eventOnDate;
      }).map(function (r) {
        return r.eventOnDate.finishers;
      });

      // eslint-disable-next-line no-undef
      new Chart(finishersCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: finishersLabels,
          datasets: [{
            label: 'Baseline (12-event avg)',
            data: finishersBaseline,
            backgroundColor: STYLES.barColor,
            borderColor: STYLES.barColor,
            borderWidth: 1
          }, {
            label: "Actual on ".concat(dateStr),
            data: finishersActual,
            backgroundColor: STYLES.lineColor,
            borderColor: STYLES.lineColor,
            borderWidth: 1
          }]
        },
        options: {
          animation: false,
          responsive: true,
          maintainAspectRatio: true,
          aspectRatio: 1.5,
          plugins: {
            legend: {
              labels: {
                color: STYLES.textColor
              }
            },
            title: {
              display: true,
              text: 'Finishers: Baseline vs Actual',
              color: STYLES.textColor
            }
          },
          scales: {
            x: {
              ticks: {
                color: STYLES.subtleTextColor,
                display: false
              },
              grid: {
                color: STYLES.gridColor
              }
            },
            y: {
              beginAtZero: true,
              title: {
                display: true,
                text: 'Finishers',
                color: STYLES.textColor
              },
              ticks: {
                precision: 0,
                color: STYLES.subtleTextColor
              },
              grid: {
                color: STYLES.gridColor
              }
            }
          }
        }
      });

      // Render volunteers chart
      var volunteersBaseline = results.filter(function (r) {
        return r.eventOnDate;
      }).map(function (r) {
        return r.baseline.avgVolunteers;
      });
      var volunteersActual = results.filter(function (r) {
        return r.eventOnDate;
      }).map(function (r) {
        return r.eventOnDate.volunteers;
      });

      // eslint-disable-next-line no-undef
      new Chart(volunteersCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: finishersLabels,
          datasets: [{
            label: 'Baseline (12-event avg)',
            data: volunteersBaseline,
            backgroundColor: STYLES.barColor,
            borderColor: STYLES.barColor,
            borderWidth: 1
          }, {
            label: "Actual on ".concat(dateStr),
            data: volunteersActual,
            backgroundColor: STYLES.lineColor,
            borderColor: STYLES.lineColor,
            borderWidth: 1
          }]
        },
        options: {
          animation: false,
          responsive: true,
          maintainAspectRatio: true,
          aspectRatio: 1.5,
          plugins: {
            legend: {
              labels: {
                color: STYLES.textColor
              }
            },
            title: {
              display: true,
              text: 'Volunteers: Baseline vs Actual',
              color: STYLES.textColor
            }
          },
          scales: {
            x: {
              ticks: {
                color: STYLES.subtleTextColor,
                display: false
              },
              grid: {
                color: STYLES.gridColor
              }
            },
            y: {
              beginAtZero: true,
              title: {
                display: true,
                text: 'Volunteers',
                color: STYLES.textColor
              },
              ticks: {
                precision: 0,
                color: STYLES.subtleTextColor
              },
              grid: {
                color: STYLES.gridColor
              }
            }
          }
        }
      });
    }

    // Summary statistics
    var summary = document.createElement('div');
    summary.style.marginTop = '20px';
    summary.style.padding = '12px';
    summary.style.backgroundColor = '#3a3250';
    summary.style.borderRadius = '4px';
    var summaryHeading = document.createElement('h4');
    summaryHeading.textContent = 'Summary';
    summaryHeading.style.margin = '0 0 8px 0';
    summaryHeading.style.color = STYLES.lineColor;
    summary.appendChild(summaryHeading);
    var eventsWithData = results.filter(function (r) {
      return r.eventOnDate && r.change;
    });
    var totalGain = eventsWithData.reduce(function (sum, r) {
      return sum + r.change.finishersChange;
    }, 0);
    var totalVolunteerGain = eventsWithData.reduce(function (sum, r) {
      return sum + r.change.volunteersChange;
    }, 0);
    var avgChangeFinishers = eventsWithData.length > 0 ? Math.round(totalGain / eventsWithData.length) : 0;
    var avgChangeVolunteers = eventsWithData.length > 0 ? Math.round(eventsWithData.reduce(function (sum, r) {
      return sum + r.change.volunteersChange;
    }, 0) / eventsWithData.length) : 0;
    var summaryText = document.createElement('div');
    summaryText.style.fontSize = '13px';
    summaryText.style.color = STYLES.textColor;
    summaryText.innerHTML = "\n      <p style=\"margin: 4px 0;\">\n        <strong>".concat(results.length, "</strong> nearby parkruns analyzed\n        <span style=\"color: ").concat(STYLES.subtleTextColor, "; font-size: 11px; margin-left: 8px;\" title=\"parkruns within 50km of the cancelled event in the same country and series\">\u2139</span>\n      </p>\n      <p style=\"margin: 4px 0;\">\n        <strong>").concat(eventsWithData.length, "</strong> held events on ").concat(dateStr, "\n        <span style=\"color: ").concat(STYLES.subtleTextColor, "; font-size: 11px; margin-left: 8px;\" title=\"Number of nearby parkruns that ran on this date\">\u2139</span>\n      </p>\n      <p style=\"margin: 4px 0;\">\n        Average change in finishers: <span style=\"color: ").concat(avgChangeFinishers < 0 ? STYLES.alertColor : STYLES.successColor, "; font-weight: bold;\">").concat(avgChangeFinishers > 0 ? '+' : '').concat(avgChangeFinishers, "</span>\n        <span style=\"color: ").concat(STYLES.subtleTextColor, "; font-size: 11px; margin-left: 8px;\" title=\"Mean difference between actual finishers and 12-event baseline average across events that ran\">\u2139</span>\n      </p>\n      <p style=\"margin: 4px 0;\">\n        Average change in volunteers: <span style=\"color: ").concat(avgChangeVolunteers < 0 ? STYLES.alertColor : STYLES.successColor, "; font-weight: bold;\">").concat(avgChangeVolunteers > 0 ? '+' : '').concat(avgChangeVolunteers, "</span>\n        <span style=\"color: ").concat(STYLES.subtleTextColor, "; font-size: 11px; margin-left: 8px;\" title=\"Mean difference between actual volunteers and 12-event baseline average across events that ran\">\u2139</span>\n      </p>\n      <p style=\"margin: 4px 0;\">\n        Estimated total additional finishers: <span style=\"color: ").concat(totalGain < 0 ? STYLES.alertColor : STYLES.successColor, "; font-weight: bold;\">").concat(totalGain > 0 ? '+' : '').concat(totalGain, "</span>\n        <span style=\"color: ").concat(STYLES.subtleTextColor, "; font-size: 11px; margin-left: 8px;\" title=\"Sum of all finisher changes across nearby parkruns - positive indicates runners redistributed from the cancelled event\">\u2139</span>\n      </p>\n      <p style=\"margin: 4px 0;\">\n        Estimated total additional volunteers: <span style=\"color: ").concat(totalVolunteerGain < 0 ? STYLES.alertColor : STYLES.successColor, "; font-weight: bold;\">").concat(totalVolunteerGain > 0 ? '+' : '').concat(totalVolunteerGain, "</span>\n        <span style=\"color: ").concat(STYLES.subtleTextColor, "; font-size: 11px; margin-left: 8px;\" title=\"Sum of all volunteer changes across nearby parkruns - indicates how many extra volunteers were needed on the day\">\u2139</span>\n      </p>\n    ");
    summary.appendChild(summaryText);
    resultsSection.appendChild(summary);

    // Download button
    var downloadContainer = document.createElement('div');
    downloadContainer.style.display = 'flex';
    downloadContainer.style.justifyContent = 'center';
    downloadContainer.style.marginTop = '20px';
    downloadContainer.style.gap = '10px';
    downloadContainer.style.flexWrap = 'wrap';
    var exportHtmlBtn = document.createElement('button');
    exportHtmlBtn.textContent = '📄 Export HTML';
    exportHtmlBtn.style.padding = '8px 16px';
    exportHtmlBtn.style.backgroundColor = STYLES.barColor;
    exportHtmlBtn.style.color = '#1c1b2a';
    exportHtmlBtn.style.border = 'none';
    exportHtmlBtn.style.borderRadius = '4px';
    exportHtmlBtn.style.cursor = 'pointer';
    exportHtmlBtn.style.fontWeight = 'bold';
    exportHtmlBtn.style.fontSize = '14px';
    var getReportMeta = function getReportMeta() {
      var _currentParkrun$prope;
      var eventInfo = getCurrentEventInfo();
      var currentParkrun = state.allParkruns.find(function (p) {
        return p.properties.eventname === eventInfo.eventName;
      });
      var eventShortName = (currentParkrun === null || currentParkrun === void 0 || (_currentParkrun$prope = currentParkrun.properties) === null || _currentParkrun$prope === void 0 ? void 0 : _currentParkrun$prope.EventShortName) || eventInfo.eventName;
      var cancellationDateStr = currentDate.toISOString().split('T')[0];
      return {
        eventShortName: eventShortName,
        cancellationDateStr: cancellationDateStr
      };
    };
    exportHtmlBtn.addEventListener('click', /*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
      var originalLabel, originalDisplay, _getReportMeta, eventShortName, cancellationDateStr, _yield$generateReport, blob, filename, url, link, _t;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.p = _context.n) {
          case 0:
            originalLabel = exportHtmlBtn.textContent;
            originalDisplay = exportHtmlBtn.style.display;
            exportHtmlBtn.textContent = 'Exporting...';
            exportHtmlBtn.disabled = true;
            exportHtmlBtn.style.display = 'none';
            _context.p = 1;
            _getReportMeta = getReportMeta(), eventShortName = _getReportMeta.eventShortName, cancellationDateStr = _getReportMeta.cancellationDateStr;
            _context.n = 2;
            return generateReportBlob(resultsSection, {
              eventShortName: eventShortName,
              cancellationDateStr: cancellationDateStr,
              generatedAt: new Date().toLocaleString()
            });
          case 2:
            _yield$generateReport = _context.v;
            blob = _yield$generateReport.blob;
            filename = _yield$generateReport.filename;
            url = URL.createObjectURL(blob);
            link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
            setTimeout(function () {
              return URL.revokeObjectURL(url);
            }, 1000);
            console.log('HTML export complete');
            _context.n = 4;
            break;
          case 3:
            _context.p = 3;
            _t = _context.v;
            console.error('HTML export failed:', _t);
            alert('Error exporting HTML: ' + _t.message);
          case 4:
            _context.p = 4;
            exportHtmlBtn.disabled = false;
            exportHtmlBtn.textContent = originalLabel;
            exportHtmlBtn.style.display = originalDisplay;
            return _context.f(4);
          case 5:
            return _context.a(2);
        }
      }, _callee, null, [[1, 3, 4, 5]]);
    })));
    var shareBtn = document.createElement('button');
    shareBtn.textContent = '📤 Share Report';
    shareBtn.style.padding = '8px 16px';
    shareBtn.style.backgroundColor = STYLES.lineColor;
    shareBtn.style.color = '#2b223d';
    shareBtn.style.border = 'none';
    shareBtn.style.borderRadius = '4px';
    shareBtn.style.cursor = 'pointer';
    shareBtn.style.fontWeight = 'bold';
    shareBtn.style.fontSize = '14px';
    shareBtn.addEventListener('click', /*#__PURE__*/_asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
      var originalLabel, originalDisplay, _getReportMeta2, eventShortName, cancellationDateStr, _yield$generateReport2, blob, filename, file, url, link, _t2;
      return _regenerator().w(function (_context2) {
        while (1) switch (_context2.p = _context2.n) {
          case 0:
            originalLabel = shareBtn.textContent;
            originalDisplay = shareBtn.style.display;
            shareBtn.textContent = 'Sharing...';
            shareBtn.disabled = true;
            shareBtn.style.display = 'none';
            _context2.p = 1;
            _getReportMeta2 = getReportMeta(), eventShortName = _getReportMeta2.eventShortName, cancellationDateStr = _getReportMeta2.cancellationDateStr;
            _context2.n = 2;
            return generateReportBlob(resultsSection, {
              eventShortName: eventShortName,
              cancellationDateStr: cancellationDateStr,
              generatedAt: new Date().toLocaleString()
            });
          case 2:
            _yield$generateReport2 = _context2.v;
            blob = _yield$generateReport2.blob;
            filename = _yield$generateReport2.filename;
            file = new File([blob], filename, {
              type: 'text/html'
            });
            if (!(navigator.canShare && navigator.canShare({
              files: [file]
            }))) {
              _context2.n = 4;
              break;
            }
            _context2.n = 3;
            return navigator.share({
              title: "parkrun Cancellation Impact - ".concat(eventShortName),
              text: "Cancellation date: ".concat(cancellationDateStr),
              files: [file]
            });
          case 3:
            console.log('Report shared via Web Share API');
            _context2.n = 5;
            break;
          case 4:
            url = URL.createObjectURL(blob);
            link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
            setTimeout(function () {
              return URL.revokeObjectURL(url);
            }, 1000);
            alert('Sharing is not supported in this browser, so the HTML report was downloaded instead.');
          case 5:
            _context2.n = 7;
            break;
          case 6:
            _context2.p = 6;
            _t2 = _context2.v;
            console.error('Share failed:', _t2);
            alert('Error sharing report: ' + _t2.message);
          case 7:
            _context2.p = 7;
            shareBtn.disabled = false;
            shareBtn.textContent = originalLabel;
            shareBtn.style.display = originalDisplay;
            return _context2.f(7);
          case 8:
            return _context2.a(2);
        }
      }, _callee2, null, [[1, 6, 7, 8]]);
    })));
    downloadContainer.appendChild(exportHtmlBtn);
    downloadContainer.appendChild(shareBtn);
    resultsSection.appendChild(downloadContainer);
    resultsContainer.appendChild(resultsSection);
  }
  function showNeighbourContacts() {
    var eventInfo = getCurrentEventInfo();
    return runNeighbourContacts({
      doc: document,
      styles: STYLES,
      neighbours: findNearbyParkruns(eventInfo, state.allParkruns),
      origin: eventInfo.url,
      fetchPage: function fetchPage(url) {
        return fetchContactPage(url, fetch);
      },
      storage: localStorage,
      ttlMs: CACHE_DURATION_MS,
      copyText: function copyText(text) {
        return navigator.clipboard.writeText(text);
      },
      wait: function wait(ms) {
        return new Promise(function (resolve) {
          return setTimeout(resolve, ms);
        });
      },
      insertPanel: function insertPanel(element) {
        return insertAfterFirst('h1', element);
      }
    });
  }
  function init() {
    return _init.apply(this, arguments);
  }
  function _init() {
    _init = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee9() {
      var resultsTable, pageUrl, isEventHistoryPage, _t8;
      return _regenerator().w(function (_context9) {
        while (1) switch (_context9.n) {
          case 0:
            resultsTable = document.querySelector('.Results-table');
            pageUrl = window.location.href;
            isEventHistoryPage = pageUrl.includes('/eventhistory/');
            if (!(!resultsTable || !isEventHistoryPage)) {
              _context9.n = 1;
              break;
            }
            return _context9.a(2);
          case 1:
            _t8 = state;
            _context9.n = 2;
            return fetchAllParkruns();
          case 2:
            _t8.allParkruns = _context9.v;
            if (!isNotifyNeighboursRequested(window.location.hash)) {
              _context9.n = 3;
              break;
            }
            showNeighbourContacts();
            return _context9.a(2);
          case 3:
            renderCancellationAnalysis();
          case 4:
            return _context9.a(2);
        }
      }, _callee9);
    }));
    return _init.apply(this, arguments);
  }
  init();
})();
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    buildMailtoLink: buildMailtoLink,
    calculateBaseline: calculateBaseline,
    calculateBearing: calculateBearing,
    calculateDistance: calculateDistance,
    collectNeighbourContacts: collectNeighbourContacts,
    contactSourceColour: contactSourceColour,
    createContactCache: createContactCache,
    fetchContactPage: fetchContactPage,
    createContactPanel: createContactPanel,
    detectAllEventGaps: detectAllEventGaps,
    detectEventGap: detectEventGap,
    filterEventsByDateRange: filterEventsByDateRange,
    formatContactEntry: formatContactEntry,
    getBaselineEventsBefore: getBaselineEventsBefore,
    getCancellationSaturdays: getCancellationSaturdays,
    getMostRecentCancellationDate: getMostRecentCancellationDate,
    getNotHeldLabel: getNotHeldLabel,
    guessContactEmail: guessContactEmail,
    isFinishersMaxUpToEvent: isFinishersMaxUpToEvent,
    isInvalidHistoryData: isInvalidHistoryData,
    isNotifyNeighboursRequested: isNotifyNeighboursRequested,
    joinContactAddresses: joinContactAddresses,
    joinContactEntries: joinContactEntries,
    parseContactPage: parseContactPage,
    parseDateString: parseDateString,
    resolveNeighbourContact: resolveNeighbourContact,
    runNeighbourContacts: runNeighbourContacts,
    toLocalDateString: toLocalDateString
  };
}