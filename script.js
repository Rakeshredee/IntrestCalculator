const principalInput = document.getElementById('principal');
const rateInput = document.getElementById('rate');
const startDateInput = document.getElementById('startDate');
const endDateInput = document.getElementById('endDate');
const borrowerInput = document.getElementById('borrower');
const lenderInput = document.getElementById('lender');
const interestTypeInput = document.getElementById('interestType');
const interestResult = document.getElementById('interestResult');
const totalResult = document.getElementById('totalResult');
const saveRecordButton = document.getElementById('saveRecord');
const historyList = document.getElementById('historyList');
const clearHistoryButton = document.getElementById('clearHistory');
// compare feature removed

const totalDaysResult = document.getElementById('totalDaysResult');
const namesResult = document.getElementById('namesResult');

// modal elements
const openCalcBtn = document.getElementById('openCalcBtn');
const openSimpleCalcRecordsBtn = document.getElementById('openSimpleCalcRecordsBtn');
const calcModal = document.getElementById('calcModal');
const closeCalcModal = document.getElementById('closeCalcModal');
const modalCalcForm = document.getElementById('modalCalcForm');
const m_a = document.getElementById('m_a');
const m_b = document.getElementById('m_b');
const m_op = document.getElementById('m_op');
const m_result = document.getElementById('m_result');
const m_savedAt = document.getElementById('m_savedAt');
const m_close = document.getElementById('m_close');
const m_compute = document.getElementById('m_compute');
const m_save = document.getElementById('m_save');


const simpleCalcRecordsModal = document.getElementById('simpleCalcRecordsModal');
const closeSimpleCalcRecords = document.getElementById('closeSimpleCalcRecords');
const simpleCalcRecordsList = document.getElementById('simpleCalcRecordsList');
const clearSimpleCalcRecords = document.getElementById('clearSimpleCalcRecords');

const CALC_KEY = 'calcRecords';
const SIMPLE_KEY = 'simpleCalcRecords';

const STORAGE_KEY = 'interestCalculatorRecords';
let currentResult = null;

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}

function parseNumber(value) {
  return Number(value) || 0;
}

function getDaysBetween(startDate, endDate) {
  const msPerDay = 1000 * 60 * 60 * 24;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.floor((end - start) / msPerDay);
  return Math.max(0, diff + 1); // inclusive
}

function calculateInterest(principal, rate, years, type) {
  const decimalRate = rate / 100;
  if (type === 'compound') {
    const total = principal * Math.pow(1 + decimalRate, years);
    return { interest: total - principal, total };
  }
  const interest = principal * decimalRate * years;
  return { interest, total: principal + interest };
}

function showResult(result) {
  interestResult.textContent = formatCurrency(result.interest);
  totalResult.textContent = formatCurrency(result.total);
}

