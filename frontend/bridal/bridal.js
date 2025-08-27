const container = document.getElementById("product-container");

  document.addEventListener("DOMContentLoaded", () => {
    loadProductsByCategory("bridle suite"); 
    updateCartCount();
  });

  async function loadProductsByCategory(categoryName) {
    try {
      const res = await fetch(`${CONFIG.API_BASE_URL}/api/products`);
      const products = await res.json();

      const filtered = products.filter(
        p => p.category?.toLowerCase() === categoryName.toLowerCase()
      );

      if (filtered.length === 0) {
        container.innerHTML = `<p class="text-center">No ${categoryName} products found.</p>`;
        return;
      }

      container.innerHTML = filtered.map(product => `
        <div class="col-md-4 mb-4">
          <div class="card h-100 shadow-sm" style="border: none;" data-name="${product.name.toLowerCase()}">
            <img 
              src="${product.images?.[0] ? `${CONFIG.API_BASE_URL}${product.images[0]}` : 'https://dummyimage.com/200x400/ccc/000&text=No+Image'}" 
              class="card-img-top img-fluid"
              alt="${product.name}" 
              style="cursor:pointer"
              onclick="openProductPreview('${product._id}')"
              onerror="this.src='https://dummyimage.com/200x400/ccc/000&text=No+Image';" 
            />
            <div class="card-body text-center">
              <h5 class="card-title">${product.name}</h5>
              <p class="card-text">Rs. ${product.price}</p>
              <button class="btn btn-primary" onclick='addToCart(${JSON.stringify(product)})'>Add to Cart</button>
            </div>
          </div>
        </div>
      `).join("");

    } catch (err) {
     
      container.innerHTML = "<p class='text-danger text-center'>Error loading products.</p>";
    }
  }

  function openProductPreview(id) {
    window.location.href = `../preview/preview.html?id=${id}`;
  }

 function addToCart(product) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  
  const cartItem = {
    _id: product._id,
    name: product.name,
    price: product.price,
    images: product.images,
    quantity: 1,
    timestamp: Date.now(),
    cartItemId: Date.now() + Math.random()
  };
  cart.push(cartItem); 
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  showToast("Product added to cart");
}

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast align-items-center text-white bg-success border-0 position-fixed bottom-0 end-0 m-3";
    toast.role = "alert";
    toast.ariaLive = "assertive";
    toast.ariaAtomic = "true";
    toast.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    `;
    document.body.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }