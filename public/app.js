'use strict';

const $ = (selector) => document.querySelector(selector);
const reportForm = $('#report-form');
const suggestionForm = $('#suggestion-form');
const aiForm = $('#ai-form');
const reportMessage = $('#report-message');
const suggestionMessage = $('#suggestion-message');
const aiAnswer = $('#ai-answer');
const reportsCount = $('#reports-count');
const askButton = $('#ask-button');

function showMessage(element, message, kind = 'success') {
  element.textContent = message;
  element.className = `message ${kind}`;
}

function refreshReportCount() {
  reportsCount.textContent = `${window.sparklingStorage.loadReports().length} reports saved on this computer`;
}

reportForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const report = {
    id: crypto.randomUUID(),
    restroom: $('#restroom').value,
    issue: $('#issue').value,
    status: 'Needs staff check',
    createdAt: new Date().toISOString(),
  };
  window.sparklingStorage.saveReport(report);
  reportForm.reset();
  refreshReportCount();
  showMessage(reportMessage, 'Your report was saved. A staff member should check the restroom.');
});

suggestionForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const suggestion = $('#suggestion').value.trim();
  if (!suggestion) return showMessage(suggestionMessage, 'Please type a suggestion first.', 'error');
  window.sparklingStorage.saveSuggestion({ id: crypto.randomUUID(), text: suggestion, createdAt: new Date().toISOString() });
  suggestionForm.reset();
  showMessage(suggestionMessage, 'Your suggestion was saved on this computer.');
});

aiForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const question = $('#ai-question').value.trim();
  if (!question) {
    aiAnswer.textContent = 'Please type a question first.';
    return;
  }
  askButton.disabled = true;
  aiAnswer.textContent = 'Thinking…';
  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
    const data = await response.json();
    aiAnswer.textContent = response.ok ? data.answer : data.error;
  } catch {
    aiAnswer.textContent = 'The AI could not answer right now. Please check your internet connection.';
  } finally {
    askButton.disabled = false;
  }
});

refreshReportCount();
