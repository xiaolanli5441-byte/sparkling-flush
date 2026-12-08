'use strict';

const REPORTS_KEY = 'sparkling-flush-reports';
const SUGGESTIONS_KEY = 'sparkling-flush-suggestions';

const sampleReports = [
  { id: 'sample-1', restroom: 'Main hallway', issue: 'Trash on the floor', status: 'Needs staff check', createdAt: 'Sample item' },
  { id: 'sample-2', restroom: 'Gym', issue: 'Wet floor', status: 'Needs staff check', createdAt: 'Sample item' },
];

function read(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadReports() {
  const existing = localStorage.getItem(REPORTS_KEY);
  if (!existing) write(REPORTS_KEY, sampleReports);
  return read(REPORTS_KEY, sampleReports);
}

function saveReport(report) {
  const reports = loadReports();
  reports.unshift(report);
  write(REPORTS_KEY, reports);
}

function saveSuggestion(suggestion) {
  const suggestions = read(SUGGESTIONS_KEY, []);
  suggestions.unshift(suggestion);
  write(SUGGESTIONS_KEY, suggestions);
}

window.sparklingStorage = { loadReports, saveReport, saveSuggestion };
