







function getCartFromStorage() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCartToStorage(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartCount() {
  const cart = getCartFromStorage();
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countElement = document.getElementById("cart-count");
  if (countElement) countElement.textContent = totalCount;
}

function addToCart(product) {
  const cart = getCartFromStorage();
  const productId = product.productId || product._id || product.id || ("fallback-" + Date.now());
  const image = resolveImagePath(product.image || product.images?.[0] || "");
  const existing = cart.find(item => item.productId === productId);
  if (existing) {
    existing.quantity += (product.quantity || 1);
    showToast(`${product.name} quantity updated`, "success");
  } else {
    cart.push({
      productId: productId,
      name: product.name,
      price: product.price,
      image: image,
      quantity: product.quantity || 1
    });
    showToast(`${product.name} added to cart`, "success");
  }
  saveCartToStorage(cart);
  renderCartItems(); 
  updateCartCount();
  openCart();        
}

function renderCartItems() {
  const cartItemsEl = document.getElementById("cart-items");
  const cart = getCartFromStorage();
  cartItemsEl.innerHTML = "";
  cart.forEach((item, index) => {
    const cartItem = document.createElement("div");
    cartItem.className = "d-flex mb-4 pb-4 border-bottom";
    cartItem.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="me-3" style="width: 100px; height: 130px; object-fit: cover;" />
      <div class="flex-grow-1">
        <div class="fw-semibold text-uppercase">${item.name}</div>
        <div class="text-muted small mb-1">Small</div>
        <div class="mb-2 text-muted">Rs.${item.price.toLocaleString()}</div>
        <div class="d-flex align-items-center justify-content-between">
          <div class="border px-3 py-1 d-flex align-items-center gap-2">
            <button class="qty-btn" onclick="updateCartQty(${index}, -1)">–</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" onclick="updateCartQty(${index}, 1)">+</button>
          </div>
          <a href="#" class="text-decoration-underline small text-muted" onclick="removeCartItem(${index})">Remove</a>
        </div>
      </div>
    `;
    cartItemsEl.appendChild(cartItem);
  });

  updateCartTotal();
}

function updateCartQty(index, delta) {
  const cart = getCartFromStorage();
  if (!cart[index]) return;
  cart[index].quantity += delta;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
    showToast("Item removed from cart", "success");
  } else {
    showToast("Quantity updated");
  }
  saveCartToStorage(cart);
  renderCartItems();
  updateCartCount();
}

function removeCartItem(index) {
  const cart = getCartFromStorage();
  cart.splice(index, 1);
  saveCartToStorage(cart);
  renderCartItems();
  updateCartCount();
  showToast("Item removed from cart", "success");
}

function updateCartTotal() {
  const cart = getCartFromStorage();
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.querySelectorAll("#cart-total").forEach(el => {
    el.textContent = total;
  });
}

function showToast(message, type = 'success') {
  const container = document.getElementById("customToastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `custom-toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✔️' : '❌'}</span>
    <span class="toast-text">${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

function resolveImagePath(imgPath) {
  if (!imgPath) return '';
  if (imgPath.startsWith("data:image")) return imgPath;
  if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) return imgPath;

  const cleanPath = imgPath.replace(/^\/+/, '');
  const baseUrl = CONFIG?.API_BASE_URL || ""; // 

  if (cleanPath.startsWith("upload") || cleanPath.startsWith("uploads")) {
    return `${baseUrl.replace("/api", "")}/${cleanPath}`;
  }
  return `${baseUrl}/uploads/${cleanPath}`;
}

document.addEventListener("DOMContentLoaded", () => {
  renderCartItems();
  updateCartCount();
});

function openCart() {
  const cartPanel = document.getElementById("rightCartPanel");
  if (cartPanel) {
    renderCartItems(); 
    cartPanel.style.transform = "translateX(0%)";
  }
}

function closeCart() {
  const cartPanel = document.getElementById("rightCartPanel");
  if (cartPanel) {
    cartPanel.style.transform = "translateX(100%)";
  }
}