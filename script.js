
// ========================================
// SELECT HTML ELEMENTS
// ========================================

const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const transactionList = document.getElementById("transaction-list");
const emptyState = document.getElementById("empty-state");

const searchInput = document.getElementById("search-input");
const filterType = document.getElementById("filter-type");

const submitButton = document.querySelector(".add-btn");
const cancelButton = document.getElementById("cancel-edit");
const formTitle = document.getElementById("form-title");

const toastContainer = document.getElementById("toast-container");
const currentDate = document.getElementById("current-date");

const navLinks = document.querySelectorAll(".nav-link");


// ========================================
// LOAD SAVED DATA
// ========================================

let transactions = [];

try {

    const savedData = JSON.parse(
        localStorage.getItem("expenseFlowTransactions")
    );

    transactions = Array.isArray(savedData) ? savedData : [];

} catch (error) {

    console.error("Unable to load transactions:", error);

}

let editingId = null;

let incomeExpenseChart = null;
let expenseCategoryChart = null;


// ========================================
// TRANSACTION CATEGORIES
// ========================================

const categories = {

    income: [
        "Salary",
        "Freelancing",
        "Business",
        "Investment",
        "Gift",
        "Other"
    ],

    expense: [
        "Food",
        "Shopping",
        "Travel",
        "Education",
        "Bills",
        "Entertainment",
        "Healthcare",
        "Rent",
        "Transport",
        "Other"
    ]

};


// ========================================
// DYNAMIC CATEGORIES
// ========================================

function updateCategories(selectedCategory = "") {

    const selectedType = typeInput.value;

    categoryInput.innerHTML = "";

    categories[selectedType].forEach(function (category) {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryInput.appendChild(option);

    });

    if (categories[selectedType].includes(selectedCategory)) {

        categoryInput.value = selectedCategory;

    }

}

typeInput.addEventListener("change", function () {

    updateCategories();

});


// ========================================
// CURRENT DATE
// ========================================

function displayCurrentDate() {

    currentDate.textContent = new Date().toLocaleDateString("en-IN", {

        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric"

    });

}


// ========================================
// FORMAT CURRENCY AND DATE
// ========================================

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {

        style: "currency",
        currency: "INR"

    }).format(amount);

}

function formatDate(date) {

    return new Date(date).toLocaleDateString("en-IN", {

        day: "numeric",
        month: "short",
        year: "numeric"

    });

}


// ========================================
// TOAST NOTIFICATIONS
// ========================================

function showToast(message, type = "success") {

    const toast = document.createElement("div");

    toast.className = "toast " + type;

    const icon = document.createElement("i");

    if (type === "success") {

        icon.className = "fa-solid fa-circle-check";

    } else if (type === "error") {

        icon.className = "fa-solid fa-circle-exclamation";

    } else {

        icon.className = "fa-solid fa-circle-info";

    }

    icon.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");

    text.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(text);

    toastContainer.appendChild(toast);

    setTimeout(function () {

        toast.remove();

    }, 3500);

}


// ========================================
// SAVE TRANSACTIONS
// ========================================

function saveTransactions() {

    try {

        localStorage.setItem(
            "expenseFlowTransactions",
            JSON.stringify(transactions)
        );

        return true;

    } catch (error) {

        showToast(
            "Unable to save data. Check browser storage.",
            "error"
        );

        return false;

    }

}


// ========================================
// RESET TRANSACTION FORM
// ========================================

function resetForm() {

    editingId = null;

    transactionForm.reset();

    updateCategories();

    submitButton.innerHTML =
        '<i class="fa-solid fa-plus"></i> Add Transaction';

    formTitle.innerHTML =
        '<i class="fa-solid fa-circle-plus section-icon"></i> Add Transaction';

    cancelButton.hidden = true;

}


// ========================================
// ADD OR UPDATE TRANSACTION
// ========================================

transactionForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;

    if (
        description === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !categories[type].includes(category)
    ) {

        showToast("Please enter valid transaction details.", "error");

        return;

    }

    const previousTransactions = transactions.slice();

    const isEditing = editingId !== null;

    if (isEditing) {

        transactions = transactions.map(function (transaction) {

            if (transaction.id === editingId) {

                return {
                    ...transaction,
                    description,
                    amount,
                    type,
                    category
                };

            }

            return transaction;

        });

    } else {

        const transaction = {

            id: crypto.randomUUID
                ? crypto.randomUUID()
                : Date.now() + "-" + Math.random(),

            description,
            amount,
            type,
            category,
            date: new Date().toISOString()

        };

        transactions.push(transaction);

    }

    if (!saveTransactions()) {

        transactions = previousTransactions;

        return;

    }

    refreshUI();
    resetForm();

    showToast(
        isEditing
            ? "Transaction updated successfully!"
            : "Transaction added successfully!"
    );

});


// ========================================
// CALCULATE FINANCIAL TOTALS
// ========================================

