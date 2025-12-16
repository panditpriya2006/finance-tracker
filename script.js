// State
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentFilter = 'all';
let myChart = null;

// DOM Elements
const form = document.getElementById('transaction-form');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const transactionsList = document.getElementById('transactions-list');
const totalIncomeEl = document.getElementById('total-income');
const totalExpensesEl = document.getElementById('total-expenses');
const balanceEl = document.getElementById('balance');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearAllBtn = document.getElementById('clear-all');

// Event Listeners
form.addEventListener('submit', addTransaction);
clearAllBtn.addEventListener('click', clearAllTransactions);

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        displayTransactions();
    });
});

// Add Transaction
function addTransaction(e) {
    e.preventDefault();
    
    const description = descriptionInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const category = categoryInput.value;
    const type = document.querySelector('input[name="type"]:checked').value;
    
    if (!description || !amount || !category) {
        alert('Please fill in all fields');
        return;
    }
    
    const transaction = {
        id: Date.now(),
        description,
        amount,
        category,
        type,
        date: new Date().toLocaleDateString()
    };
    
    transactions.push(transaction);
    saveToLocalStorage();
    displayTransactions();
    updateSummary();
    updateChart();
    
    // Reset form
    form.reset();
}

// Display Transactions
function displayTransactions() {
    let filteredTransactions = transactions;
    
    if (currentFilter === 'income') {
        filteredTransactions = transactions.filter(t => t.type === 'income');
    } else if (currentFilter === 'expense') {
        filteredTransactions = transactions.filter(t => t.type === 'expense');
    }
    
    if (filteredTransactions.length === 0) {
        transactionsList.innerHTML = '<div class="empty-state">No transactions yet. Add your first transaction above!</div>';
        return;
    }
    
    transactionsList.innerHTML = filteredTransactions
        .map(transaction => `
            <div class="transaction-item ${transaction.type}">
                <div class="transaction-details">
                    <h4>${transaction.description}</h4>
                    <p>${transaction.category} • ${transaction.date}</p>
                </div>
                <span class="transaction-amount">
                    ${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toFixed(2)}
                </span>
                <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">Delete</button>
            </div>
        `)
        .reverse()
        .join('');
}

// Delete Transaction
function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveToLocalStorage();
        displayTransactions();
        updateSummary();
        updateChart();
    }
}

// Clear All Transactions
function clearAllTransactions() {
    if (confirm('Are you sure you want to delete all transactions? This cannot be undone.')) {
        transactions = [];
        saveToLocalStorage();
        displayTransactions();
        updateSummary();
        updateChart();
    }
}

// Update Summary
function updateSummary() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = income - expenses;
    
    totalIncomeEl.textContent = `$${income.toFixed(2)}`;
    totalExpensesEl.textContent = `$${expenses.toFixed(2)}`;
    balanceEl.textContent = `$${balance.toFixed(2)}`;
    
    // Update balance color
    if (balance >= 0) {
        balanceEl.style.color = '#3b82f6';
    } else {
        balanceEl.style.color = '#ef4444';
    }
}

// Update Chart
function updateChart() {
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    
    if (expenseTransactions.length === 0) {
        if (myChart) {
            myChart.destroy();
            myChart = null;
        }
        return;
    }
    
    // Group by category
    const categoryTotals = {};
    expenseTransactions.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });
    
    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);
    
    const ctx = document.getElementById('expense-chart').getContext('2d');
    
    if (myChart) {
        myChart.destroy();
    }
    
    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#ef4444',
                    '#f59e0b',
                    '#10b981',
                    '#3b82f6',
                    '#8b5cf6',
                    '#ec4899',
                    '#14b8a6',
                    '#f97316'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ': $' + context.parsed.toFixed(2);
                        }
                    }
                }
            }
        }
    });
}

// Save to LocalStorage
function saveToLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Initialize App
displayTransactions();
updateSummary();
updateChart();