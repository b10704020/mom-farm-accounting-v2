let incomes = JSON.parse(localStorage.getItem("farm_incomes")) || [];
let expenses = JSON.parse(localStorage.getItem("farm_expenses")) || [];
let works = JSON.parse(localStorage.getItem("farm_works")) || [];
let workers = JSON.parse(localStorage.getItem("farm_workers")) || [
  "青蛙",
  "蘋果",
  "秀美",
  "媽媽",
  "小姨",
  "桂美"
];

function today() {
  return new Date().toISOString().slice(0, 10);
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

window.onload = function () {
  document.getElementById("todayText").innerText = "今天：" + today();

  incomeDate.value = today();
  expenseDate.value = today();
  workDate.value = today();
  monthPicker.value = currentMonth();

  renderWorkers();
  render();
};

function save() {
  localStorage.setItem("farm_incomes", JSON.stringify(incomes));
  localStorage.setItem("farm_expenses", JSON.stringify(expenses));
  localStorage.setItem("farm_works", JSON.stringify(works));
  localStorage.setItem("farm_workers", JSON.stringify(workers));
}

function showPage(pageId) {
  document.querySelector(".menu").style.display = pageId === "home" ? "grid" : "none";

  document.querySelectorAll(".page").forEach(page => {
    page.style.display = "none";
  });

  if (pageId !== "home") {
    document.getElementById(pageId).style.display = "block";
  }

  render();
}

function getSelectedMonth() {
  return monthPicker.value || currentMonth();
}

function formatMoney(num) {
  return Number(num).toLocaleString("zh-TW");
}

/* 工人管理 */
function renderWorkers() {
  workerSelect.innerHTML = "";

  workers.forEach(worker => {
    workerSelect.innerHTML += `<option value="${worker}">${worker}</option>`;
  });

  workerList.innerHTML = "";

  workers.forEach((worker, index) => {
    workerList.innerHTML += `
      <div class="card">
        <strong>${worker}</strong><br>
        <button class="editBtn" onclick="editWorker(${index})">修改</button>
        <button class="deleteBtn" onclick="deleteWorker(${index})">刪除</button>
      </div>
    `;
  });
}

function addWorker() {
  const name = newWorker.value.trim();

  if (!name) {
    alert("請輸入工人姓名");
    return;
  }

  if (workers.includes(name)) {
    alert("這個工人已經存在");
    return;
  }

  workers.push(name);
  newWorker.value = "";
  save();
  renderWorkers();
}

function editWorker(index) {
  const oldName = workers[index];
  const newName = prompt("請輸入新的工人姓名", oldName);

  if (!newName || !newName.trim()) return;

  workers[index] = newName.trim();

  works.forEach(item => {
    if (item.worker === oldName) {
      item.worker = newName.trim();
    }
  });

  save();
  renderWorkers();
  render();
}

function deleteWorker(index) {
  const name = workers[index];
  const hasRecord = works.some(item => item.worker === name);

  if (hasRecord) {
    alert("這位工人已有工項紀錄，不能刪除，避免歷史資料對不上。");
    return;
  }

  if (confirm(`確定刪除「${name}」嗎？`)) {
    workers.splice(index, 1);
    save();
    renderWorkers();
  }
}

/* 收入 */
function addIncome() {
  const date = incomeDate.value;
  const amount = Number(incomeAmount.value);
  const note = incomeNote.value.trim();

  if (!date || amount <= 0) {
    alert("請輸入日期和收入金額");
    return;
  }

  incomes.push({
    id: Date.now(),
    date,
    amount,
    note
  });

  incomeAmount.value = "";
  incomeNote.value = "";

  save();
  render();
}

function deleteIncome(id) {
  if (!confirm("確定刪除這筆收入嗎？")) return;
  incomes = incomes.filter(item => item.id !== id);
  save();
  render();
}

/* 支出 */
function toggleOtherExpense() {
  if (expenseType.value === "其他") {
    otherExpense.classList.remove("hidden");
  } else {
    otherExpense.classList.add("hidden");
    otherExpense.value = "";
  }
}

function addExpense() {
  const date = expenseDate.value;
  let type = expenseType.value;
  const other = otherExpense.value.trim();
  const amount = Number(expenseAmount.value);
  const note = expenseNote.value.trim();

  if (type === "其他") {
    if (!other) {
      alert("請輸入其他支出名稱");
      return;
    }
    type = other;
  }

  if (!date || amount <= 0) {
    alert("請輸入日期和支出金額");
    return;
  }

  expenses.push({
    id: Date.now(),
    date,
    type,
    amount,
    note
  });

  expenseAmount.value = "";
  expenseNote.value = "";
  otherExpense.value = "";
  otherExpense.classList.add("hidden");
  expenseType.value = "工資";

  save();
  render();
}

function deleteExpense(id) {
  if (!confirm("確定刪除這筆支出嗎？")) return;
  expenses = expenses.filter(item => item.id !== id);
  save();
  render();
}

/* 工項紀錄 */
function addWork() {
  const date = workDate.value;
  const worker = workerSelect.value;
  const item = workItem.value.trim();
  const salary = Number(workSalary.value);
  const note = workNote.value.trim();

  if (!date || !worker || !item) {
    alert("請輸入日期、工人和工項");
    return;
  }

  if (salary < 0) {
    alert("薪資不能小於 0");
    return;
  }

  works.push({
    id: Date.now(),
    date,
    worker,
    item,
    salary,
    note
  });

  workItem.value = "";
  workSalary.value = "";
  workNote.value = "";

  save();
  render();
}

function deleteWork(id) {
  if (!confirm("確定刪除這筆工項紀錄嗎？")) return;
  works = works.filter(item => item.id !== id);
  save();
  render();
}

/* 畫面更新 */
function render() {
  const month = getSelectedMonth();

  const monthIncomes = incomes.filter(item => item.date.slice(0, 7) === month);
  const monthExpenses = expenses.filter(item => item.date.slice(0, 7) === month);
  const monthWorks = works.filter(item => item.date.slice(0, 7) === month);

  const totalIncome = monthIncomes.reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = monthExpenses.reduce((sum, item) => sum + item.amount, 0);

  totalIncomeEl = document.getElementById("totalIncome");
  totalExpenseEl = document.getElementById("totalExpense");
  balanceEl = document.getElementById("balance");

  totalIncomeEl.innerText = formatMoney(totalIncome);
  totalExpenseEl.innerText = formatMoney(totalExpense);
  balanceEl.innerText = formatMoney(totalIncome - totalExpense);

  renderIncomeList(monthIncomes);
  renderExpenseList(monthExpenses);
  renderWorkList(monthWorks);
  renderReport(monthIncomes, monthExpenses, monthWorks);
}

function renderIncomeList(data) {
  if (data.length === 0) {
    incomeList.innerHTML = "<p>本月尚無收入紀錄</p>";
    return;
  }

  incomeList.innerHTML = `
    <table>
      <tr>
        <th>日期</th>
        <th>金額</th>
        <th>備註</th>
        <th>刪除</th>
      </tr>
      ${data.map(item => `
        <tr>
          <td>${item.date}</td>
          <td>${formatMoney(item.amount)}</td>
          <td>${item.note || ""}</td>
          <td><button class="deleteBtn" onclick="deleteIncome(${item.id})">刪除</button></td>
        </tr>
      `).join("")}
    </table>
  `;
}

function renderExpenseList(data) {
  if (data.length === 0) {
    expenseList.innerHTML = "<p>本月尚無支出紀錄</p>";
    return;
  }

  expenseList.innerHTML = `
    <table>
      <tr>
        <th>日期</th>
        <th>分類</th>
        <th>金額</th>
        <th>備註</th>
        <th>刪除</th>
      </tr>
      ${data.map(item => `
        <tr>
          <td>${item.date}</td>
          <td>${item.type}</td>
          <td>${formatMoney(item.amount)}</td>
          <td>${item.note || ""}</td>
          <td><button class="deleteBtn" onclick="deleteExpense(${item.id})">刪除</button></td>
        </tr>
      `).join("")}
    </table>
  `;
}

function renderWorkList(data) {
  if (data.length === 0) {
    workList.innerHTML = "<p>本月尚無工項紀錄</p>";
    return;
  }

  const grouped = {};

  data.forEach(item => {
    if (!grouped[item.worker]) {
      grouped[item.worker] = {
        total: 0,
        days: new Set(),
        records: []
      };
    }

    grouped[item.worker].total += item.salary;
    grouped[item.worker].days.add(item.date);
    grouped[item.worker].records.push(item);
  });

  workList.innerHTML = Object.keys(grouped).map(worker => {
    const group = grouped[worker];

    return `
      <details class="card">
        <summary>
          <strong>${worker}</strong>｜
          出勤 ${group.days.size} 天｜
          薪資紀錄 ${formatMoney(group.total)} 元
        </summary>

        <table>
          <tr>
            <th>日期</th>
            <th>工項</th>
            <th>薪資</th>
            <th>備註</th>
            <th>刪除</th>
          </tr>
          ${group.records.map(item => `
            <tr>
              <td>${item.date}</td>
              <td>${item.item}</td>
              <td>${formatMoney(item.salary)}</td>
              <td>${item.note || ""}</td>
              <td><button class="deleteBtn" onclick="deleteWork(${item.id})">刪除</button></td>
            </tr>
          `).join("")}
        </table>
      </details>
    `;
  }).join("");
}

function renderReport(incomeData, expenseData, workData) {
  const incomeTotal = incomeData.reduce((sum, item) => sum + item.amount, 0);
  const expenseTotal = expenseData.reduce((sum, item) => sum + item.amount, 0);
  const workTotal = workData.reduce((sum, item) => sum + item.salary, 0);

  const expenseByType = {};

  expenseData.forEach(item => {
    expenseByType[item.type] = (expenseByType[item.type] || 0) + item.amount;
  });

  const workerSummary = {};

  workData.forEach(item => {
    if (!workerSummary[item.worker]) {
      workerSummary[item.worker] = {
        total: 0,
        days: new Set()
      };
    }

    workerSummary[item.worker].total += item.salary;
    workerSummary[item.worker].days.add(item.date);
  });

  reportList.innerHTML = `
    <div class="card">
      <h3>本月總結</h3>
      <p>收入：${formatMoney(incomeTotal)} 元</p>
      <p>支出：${formatMoney(expenseTotal)} 元</p>
      <p>剩餘：${formatMoney(incomeTotal - expenseTotal)} 元</p>
      <p>工項薪資紀錄：${formatMoney(workTotal)} 元（不列入支出）</p>
    </div>

    <div class="card">
      <h3>支出分類</h3>
      ${Object.keys(expenseByType).length === 0 ? "<p>尚無支出</p>" :
        Object.keys(expenseByType).map(type => `
          <p>${type}：${formatMoney(expenseByType[type])} 元</p>
        `).join("")
      }
    </div>

    <div class="card">
      <h3>工人薪資紀錄</h3>
      ${Object.keys(workerSummary).length === 0 ? "<p>尚無工項紀錄</p>" :
        Object.keys(workerSummary).map(worker => `
          <p>${worker}：出勤 ${workerSummary[worker].days.size} 天，${formatMoney(workerSummary[worker].total)} 元</p>
        `).join("")
      }
    </div>
  `;
}

/* 匯出 Excel */
function exportExcel() {
  const month = getSelectedMonth();

  let csv = "\uFEFF";
  csv += "類型,日期,分類/工人,工項,金額,備註\n";

  incomes
    .filter(item => item.date.slice(0, 7) === month)
    .forEach(item => {
      csv += `收入,${item.date},每週收入,,${item.amount},${item.note || ""}\n`;
    });

  expenses
    .filter(item => item.date.slice(0, 7) === month)
    .forEach(item => {
      csv += `支出,${item.date},${item.type},,${item.amount},${item.note || ""}\n`;
    });

  works
    .filter(item => item.date.slice(0, 7) === month)
    .forEach(item => {
      csv += `工項紀錄,${item.date},${item.worker},${item.item},${item.salary},${item.note || ""}\n`;
    });

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;"
  });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${month}_農場帳務.csv`;
  link.click();
}