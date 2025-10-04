// ====================== SIGNUP ======================
const signupForm = document.getElementById("signupForm");

function signup(event) {
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!name || !email || !password) {
    alert("Please fill in all fields.");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];
  if (users.find(u => u.email === email)) {
    alert("Email already registered!");
    return;
  }

  const user = { name, email, password, plan: "", purchases: [] };
  users.push(user);
  localStorage.setItem("users", JSON.stringify(users));
  alert("Account created successfully!");
  signupForm.reset();
  window.location.href = "login.html";
}

if (signupForm) signupForm.addEventListener("submit", signup);

// ====================== LOGIN ======================
const loginForm = document.getElementById("loginForm");

function login(event) {
  event.preventDefault();
  const email = document.getElementById("lemail").value.trim();
  const password = document.getElementById("lpassword").value.trim();

  let users = JSON.parse(localStorage.getItem("users")) || [];
  let user = users.find(u => u.email === email && u.password === password);

  if (user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
    alert(`Welcome back, ${user.name}!`);
    loginForm.reset();
    window.location.href = "dashboard.html";
  } else {
    alert("Invalid email or password.");
  }
}

if (loginForm) loginForm.addEventListener("submit", login);

// ====================== DASHBOARD ======================
document.addEventListener("DOMContentLoaded", () => {
  const dashboardContent = document.getElementById("dashboardContent");
  if (!dashboardContent) return;

  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user) {
    alert("Please login first!");
    window.location.href = "login.html";
    return;
  }

  document.getElementById("userName").textContent = user.name;
  document.getElementById("userEmail").textContent = user.email;
  document.getElementById("userPlan").textContent = user.plan || "No plan selected";

  renderCart(); // Initialize cart on dashboard
});

// Logout
function logout() {
  localStorage.removeItem("currentUser");
  alert("You have been logged out.");
  window.location.href = "login.html";
}

// ====================== CART ======================
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function addToCart(item, price) {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user) {
    alert("Please login to add items to cart.");
    window.location.href = "login.html";
    return;
  }

  // Ensure price is a number
  price = Number(price);

  let existing = cart.find(c => c.item === item);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ item, price, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  alert(`${item} added to cart!`);
  renderCart();
}

function changeQuantity(item, delta) {
  let product = cart.find(c => c.item === item);
  if (!product) return;

  product.quantity += delta;
  if (product.quantity <= 0) {
    cart = cart.filter(c => c.item !== item);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

function clearCart() {
  if (confirm("Are you sure you want to clear the cart?")) {
    cart = [];
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
  }
}

function renderCart() {
  const cartTable = document.getElementById("cartTable");
  if (!cartTable) return;

  let tbody = cartTable.querySelector("tbody");
  tbody.innerHTML = "";

  let total = 0;

  cart.forEach(c => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${c.item}</td>
      <td>₹${c.price}</td>
      <td>
        <button onclick="changeQuantity('${c.item}', -1)">-</button>
        ${c.quantity}
        <button onclick="changeQuantity('${c.item}', 1)">+</button>
      </td>
      <td>₹${c.price * c.quantity}</td>
      <td><button onclick="changeQuantity('${c.item}', -c.quantity)">Remove</button></td>
    `;
    tbody.appendChild(row);
    total += c.price * c.quantity;
  });

  const totalEl = document.getElementById("total");
  if (totalEl) totalEl.textContent = "Total: ₹" + total;
}

// ====================== CHECKOUT ======================
function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  window.location.href = "payment.html";
}

// ====================== PAYMENT PAGE ======================
function renderPaymentPage() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const tbody = document.getElementById("paymentItems");
  const totalEl = document.getElementById("paymentTotal");

  if (!tbody || !totalEl) return;

  tbody.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    tbody.innerHTML = "<tr><td colspan='3'>Your cart is empty.</td></tr>";
  } else {
    cart.forEach(item => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${item.item}</td>
        <td>${item.quantity}</td>
        <td>₹${item.price * item.quantity}</td>
      `;
      tbody.appendChild(row);
      total += item.price * item.quantity;
    });
  }

  totalEl.textContent = "Total: ₹" + total;
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("paymentItems")) {
    renderPaymentPage();

    const confirmBtn = document.getElementById("confirmPaymentBtn");
    if (confirmBtn) {
      confirmBtn.addEventListener("click", () => {
        const user = JSON.parse(localStorage.getItem("currentUser"));
        if (user) {
          user.purchases = user.purchases.concat(cart);
          localStorage.setItem("currentUser", JSON.stringify(user));

          // Update users list
          let users = JSON.parse(localStorage.getItem("users")) || [];
          users = users.map(u => u.email === user.email ? user : u);
          localStorage.setItem("users", JSON.stringify(users));
        }

        alert("Thank you for your payment! Your order is confirmed.");
        cart = [];
        localStorage.setItem("cart", JSON.stringify(cart));
        renderPaymentPage();
        window.location.href = "index.html";
      });
    }
  }
});

// Initialize cart on page load
window.onload = function () {
  renderCart();
};