function saveHistory(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function loadHistory() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function renderHistory() {
  const records = loadHistory();
  if (!records.length) {
    historyList.innerHTML = '<p>No saved records yet.</p>';
    return;
  }
  historyList.innerHTML = '';
  // show newest first, keep original index for actions
  for (let i = records.length - 1; i >= 0; i--) {
    const record = records[i];
    const item = document.createElement('div');
    const paidClass = record.paid ? 'paid' : 'unpaid';
    item.className = `record-item ${paidClass}`;
    item.innerHTML = `
      <p><strong>${record.type} interest</strong> for <strong>${record.principal}</strong> at <strong>${record.rate}%</strong></p>
      <p>Duration: <strong>${record.durationText || 'auto until today'}</strong></p>
      <p>Start date: <strong>${record.startDate}</strong> &rarr; End date: <strong>${record.endDate}</strong></p>
      <p>Borrower: <strong>${record.borrower || '-'}</strong> &nbsp; Lender: <strong>${record.lender || '-'}</strong></p>
      <p>Total interest: ${formatCurrency(record.interest)}</p>
      <strong>Cumulative amount: ${formatCurrency(record.total)}</strong>
      <div style="margin-top:10px; display:flex; gap:8px;">
        <button class="button small" onclick="deleteRecord(${i})">Delete</button>
        <button class="button small ${record.paid ? 'secondary' : 'warning'}" onclick="togglePaid(${i})">${record.paid ? 'Returned' : 'Mark returned'}</button>
      </div>
    `;
    historyList.appendChild(item);
  }
}

function clearHistory() {
  if (!confirm('Delete all records? This cannot be undone.')) return;
  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
}

function deleteRecord(index) {
  const records = loadHistory();
  if (index < 0 || index >= records.length) return;
  records.splice(index, 1);
  saveHistory(records);
  renderHistory();
}

function togglePaid(index) {
  const records = loadHistory();
  if (index < 0 || index >= records.length) return;
  records[index].paid = !records[index].paid;
  saveHistory(records);
  renderHistory();
}

function handleCalculation(event) {
  if (event) event.preventDefault();
  const principal = parseNumber(principalInput.value);
  const rate = parseNumber(rateInput.value);
  const startDateStr = startDateInput.value;
  const endDateStrInput = endDateInput.value;
  const borrower = borrowerInput ? borrowerInput.value.trim() : '';
  const lender = lenderInput ? lenderInput.value.trim() : '';
  const type = interestTypeInput.value;

  if (principal <= 0 || rate <= 0 || !startDateStr) {
    alert('Please enter a start date, principal amount, and interest rate.');
    return;
  }

  const startDate = new Date(startDateStr);
  const today = new Date();
  const endDateStr = endDateStrInput || today.toISOString().split('T')[0];
  const endDate = new Date(endDateStr);

  if (endDate < startDate) {
    alert('End date cannot be before start date.');
    return;
  }

  const totalDays = getDaysBetween(startDateStr, endDateStr);
  const totalYears = totalDays / 365;

  currentResult = calculateInterest(principal, rate, totalYears, type);
  showResult(currentResult);
  if (totalDaysResult) totalDaysResult.textContent = `${totalDays} days`;
  if (namesResult) namesResult.textContent = `${borrower || '-'} / ${lender || '-'}`;
  endDateInput.value = endDateStr;
}

function handleSaveRecord() {
  if (!currentResult) {
    alert('Compute a result before saving it.');
    return;
  }

  const records = loadHistory();
  const startDate = startDateInput.value;
  const endDate = endDateInput.value || new Date().toISOString().split('T')[0];
  const borrower = borrowerInput ? borrowerInput.value.trim() : '';
  const lender = lenderInput ? lenderInput.value.trim() : '';
  const totalDays = getDaysBetween(startDate, endDate);
  const durationText = `${totalDays} day(s)`;

  records.push({
    principal: Number(principalInput.value),
    rate: Number(rateInput.value),
    durationText,
    totalDays,
    borrower,
    lender,
    startDate,
    endDate,
    type: interestTypeInput.value === 'compound' ? 'Compound' : 'Simple',
    interest: currentResult.interest,
    total: currentResult.total,
    paid: false,
    timestamp: new Date().toISOString(),
  });
  saveHistory(records);
  renderHistory();
}

// --- Calculator modal logic ---
function openModal(modal) {
  if (!modal) return;
  modal.setAttribute('aria-hidden', 'false');
  // reset quick-calc temporary result when opening calculator
  if (modal === calcModal && m_result) {
    m_result.textContent = '-';
    delete m_result.dataset.value;
    if (m_savedAt) m_savedAt.textContent = '-';
  }
}
function closeModal(modal) {
  if (!modal) return;
  modal.setAttribute('aria-hidden', 'true');
}

function saveCalcRecord(record) {
  const list = JSON.parse(localStorage.getItem(CALC_KEY) || '[]');
  list.push(record);
  localStorage.setItem(CALC_KEY, JSON.stringify(list));
}

function loadCalcRecords() {
  return JSON.parse(localStorage.getItem(CALC_KEY) || '[]');
}

function renderCalcRecords() {
  const recs = loadCalcRecords();
  if (!recs.length) {
    calcRecordsList.innerHTML = '<p>No calculator records yet.</p>';
    return;
  }
  calcRecordsList.innerHTML = '';
  recs.slice().reverse().forEach((r, idx) => {
    const i = recs.length - 1 - idx; // original index
    const el = document.createElement('div');
    el.className = 'record-item';
    el.innerHTML = `
      <p><strong>${r.type} interest</strong> for <strong>${r.principal}</strong> at <strong>${r.rate}%</strong></p>
      <p>Start: <strong>${r.startDate}</strong> &rarr; End: <strong>${r.endDate}</strong></p>
      <p>Days: <strong>${r.totalDays}</strong></p>
      <p>Interest: <strong>${formatCurrency(r.interest)}</strong> &nbsp; Total: <strong>${formatCurrency(r.total)}</strong></p>
      <div style="margin-top:8px;"><button class="button small" onclick="deleteCalcRecord(${i})">Delete</button></div>
    `;
    calcRecordsList.appendChild(el);
  });
}

function renderSimpleCalcRecords() {
  const recs = JSON.parse(localStorage.getItem(SIMPLE_KEY) || '[]');
  if (!recs.length) {
    simpleCalcRecordsList.innerHTML = '<p>No simple calc records yet.</p>';
    return;
  }
  simpleCalcRecordsList.innerHTML = '';
  recs.slice().reverse().forEach((r, idx) => {
    const i = recs.length - 1 - idx;
    const el = document.createElement('div');
    el.className = 'record-item';
    el.innerHTML = `
      <p><strong>${r.a} ${r.op === 'add' ? '+' : r.op === 'sub' ? '-' : r.op === 'mul' ? '×' : '÷'} ${r.b} = ${r.result}</strong></p>
      <p>Saved: ${new Date(r.timestamp).toLocaleString()}</p>
      <div style="margin-top:8px;"><button class="button small" onclick="deleteSimpleCalcRecord(${i})">Delete</button></div>
    `;
    simpleCalcRecordsList.appendChild(el);
  });
}

function deleteSimpleCalcRecord(index) {
  const recs = JSON.parse(localStorage.getItem(SIMPLE_KEY) || '[]');
  if (index < 0 || index >= recs.length) return;
  recs.splice(index, 1);
  localStorage.setItem(SIMPLE_KEY, JSON.stringify(recs));
  renderSimpleCalcRecords();
}

function clearAllSimpleCalcRecords() {
  if (!confirm('Clear all simple calc records?')) return;
  localStorage.removeItem(SIMPLE_KEY);
  renderSimpleCalcRecords();
}

if (typeof window.deleteSimpleCalcRecord !== 'function') window.deleteSimpleCalcRecord = deleteSimpleCalcRecord;

function deleteCalcRecord(index) {
  const recs = loadCalcRecords();
  if (index < 0 || index >= recs.length) return;
  recs.splice(index, 1);
  localStorage.setItem(CALC_KEY, JSON.stringify(recs));
  renderCalcRecords();
}

function clearAllCalcRecords() {
  if (!confirm('Clear all calculator records?')) return;
  localStorage.removeItem(CALC_KEY);
  renderCalcRecords();
}

// modal event wiring
if (openCalcBtn) openCalcBtn.addEventListener('click', () => openModal(calcModal));
if (closeCalcModal) closeCalcModal.addEventListener('click', () => closeModal(calcModal));
if (m_close) m_close.addEventListener('click', () => closeModal(calcModal));
// Interest calc records UI removed — no event listeners required.
if (openSimpleCalcRecordsBtn) openSimpleCalcRecordsBtn.addEventListener('click', () => { openModal(simpleCalcRecordsModal); renderSimpleCalcRecords(); });
if (closeSimpleCalcRecords) closeSimpleCalcRecords.addEventListener('click', () => closeModal(simpleCalcRecordsModal));
if (clearSimpleCalcRecords) clearSimpleCalcRecords.addEventListener('click', clearAllSimpleCalcRecords);

// handle modal calc submit
// Prevent form submit (use Compute/Save buttons instead)
if (modalCalcForm) modalCalcForm.addEventListener('submit', (e) => e.preventDefault());

// Compute button: calculate and show result without saving
if (m_compute) {
  m_compute.addEventListener('click', () => {
    const a = parseNumber(m_a.value);
    const b = parseNumber(m_b.value);
    const op = m_op.value;
    let res = null;
    if (op === 'add') res = a + b;
    else if (op === 'sub') res = a - b;
    else if (op === 'mul') res = a * b;
    else if (op === 'div') {
      if (b === 0) { alert('Cannot divide by zero'); return; }
      res = a / b;
    }
    m_result.textContent = String(res);
    m_savedAt.textContent = '-';
    // store temporary result on the element dataset for saving
    m_result.dataset.value = String(res);
  });
}

// Save button: save only if a computed result exists
if (m_save) {
  m_save.addEventListener('click', () => {
    const raw = m_result.dataset.value;
    if (typeof raw === 'undefined' || raw === null) {
      alert('Please compute a result first before saving.');
      return;
    }
    const a = parseNumber(m_a.value);
    const b = parseNumber(m_b.value);
    const op = m_op.value;
    const res = Number(raw);
    const rec = { a, b, op, result: res, timestamp: new Date().toISOString() };
    const list = JSON.parse(localStorage.getItem(SIMPLE_KEY) || '[]');
    list.push(rec);
    localStorage.setItem(SIMPLE_KEY, JSON.stringify(list));
    m_savedAt.textContent = new Date().toLocaleString();
    renderSimpleCalcRecords();
  });
}
if (typeof window.deleteCalcRecord !== 'function') window.deleteCalcRecord = deleteCalcRecord;

function compareTotals() {
// compareTotals removed
}

const form = document.getElementById('calcForm');
form.addEventListener('submit', handleCalculation);
saveRecordButton.addEventListener('click', handleSaveRecord);
clearHistoryButton.addEventListener('click', clearHistory);
// compareBtn event listener removed

renderHistory();