function calculateTotals() {

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function (transaction) {

        if (transaction.type === "income") {

            totalIncome += Math.round(transaction.amount * 100);

        } else {

            totalExpense += Math.round(transaction.amount * 100);

        }

    });

    return {

        totalIncome: totalIncome / 100,
        totalExpense: totalExpense / 100,
        totalBalance: (totalIncome - totalExpense) / 100

    };

}


// ========================================
// UPDATE DASHBOARD
// ========================================

function updateDashboard() {

    const totals = calculateTotals();

    balanceElement.textContent =
        formatCurrency(totals.totalBalance);

    incomeElement.textContent =
        formatCurrency(totals.totalIncome);

    expenseElement.textContent =
        formatCurrency(totals.totalExpense);

}


// ========================================
// DISPLAY TRANSACTIONS
// ========================================

function renderTransactions() {

    const searchText = searchInput.value.toLowerCase().trim();

    const selectedType = filterType.value;

    const filteredTransactions = transactions.filter(function (transaction) {

        const matchesSearch =

            transaction.description.toLowerCase().includes(searchText) ||

            transaction.category.toLowerCase().includes(searchText);

        const matchesType =

            selectedType === "all" ||

            transaction.type === selectedType;

        return matchesSearch && matchesType;

    });

    transactionList.innerHTML = "";

    emptyState.hidden = filteredTransactions.length > 0;

    document.querySelector(".table-container").hidden =
        filteredTransactions.length === 0;

    filteredTransactions
        .slice()
        .reverse()
        .forEach(function (transaction) {

            const row = document.createElement("tr");

            const isIncome = transaction.type === "income";


            // Transaction Name

            const nameCell = document.createElement("td");

            nameCell.dataset.label = "Transaction";
            nameCell.textContent = transaction.description;


            // Category

            const categoryCell = document.createElement("td");

            categoryCell.dataset.label = "Category";
            categoryCell.textContent = transaction.category;


            // Date

            const dateCell = document.createElement("td");

            dateCell.dataset.label = "Date";
            dateCell.textContent = formatDate(transaction.date);


            // Transaction Type

            const typeCell = document.createElement("td");

            typeCell.dataset.label = "Type";

            const badge = document.createElement("span");

            badge.className = isIncome

                ? "type-badge income-badge"

                : "type-badge expense-badge";

            badge.textContent = isIncome ? "Income" : "Expense";

            typeCell.appendChild(badge);


            // Amount

            const amountCell = document.createElement("td");

            amountCell.dataset.label = "Amount";

            amountCell.className = isIncome

                ? "income-amount"

                : "expense-amount";

            amountCell.textContent =

                (isIncome ? "+" : "-") +

                formatCurrency(transaction.amount);


            // Action Buttons

            const actionCell = document.createElement("td");

            const actionButtons = document.createElement("div");

            actionButtons.className = "action-buttons";


            // Edit Button

            const editButton = document.createElement("button");

            editButton.className = "edit-btn";

            editButton.innerHTML =
                '<i class="fa-solid fa-pen"></i> Edit';

            editButton.addEventListener("click", function () {

                editTransaction(transaction.id);

            });


            // Delete Button

            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-btn";

            deleteButton.innerHTML =
                '<i class="fa-solid fa-trash"></i> Delete';

            deleteButton.addEventListener("click", function () {

                deleteTransaction(transaction.id);

            });

            actionButtons.appendChild(editButton);
            actionButtons.appendChild(deleteButton);

            actionCell.appendChild(actionButtons);


            // Append All Cells

            row.appendChild(nameCell);
            row.appendChild(categoryCell);
            row.appendChild(dateCell);
            row.appendChild(typeCell);
            row.appendChild(amountCell);
            row.appendChild(actionCell);

            transactionList.appendChild(row);

        });

}


// ========================================
// EDIT TRANSACTION
// ========================================

function editTransaction(id) {

    const transaction = transactions.find(function (item) {

        return item.id === id;

    });

    if (!transaction) {

        return;

    }

    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;

    updateCategories(transaction.category);

    editingId = id;

    submitButton.innerHTML =
        '<i class="fa-solid fa-check"></i> Update Transaction';

    formTitle.innerHTML =
        '<i class="fa-solid fa-pen section-icon"></i> Edit Transaction';

    cancelButton.hidden = false;

    setActiveNav("#transactions");

    document.getElementById("transactions").scrollIntoView({

        behavior: "smooth"

    });

    descriptionInput.focus({

        preventScroll: true

    });

    showToast("You can now edit this transaction.", "info");

}


// ========================================
// CANCEL EDITING
// ========================================

cancelButton.addEventListener("click", function () {

    resetForm();

    showToast("Editing cancelled.", "info");

});


// ========================================
// DELETE TRANSACTION
// ========================================

