// Array to store all transactions
let transactions = [];

// Get DOM elements
const transactionForm = document.getElementById('transactionForm');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeSelect = document.getElementById('type');
const categorySelect = document.getElementById('category');
const transactionsList = document.getElementById('transactionsList');
const filterTypeSelect = document.getElementById('filterType');
const feedbackMessage = document.getElementById('feedbackMessage');

// Summary elements
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpensesEl = document.getElementById('totalExpenses');
const balanceEl = document.getElementById('balance');

// Error message elements
const descriptionError = document.getElementById('descriptionError');
const amountError = document.getElementById('amountError');
const typeError = document.getElementById('typeError');
const categoryError = document.getElementById('categoryError');

// Event Listeners
transactionForm.addEventListener('submit', handleFormSubmit);
filterTypeSelect.addEventListener('change', filterTransactions);

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
    loadTransactionsFromStorage();
    updateSummary();
    displayTransactions();
});

// Form submission handler
function handleFormSubmit(event) {
    event.preventDefault();
    
    // Clear previous error messages
    clearErrorMessages();
    
    // Validate inputs
    if (!validateInputs()) {
        showFeedback('Please fix the errors before submitting', 'error');
        return;
    }
    
    // Get form values
    const description = descriptionInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const type = typeSelect.value;
    const category = categorySelect.value;
    
    // Create transaction object
    const transaction = {
        id: generateId(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: new Date().toLocaleDateString()
    };
    
    // Add to transactions array
    transactions.push(transaction);
    
    // Save to local storage
    saveTransactionsToStorage();
    
    // Update UI
    updateSummary();
    displayTransactions();
    
    // Reset form
    transactionForm.reset();
    
    // Show success message
    showFeedback(`${type === 'income' ? 'Income' : 'Expense'} added successfully!`, 'success');
}

// Input validation function
function validateInputs() {
    let isValid = true;
    
    // Validate description
    const description = descriptionInput.value.trim();
    if (description === '') {
        descriptionError.textContent = 'Description is required';
        isValid = false;
    } else if (description.length < 3) {
        descriptionError.textContent = 'Description must be at least 3 characters';
        isValid = false;
    } else if (description.length > 50) {
        descriptionError.textContent = 'Description must not exceed 50 characters';
        isValid = false;
    }
    
    // Validate amount
    const amount = amountInput.value;
    if (amount === '') {
        amountError.textContent = 'Amount is required';
        isValid = false;
    } else if (parseFloat(amount) <= 0) {
        amountError.textContent = 'Amount must be greater than 0';
        isValid = false;
    } else if (parseFloat(amount) > 1000000) {
        amountError.textContent = 'Amount must not exceed $1,000,000';
        isValid = false;
    }
    
    // Validate type
    if (typeSelect.value === '') {
        typeError.textContent = 'Please select a type';
        isValid = false;
    }
    
    // Validate category
    if (categorySelect.value === '') {
        categoryError.textContent = 'Please select a category';
        isValid = false;
    }
    
    return isValid;
}

// Clear error messages
function clearErrorMessages() {
    descriptionError.textContent = '';
    amountError.textContent = '';
    typeError.textContent = '';
    categoryError.textContent = '';
}

// Display transactions in the list
function displayTransactions() {
    const filterType = filterTypeSelect.value;
    
    // Filter transactions based on selected type
    const filteredTransactions = filterType === 'all' 
        ? transactions 
        : transactions.filter(t => t.type === filterType);
    
    // Clear list
    transactionsList.innerHTML = '';
    
    // Check if there are transactions
    if (filteredTransactions.length === 0) {
        transactionsList.innerHTML = '<p class="no-transactions">No transactions found</p>';
        return;
    }
    
    // Display each transaction
    filteredTransactions.forEach(transaction => {
        const transactionItem = createTransactionElement(transaction);
        transactionsList.appendChild(transactionItem);
    });
}

// Create transaction element
function createTransactionElement(transaction) {
    const div = document.createElement('div');
    div.className = `transaction-item ${transaction.type}`;
    
    const sign = transaction.type === 'income' ? '+' : '-';
    
    div.innerHTML = `
        <div class="transaction-details">
            <div class="transaction-description">${transaction.description}</div>
            <span class="transaction-category">${transaction.category}</span>
            <div style="font-size: 0.85em; color: #999; margin-top: 5px;">${transaction.date}</div>
        </div>
        <div class="transaction-amount ${transaction.type}">
            ${sign}$${transaction.amount.toFixed(2)}
        </div>
        <button class="btn-delete" onclick="deleteTransaction(${transaction.id})">Delete</button>
    `;
    
    return div;
}

// Delete transaction
function deleteTransaction(id) {
    // Find transaction index
    const index = transactions.findIndex(t => t.id === id);
    
    if (index !== -1) {
        // Remove transaction
        transactions.splice(index, 1);
        
        // Update storage
        saveTransactionsToStorage();
        
        // Update UI
        updateSummary();
        displayTransactions();
        
        // Show feedback
        showFeedback('Transaction deleted successfully', 'success');
    }
}

// Filter transactions
function filterTransactions() {
    displayTransactions();
}

// Update summary cards
function updateSummary() {
    // Calculate totals using array methods
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = totalIncome - totalExpenses;
    
    // Update DOM elements
    totalIncomeEl.textContent = `$${totalIncome.toFixed(2)}`;
    totalExpensesEl.textContent = `$${totalExpenses.toFixed(2)}`;
    balanceEl.textContent = `$${balance.toFixed(2)}`;
    
    // Add visual indicator for negative balance
    if (balance < 0) {
        balanceEl.style.color = '#f5576c';
    } else {
        balanceEl.style.color = 'white';
    }
}

// Show feedback message
function showFeedback(message, type) {
    feedbackMessage.textContent = message;
    feedbackMessage.className = `feedback-message ${type} show`;
    
    // Hide after 3 seconds
    setTimeout(() => {
        feedbackMessage.classList.remove('show');
    }, 3000);
}

// Generate unique ID
function generateId() {
    return Date.now() + Math.floor(Math.random() * 1000);
}

// Local Storage Functions
function saveTransactionsToStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function loadTransactionsFromStorage() {
    const stored = localStorage.getItem('transactions');
    if (stored) {
        transactions = JSON.parse(stored);
    }
}
