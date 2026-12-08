'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { getKey, MindDoKeyError } = require('./getKey');

const briefPath = path.resolve(__dirname, '..', 'BRIEF.md');
const notesPath = path.resolve(__dirname, '..', 'NOTES.md');

function readAiInstructions() {
  const brief = fs.readFileSync(briefPath, 'utf8');
  const start = brief.indexOf('## My AI’s instructions');
  if (start < 0) throw new Error('The AI instructions are missing from BRIEF.md.');
  const end = brief.indexOf('\n## ', start + 4);
  return brief.slice(start, end < 0 ? brief.length : end).trim();
}

function readModel() {
  const notes = fs.readFileSync(notesPath, 'utf8');
  const match = notes.match(/^OpenAI model:\s*(\S+)\s*$/m);
  if (!match) throw new Error('The OpenAI model is missing from NOTES.md.');
  return match[1];
}

async function askOpenAI(apiKey, model, instructions, question) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: instructions },
        { role: 'user', content: question },
      ],
    }),
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body?.error?.message || `OpenAI returned HTTP ${response.status}.`);
    error.status = response.status;
    throw error;
  }

  const answer = body?.choices?.[0]?.message?.content;
  if (!answer) throw new Error('OpenAI returned no answer.');
  return answer;
}

async function askAI(question) {
  if (typeof question !== 'string' || !question.trim()) {
    throw new Error('Please type a question first.');
  }
  if (question.length > 500) {
    throw new Error('Please keep the question under 500 characters.');
  }

  const model = readModel();
  const instructions = readAiInstructions();
  let apiKey = await getKey();

  try {
    return await askOpenAI(apiKey, model, instructions, question.trim());
  } catch (error) {
    if (error.status !== 401 && error.status !== 403) throw error;
    apiKey = await getKey({ forceRefresh: true });
    return askOpenAI(apiKey, model, instructions, question.trim());
  }
}

module.exports = { askAI, MindDoKeyError };
