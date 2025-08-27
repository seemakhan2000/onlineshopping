
const API_BASE_URL = CONFIG.API_BASE_URL;


function showLoginModal() {
  const modal = new bootstrap.Modal(document.getElementById("adminLoginModal"));
  modal.show();
}

function handleAdminLogin() {
  const username = document.getElementById("adminUsername").value;
  const password = document.getElementById("adminPassword").value;
  fetch(`${API_BASE_URL}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  })
    .then(async res => {
      const data = await res.json();
      if (res.ok && data.success) {
        bootstrap.Modal.getInstance(document.getElementById("adminLoginModal")).hide();
        localStorage.setItem("adminLoginTime", Date.now().toString());
        showToast("Login successful", "success");
        setTimeout(() => {
          window.location.href = "../addProduct/addProduct.html";
        }, 1500);
      } else {
        showToast("Login failed: " + data.message, "error");
      }
    })
    .catch(err => {
      showToast("Login error: " + err.message, "error");
    });
}

function logout() {
  localStorage.removeItem("adminLoginTime");
  showToast("Logged out successfully", "success");
  setTimeout(() => {
    window.location.href = "../index/index.html";
  }, 1000);
}
document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("dynamic-products");
  if (!container) return;

  loadCategories();
  updateCartCount();

  try {
    const res = await fetch(`${API_BASE_URL}/api/products`);
    const data = await res.json();

    if (!Array.isArray(data)) {
      container.innerHTML = `<div class="text-danger text-center">Failed to load products.</div>`;
      return;
    }

    container.innerHTML = data.map(product => `
      <div class="col-md-4 mb-4">
        <div class="card h-100 shadow-sm" data-name="${product.name.toLowerCase()}">
          <img 
            src="${product.images?.[0] ? `${API_BASE_URL}${product.images[0]}` : 'https://dummyimage.com/200x400/ccc/000&text=No+Image'}" 
            class="card-img-top img-fluid"
            alt="${product.name}" 
            style="cursor:pointer"
            onclick="openProductPreview('${product._id}')"
          />
          <div class="card-body">
            <h5 class="card-title">${product.name}</h5>
            <p class="card-text">Rs. ${product.price}</p>
          </div>
        </div>
      </div>
    `).join("");
  } catch (err) {
    container.innerHTML = `<div class="text-danger text-center">Error loading products.</div>`;
  }

  const loginTime = localStorage.getItem("adminLoginTime");
  const isLoggedIn = loginTime && (Date.now() - parseInt(loginTime)) < 10800000;

  document.querySelectorAll(".admin-only").forEach(el => el.classList.toggle("d-none", !isLoggedIn));
  document.querySelectorAll(".public-only").forEach(el => el.classList.toggle("d-none", isLoggedIn));
});

function addToCart(product) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const existingProduct = cart.find(item => item.productId === product._id);
  if (existingProduct) {
    existingProduct.quantity += 1;
    showToast(`${product.name} quantity updated`, "success");
  } else {
    cart.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || "",
      quantity: 1
    });
    showToast(`${product.name} added to cart`, "success");
  }
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countElement = document.getElementById("cart-count");
  if (countElement) countElement.textContent = totalCount;
}

function showToast(message, type = 'success') {
  const container = document.getElementById("customToastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `custom-toast ${type}`;
  toast.setAttribute("role", "alert");
  toast.setAttribute("aria-live", "assertive");

  const icon = {
    success: "✔️",
    error: "❌"
  }[type] || "";

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-text">${message}</span>
  `;

  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

async function loadCategories() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/categories`);
    const categories = await res.json();
    const categoryList = document.getElementById("category-list");
    categoryList.innerHTML = categories.map(cat => `
      <li><a class="dropdown-item" href="../category/category.html?name=${encodeURIComponent(cat.name)}">${cat.name}</a></li>
    `).join("");
  } catch (err) {
    console.error("Error loading categories:", err);
  }
}


function handleSearch(event) {
  if (event.key === "Enter") {
    triggerSearch();
  }
}

function triggerSearch() {
  const query = document.getElementById("searchInput").value.trim();
  if (!query) return;

  fetch(`${API_BASE_URL}/api/products/search?q=${encodeURIComponent(query)}`)
    .then(res => res.json())
    .then(displaySearchResults)
    .catch(err => console.error("Search error:", err));
}

function displaySearchResults(products) {
  const container = document.getElementById("dynamic-products");
  container.innerHTML = products.length === 0
    ? "<p class='text-center mt-4'>No products found.</p>"
    : products.map(product => `
      <div class="col-md-4 mb-4">
        <div class="card h-100 shadow-sm">
          <img 
            src="${product.images?.[0] ? `${API_BASE_URL}${product.images[0]}` : '../imges/default.jpg'}" 
            class="card-img-top"
            alt="${product.name}"
            onclick="openProductPreview('${product._id}')"
            onerror="this.src='https://dummyimage.com/400x400/ccc/000&text=No+Image';"
          />
          <div class="card-body">
            <h5 class="card-title">${product.name}</h5>
            <p class="card-text">Rs. ${product.price}</p>
          </div>
        </div>
      </div>
    `).join("");
}

function openProductPreview(productId) {
  window.location.href = `../preview/preview.html?id=${productId}`;
}
