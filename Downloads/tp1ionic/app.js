// app.js

// Config categories (emoji, label, color) — basé sur le TP
const categoriesConfig = {
  alimentation: { emoji: "🍽️", label: "Alimentation", colorClass: "category-alimentation" },
  transport: { emoji: "🚗", label: "Transport", colorClass: "category-transport" },
  loisirs: { emoji: "🎮", label: "Loisirs", colorClass: "category-loisirs" },
  sante: { emoji: "⚕️", label: "Santé", colorClass: "category-sante" },
  education: { emoji: "🎓", label: "Éducation", colorClass: "category-education" },
  autres: { emoji: "🔖", label: "Autres", colorClass: "category-autres" },
};

// DOM elements
const inputTitle = document.getElementById('inputTitle');
const inputAmount = document.getElementById('inputAmount');
const inputCategory = document.getElementById('inputCategory');
const btnAdd = document.getElementById('btnAdd');
const btnClearAll = document.getElementById('btnClearAll');
const expensesList = document.getElementById('expensesList');
const totalAmountEl = document.getElementById('totalAmount');

let expenses = [];

// Load from localStorage
function loadExpenses() {
  const raw = localStorage.getItem('expenses_v1');
  if (raw) {
    try {
      expenses = JSON.parse(raw);
    } catch (e) {
      expenses = [];
    }
  }
}

// Save to localStorage
function saveExpenses() {
  localStorage.setItem('expenses_v1', JSON.stringify(expenses));
}

// Render everything
function render() {
  expensesList.innerHTML = '';
  let total = 0;

  expenses.forEach((exp, idx) => {
    total += Number(exp.amount);

    // Create ion-card element via string (safer to use DOM but string ok)
    const wrapper = document.createElement('ion-card');
    wrapper.classList.add('expense-card', categoriesConfig[exp.category]?.colorClass || '');

    const inner = document.createElement('div');
    inner.className = 'expense-main';

    // Badge + title
    const badge = document.createElement('span');
    badge.className = 'category-badge';
    const c = categoriesConfig[exp.category] || { emoji: '', label: exp.category };
    badge.textContent = `${c.emoji} ${c.label}`;

    const title = document.createElement('div');
    title.innerHTML = `<strong>${escapeHtml(exp.title)}</strong><div style="font-size:0.85rem;color:gray">${formatDate(exp.date)}</div>`;

    inner.appendChild(badge);
    inner.appendChild(title);

    // Amount
    const amount = document.createElement('div');
    amount.innerHTML = `<div style="font-weight:600">${Number(exp.amount).toFixed(2)} €</div>`;

    // Actions
    const actions = document.createElement('div');
    actions.className = 'expense-actions';

    // Delete single button (small x)
    const btnX = document.createElement('button');
    btnX.className = 'small-x';
    btnX.textContent = '×';
    btnX.title = 'Supprimer cette dépense';
    btnX.addEventListener('click', () => {
      if (confirm('Supprimer cette dépense ?')) {
        expenses.splice(idx, 1);
        saveExpenses();
        render();
      }
    });

    // Reset button (réinitialiser? selon TP on propose soit effacer toutes soit seulement la dépense)
    const btnReset = document.createElement('ion-button');
    btnReset.size = 'small';
    btnReset.innerText = 'Effacer';
    btnReset.addEventListener('click', () => {
      if (confirm('Effacer cette dépense ?')) {
        expenses.splice(idx, 1);
        saveExpenses();
        render();
      }
    });

    actions.appendChild(btnX);
    actions.appendChild(btnReset);

    // assemble
    wrapper.appendChild(inner);
    wrapper.appendChild(amount);
    wrapper.appendChild(actions);

    expensesList.appendChild(wrapper);
  });

  totalAmountEl.textContent = total.toFixed(2);
}

// Helpers
function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch (e) {
    return '';
  }
}
function escapeHtml(s) {
  if (!s) return '';
  return s.replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

// Add handler
btnAdd.addEventListener('click', async () => {
  // For Ionic web components some inputs are custom; to get value, use .value
  const title = inputTitle.value?.trim?.() ?? '';
  const amountRaw = inputAmount.value;
  const category = inputCategory.value;

  // validation
  if (!title || !amountRaw || !category) {
    // Use ionic alert simple fallback
    alert('Veuillez remplir tous les champs avant d\'ajouter la dépense.');
    return;
  }

  const amount = Number(amountRaw);
  if (isNaN(amount) || !isFinite(amount)) {
    alert('Montant invalide.');
    return;
  }

  const expense = {
    title,
    amount: amount,
    category,
    date: new Date().toISOString()
  };

  expenses.push(expense);
  saveExpenses();
  render();

  // reset inputs
  inputTitle.value = '';
  inputAmount.value = '';
  inputCategory.value = '';
});

// Clear all
btnClearAll.addEventListener('click', () => {
  if (expenses.length === 0) {
    alert('Aucune dépense à effacer.');
    return;
  }
  if (confirm('Effacer toutes les dépenses ?')) {
    expenses = [];
    saveExpenses();
    render();
  }
});

// init
loadExpenses();
render();
