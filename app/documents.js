import { getDocument, GlobalWorkerOptions } from './vendor/pdfjs/pdf.min.mjs';
GlobalWorkerOptions.workerSrc = './vendor/pdfjs/pdf.worker.min.mjs';

const $ = selector => document.querySelector(selector);
const forms = {
  Scholarship: ['Full name', 'Email', 'School', 'Class 12 percentage', 'Passing year', 'Board'],
  Onboarding: ['Full name', 'Email', 'Date of birth', 'City', 'PAN ending', 'Aadhaar ending'],
  Event: ['Full name', 'Email', 'City', 'Phone']
};
const patterns = {
  'Full name': /^(?:full name|name)\s*[:–-]\s*(.+)$/im,
  Email: /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i,
  Phone: /(?:phone|mobile)\s*[:–-]\s*([+\d][\d -]{8,17})/i,
  City: /^(?:city|town)\s*[:–-]\s*(.+)$/im,
  School: /^school(?: name)?\s*[:–-]\s*(.+)$/im,
  Board: /^board\s*[:–-]\s*(.+)$/im,
  'Passing year': /(?:passing year|year of passing)\s*[:–-]\s*((?:19|20)\d\d)/i,
  'Class 12 percentage': /(?:class\s*(?:12|XII)\s*(?:percentage|score)?|percentage)\s*[:–-]\s*((?:100|\d{1,2})(?:\.\d+)?\s*%)/i,
  'Date of birth': /(?:date of birth|dob)\s*[:–-]\s*(\d{1,2}[./-]\d{1,2}[./-]\d{4})/i,
  'PAN ending': /\b[A-Z]{5}(\d{4}[A-Z])\b/i,
  'Aadhaar ending': /\b(?:\d{4}|XXXX)[ -]?(?:\d{4}|XXXX)[ -]?(\d{4})\b/i
};
let selected = 'Scholarship';
let batch = 0;
const documents = [];
const answers = new Map();

function extract(text) {
  const kind = /aadhaar/i.test(text) ? 'Aadhaar' : /permanent account number|\bPAN\b/i.test(text) ? 'PAN'
    : /mark\s*sheet|statement of marks/i.test(text) ? 'Marksheet' : 'Résumé';
  const fields = [];
  for (const [label, pattern] of Object.entries(patterns)) {
    if (label.endsWith(' ending') && !label.startsWith(kind + ' ')) continue;
    if (label === 'Class 12 percentage' && !/class\s*(12|XII)\b/i.test(text)) continue;
    const match = text.match(pattern);
    if (!match) continue;
    const value = (match[1] || match[0]).trim();
    fields.push([label, label.endsWith(' ending') ? value.slice(-4) : value]);
  }
  return {kind, fields};
}

async function read(file) {
  const pdf = getDocument({data: await file.arrayBuffer(), isEvalSupported:false});
  try {
    const doc = await pdf.promise;
    const pages = [];
    for (let n=1; n<=doc.numPages; n++) {
      const content = await (await doc.getPage(n)).getTextContent();
      pages.push(content.items.map(item => item.str + (item.hasEOL ? '\n' : ' ')).join(''));
    }
    return extract(pages.join('\n'));
  } finally {
    await pdf.destroy();
  }
}

function display() {
  $('#files').replaceChildren();
  answers.clear();
  for (const {kind,fields} of documents) {
    const row = document.createElement('div');
    row.className = 'row';
    const name = document.createElement('span');
    name.textContent = kind;
    const status = document.createElement('small');
    status.textContent = fields.length ? fields.length + ' details' : 'Check PDF';
    row.append(name,status);
    $('#files').append(row);
    for (const [label,value] of fields) {
      if (!answers.has(label)) answers.set(label,{value,kind});
      else if (answers.get(label)?.value !== value) answers.set(label,null);
    }
  }
  renderForm();
}

function renderForm() {
  $('nav').replaceChildren();
  for (const key of Object.keys(forms)) {
    const button = document.createElement('button');
    button.textContent = key;
    button.className = key === selected ? 'active' : '';
    button.onclick = () => { selected = key; renderForm(); };
    $('nav').append(button);
  }
  $('#title').textContent = selected + ' form';
  $('.fields').replaceChildren();
  $('#result').textContent = '';
  for (const field of forms[selected]) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.name = field;
    input.autocomplete = 'off';
    const source = document.createElement('small');
    if (answers.get(field) === null) source.textContent = 'Conflicting details · check manually';
    input.oninput = () => {
      input.classList.remove('filled');
      source.textContent = '';
      $('#result').textContent = '';
    };
    label.append(field,input,source);
    $('.fields').append(label);
  }
  $('#fill').disabled = !forms[selected].some(key => answers.get(key));
}

$('#fill').onclick = () => {
  for (const [index,input] of document.querySelectorAll('.fields input').entries()) {
    const answer = answers.get(input.name);
    if (!answer || input.value) continue;
    input.value = answer.value;
    input.className = 'filled';
    input.style.animationDelay = index*65+'ms';
    input.nextElementSibling.textContent = answer.kind;
  }
  $('#result').textContent = 'Review your answers';
};
$('input[type=file]').onchange = async event => {
  const files = [...event.target.files];
  event.target.value = '';
  const current = ++batch;
  $('#status').textContent = 'Reading PDFs…';
  const results = await Promise.allSettled(files.map(read));
  if (current !== batch) return;
  for (const result of results) {
    documents.push(result.status === 'fulfilled' && result.value.fields.length ? result.value : {kind:'Unreadable PDF',fields:[]});
  }
  $('#status').textContent = documents.some(doc => !doc.fields.length) ? 'Use unlocked PDFs with selectable text.' : '';
  display();
};
$('#clear').onclick = () => {
  batch++;
  documents.length = 0;
  $('#status').textContent = '';
  display();
};
display();
