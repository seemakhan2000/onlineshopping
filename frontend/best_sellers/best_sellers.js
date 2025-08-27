
  const container = document.getElementById("product-container");

  document.addEventListener("DOMContentLoaded", () => {
    loadProductsByCategory("best seller"); 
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
         <div class="position-relative">
  <img 
    src="${CONFIG.API_BASE_URL}${product.images?.[0]}"

    class="card-img-top img-fluid"
    alt="${product.name}" 
    style="cursor:pointer"
    onclick="openProductPreview('${product._id}')"
    onerror="this.src='https://dummyimage.com/200x400/ccc/000&text=No+Image';" 
  />
  <span class="badge bg-danger position-absolute top-0 start-0 m-2 px-2 py-1" style="font-size: 0.75rem;">30% OFF</span>
</div>

            <div class="card-body text-center">
              <h5 class="card-title">${product.name}</h5>
              <p class="card-text">Rs. ${product.price}</p>
             
            </div>
          </div>
        </div>
      `).join("");

    } catch (err) {
  
      container.innerHTML = "<p class='text-danger text-center'>Error loading products.</p>";
    }
  }

 function openProductPreview(id, name, image, price) {
  const product = {
    _id: id,
    name,
    images: [image],
    price
  };
  localStorage.setItem("previewProduct", JSON.stringify(product));
  
  window.location.href = `../preview/preview.html?id=${id}`;
}