function deleteTransaction(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) {

        return;

    }

    const previousTransactions = transactions.slice();

    transactions = transactions.filter(function (transaction) {

        return transaction.id !== id;

    });

    if (!saveTransactions()) {

        transactions = previousTransactions;

        return;

    }

    if (editingId === id) {

        resetForm();

    }

    refreshUI();

    showToast("Transaction deleted successfully!");

}


// ========================================
// FINANCIAL ANALYTICS
// ========================================

function updateCharts() {

    if (typeof Chart === "undefined") {

        console.warn("Chart.js could not be loaded.");

        return;

    }

    const totals = calculateTotals();

    const incomeCanvas =
        document.getElementById("incomeExpenseChart");

    const categoryCanvas =
        document.getElementById("expenseCategoryChart");

    if (!incomeCanvas || !categoryCanvas) {

        return;

    }

    Chart.defaults.font.family = "Inter, sans-serif";

    Chart.defaults.color = "#64748b";


    // Destroy Previous Charts

    if (incomeExpenseChart) {

        incomeExpenseChart.destroy();

    }

    if (expenseCategoryChart) {

        expenseCategoryChart.destroy();

    }


    // Income vs Expenses Chart

    incomeExpenseChart = new Chart(incomeCanvas, {

        type: "bar",

        data: {

            labels: ["Income", "Expenses"],

            datasets: [{

                label: "Amount",

                data: [
                    totals.totalIncome,
                    totals.totalExpense
                ],

                backgroundColor: [
                    "#10b981",
                    "#ef4444"
                ],

                borderRadius: 12,
                borderSkipped: false,
                maxBarThickness: 75

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    display: false

                },

                tooltip: {

                    callbacks: {

                        label: function (context) {

                            return formatCurrency(context.raw);

                        }

                    }

                }

            },

            scales: {

                y: {

                    beginAtZero: true,

                    grid: {

                        color: "#e2e8f0"

                    },

                    ticks: {

                        callback: function (value) {

                            return "₹" +
                                Number(value).toLocaleString("en-IN");

                        }

                    }

                },

                x: {

                    grid: {

                        display: false

                    }

                }

            }

        }

    });


    // Calculate Category Expenses

    const categoryTotals = Object.create(null);

    transactions.forEach(function (transaction) {

        if (transaction.type === "expense") {

            categoryTotals[transaction.category] =

                (categoryTotals[transaction.category] || 0) +

                Math.round(transaction.amount * 100);

        }

    });

    const categoryLabels = Object.keys(categoryTotals);

    const categoryValues = Object.values(categoryTotals).map(function (amount) {

        return amount / 100;

    });

    const hasExpenses = categoryValues.length > 0;

    const chartColors = [

        "#6366f1",
        "#14b8a6",
        "#f59e0b",
        "#ec4899",
        "#3b82f6",
        "#8b5cf6",
        "#f97316",
        "#84cc16",
        "#06b6d4",
        "#ef4444"

    ];


    // Expense Breakdown Chart

    expenseCategoryChart = new Chart(categoryCanvas, {

        type: "doughnut",

        data: {

            labels: hasExpenses

                ? categoryLabels

                : ["No Expenses"],

            datasets: [{

                data: hasExpenses

                    ? categoryValues

                    : [1],

                backgroundColor: hasExpenses

                    ? categoryLabels.map(function (_, index) {

                        return chartColors[index % chartColors.length];

                    })

                    : ["#e2e8f0"],

                borderWidth: 3,

                borderColor: "#ffffff",

                hoverOffset: 6

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            cutout: "70%",

            plugins: {

                legend: {

                    position: "bottom",

                    labels: {

                        usePointStyle: true,

                        padding: 15,

                        boxWidth: 10

                    }

                },

                tooltip: {

                    enabled: hasExpenses,

                    callbacks: {

                        label: function (context) {

                            return context.label + ": " +

                                formatCurrency(context.raw);

                        }

                    }

                }

            }

        }

    });

}


// ========================================
// ACTIVE SIDEBAR NAVIGATION
// ========================================

function setActiveNav(hash) {

    navLinks.forEach(function (link) {

        const isActive = link.getAttribute("href") === hash;

        link.classList.toggle("active", isActive);

        if (isActive) {

            link.setAttribute("aria-current", "location");

        } else {

            link.removeAttribute("aria-current");

        }

    });

}

navLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        setActiveNav(link.getAttribute("href"));

    });

});

window.addEventListener("hashchange", function () {

    setActiveNav(window.location.hash || "#dashboard");

});


// ========================================
// SEARCH AND FILTER
// ========================================

searchInput.addEventListener("input", renderTransactions);

filterType.addEventListener("change", renderTransactions);


// ========================================
// REFRESH COMPLETE UI
// ========================================

function refreshUI() {

    updateDashboard();

    renderTransactions();

    updateCharts();

}


// ========================================
// INITIALIZE APPLICATION
// ========================================

displayCurrentDate();

updateCategories();

setActiveNav(window.location.hash || "#dashboard");

refreshUI();
