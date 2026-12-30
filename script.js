const STORAGE_KEY = "jarvis_business_inventory_v1";

let inventory = [];

try {
const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
inventory = Array.isArray(saved) ? saved : [];
} catch {
inventory = [];
}

const money = value =>
"$" + Number(value).toFixed(2);

function saveData() {
localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
}

function updateDashboard() {
const available = inventory.filter(item => !item.sold);

const expectedProfit = available.reduce(
(total, item) => total + item.price - item.cost, 0
);

const salesRevenue = inventory
.filter(item => item.sold)
.reduce((total, item) => total + item.salePrice, 0);

const realizedProfit = inventory
.filter(item => item.sold)
.reduce((total, item) => total + item.salePrice - item.cost, 0);

document.getElementById("item-count").textContent =
available.length;

document.getElementById("expected-profit").textContent =
money(expectedProfit);

document.getElementById("sales-revenue").textContent =
money(salesRevenue);

document.getElementById("realized-profit").textContent =
money(realizedProfit);

document.getElementById("assistant-message").textContent =
available.length
? `You currently have ${available.length} items in inventory. Your estimated profit is ${money(expectedProfit)}.`
: "Your inventory system is ready. Add your first item to begin.";
}

function makeText(tag, text, className) {
const element = document.createElement(tag);
element.textContent = text;

if (className) {
element.className = className;
}

return element;
}

function renderInventory() {
const list = document.getElementById("inventory-list");
list.replaceChildren();

const available = inventory.filter(item => !item.sold);

if (!available.length) {
list.append(makeText("p", "No inventory items yet.", "empty"));
return;
}

available.forEach(item => {
const row = makeText("div", "", "item");
const details = document.createElement("div");

details.append(makeText("strong", item.name));
details.append(makeText(
"p",
`Cost: ${money(item.cost)} | Expected sale: ${money(item.price)}`
));
details.append(makeText(
"p",
`Potential profit: ${money(item.price - item.cost)}`
));

const actions = makeText("div", "", "item-actions");

const sellButton = makeText("button", "Mark sold", "small-btn");
sellButton.type = "button";
sellButton.addEventListener("click", () => sellItem(item.id));

const deleteButton = makeText("button", "Delete", "small-btn");
deleteButton.type = "button";
deleteButton.addEventListener("click", () => deleteItem(item.id));

actions.append(sellButton, deleteButton);
row.append(details, actions);
list.append(row);
});
}

function renderSales() {
const list = document.getElementById("sales-list");
list.replaceChildren();

const soldItems = inventory.filter(item => item.sold);

if (!soldItems.length) {
list.append(makeText("p", "No completed sales yet.", "empty"));
return;
}

soldItems.forEach(item => {
const row = makeText("div", "", "item");
const details = document.createElement("div");

details.append(makeText("strong", item.name));
details.append(makeText(
"p",
`Sold for ${money(item.salePrice)}`
));
details.append(makeText(
"p",
`Realized profit: ${money(item.salePrice - item.cost)}`
));

row.append(details);
list.append(row);
});
}

function refresh() {
saveData();
updateDashboard();
renderInventory();
renderSales();
}

document.getElementById("inventory-form")
.addEventListener("submit", event => {
event.preventDefault();

const name = document.getElementById("item-name")
.value.trim();

const cost = Number(
document.getElementById("item-cost").value
);

const price = Number(
document.getElementById("item-price").value
);

if (!name || !Number.isFinite(cost) ||
!Number.isFinite(price) || cost < 0 || price < 0) {
alert("Please enter a valid item name and prices.");
return;
}

inventory.push({
id: Date.now() + Math.random(),
name,
cost,
price,
sold: false,
salePrice: 0
});

event.target.reset();
refresh();

alert("Item successfully added to JARVIS inventory.");
});

function sellItem(id) {
const item = inventory.find(entry => entry.id === id);
if (!item) return;

const answer = prompt(
`What price did you actually sell ${item.name} for?`
);

if (answer === null || answer.trim() === "") return;

const salePrice = Number(answer);

if (!Number.isFinite(salePrice) || salePrice < 0) {
alert("Please enter a valid sale price.");
return;
}

item.sold = true;
item.salePrice = salePrice;

refresh();
}

function deleteItem(id) {
if (!confirm("Delete this inventory record?")) return;

inventory = inventory.filter(item => item.id !== id);
refresh();
}

// Navigation
document.querySelectorAll(".nav-btn").forEach(button => {
button.addEventListener("click", () => {
const page = button.dataset.page;

document.querySelectorAll(".page").forEach(section => {
section.classList.add("hidden");
});

document.getElementById(`${page}-page`)
.classList.remove("hidden");

document.querySelectorAll(".nav-btn").forEach(nav => {
nav.classList.remove("active");
});

button.classList.add("active");

document.getElementById("page-title").textContent =
page.charAt(0).toUpperCase() + page.slice(1);
});
});

// Live clock
function updateClock() {
document.getElementById("clock").textContent =
new Date().toLocaleString([], {
dateStyle: "medium",
timeStyle: "short"
});
}

updateClock();
setInterval(updateClock, 30000);

refresh();