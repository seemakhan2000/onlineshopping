

  document.addEventListener("DOMContentLoaded", async () => {
    const urlParams = new URLSearchParams(window.location.search);
    let productId = urlParams.get("id");
    let product = null;

    if (productId) {
      try {
        const res = await fetch(`http://localhost:5000/api/products/${productId}`);
        if (!res.ok) throw new Error("Backend error");
        product = await res.json();
      } catch (err) {
        console.warn(" Backend not available. Using frontend data as fallback.");

   
const categoryNameFromPreview = document.getElementById("previewProductCategory").textContent;
const categoryName =
  product?.category ||                   
  product?.categoryId?.name ||           
  product?.categoryId ||                 
  categoryNameFromPreview || 
  "N/A";
document.getElementById("previewProductCategory").textContent = categoryName;
document.getElementById("previewProductCategory").textContent = categoryName;


product = {
_id: productId || "fallback-" + Date.now(),
  name: document.getElementById("previewProductName").textContent || "Unknown Product",
  price: parseFloat(document.getElementById("previewProductPrice").textContent) || 0,
  images: [document.getElementById("previewProductImage").src.replace("../", "")],
  sizes: [],
  categoryId: { name: categoryName }
};

if (!product.productId) {
  product.productId = product._id || ("fallback-" + Date.now());
}
      }
    }

    if (!product && !productId) {
      const stored = localStorage.getItem("previewProduct");
if (stored) {
  const parsed = JSON.parse(stored);
  product = {
    productId: product._id,   
    price: parsed.price,
    images: [parsed.image], 
    sizes: [],
    categoryId: { name: parsed.category || "Formals" },
  };
}

    }
    document.getElementById("previewProductName").textContent = product.name;
    document.getElementById("previewProductPrice").textContent = `Rs. ${product.price}`;
    document.getElementById("previewProductCategory").textContent = product.categoryId?.name || "N/A";

function resolveImagePath(imgPath) {
  if (!imgPath) return '';

  if (imgPath.startsWith('data:image')) {
    return imgPath; 
  }
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
    return imgPath; 
  }

  
  const cleanPath = imgPath.replace(/^\/+/, '');
  if (cleanPath.startsWith('upload') || cleanPath.startsWith('uploads')) {
    return `http://localhost:5000/${cleanPath}`;
  }
  return `http://localhost:5000/uploads/${cleanPath}`;
}

const mainImage = document.getElementById("previewProductImage");
const imgSrc = resolveImagePath(product.images?.[0]);
mainImage.src = imgSrc;
mainImage.onerror = () => {
  mainImage.src = "https://dummyimage.com/400x400/ccc/000&text=No+Image";
};

    const thumbs = document.getElementById("previewThumbnails");
thumbs.innerHTML = (product.images || []).map(img => {
  const resolved = resolveImagePath(img);  
  return `
     <img 
  src="http://localhost:5000${product.images?.[0]}" 
  class="card-img-top img-fluid"
  alt="${product.name}" 
  style="cursor:pointer  width: 60px;"
  onclick="openProductPreview('${product._id}')"
  onerror="this.src='https://dummyimage.com/200x400/ccc/000&text=No+Image';" 
/>
  `;
}).join("");
    const sizeOptions = document.getElementById("sizeOptions");
    sizeOptions.innerHTML = (product.sizes || []).map(size =>
      `<button class="btn btn-sm btn-outline-dark">${size}</button>`
    ).join("");

    
    const addToCartBtn = document.getElementById("previewAddToCartBtn");
    addToCartBtn.addEventListener("click", () => {
      const qtyInput = document.getElementById("previewQty");
      const qty = parseInt(qtyInput?.value || "1");
      const productToCart = {
  productId: product._id,
  name: product.name,
  price: product.price,
  quantity: qty,
  image: resolveImagePath(product.images?.[0] || ""),
};
      addToCart(productToCart);
      console.log("🛒 Added to cart:", productToCart);
      openCart();
    });
    if (typeof loadProductReviews === "function") {
      await loadProductReviews(product._id);
    }
  });

  
  async function submitReview(e) {
    e.preventDefault();
    const productId = new URLSearchParams(window.location.search).get("id");
    const rating = parseInt(document.getElementById("previewRating").value);
    const comment = document.getElementById("previewComment").value.trim();
    const userId = localStorage.getItem("userId") || "000000000000000000000000";

    if (!productId || !rating || !comment) {
      showToast("Missing required review fields.", "error");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, userId, rating, comment }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || "Failed to submit review.", "error");
      } else {
        showToast("Review submitted successfully!", "success");
        e.target.reset();
        loadReviews(productId);
      }
    } catch (err) {
      showToast("Error submitting review.", "error");
    }
  }

  let currentNote = "";
  let isEditing = false;

  function toggleOrderNote() {
    const section = document.getElementById('order-note-section');
    const toggleText = document.getElementById('order-note-toggle');
    const textarea = document.getElementById('order-note-text');

    if (!isEditing) {
      section.style.display = 'block';
      textarea.value = currentNote;
      toggleText.innerText = 'Save Order Note';
      isEditing = true;
    } else {
      saveOrderNote();
    }
  }

  function saveOrderNote() {
    const note = document.getElementById('order-note-text').value.trim();
    const section = document.getElementById('order-note-section');
    const toggleText = document.getElementById('order-note-toggle');

    if (note) {
      currentNote = note;
      section.style.display = 'none';
      toggleText.innerText = 'Edit Order Note';
      isEditing = false;
    } else {
      alert('Please write a note before saving.');
    }
  }

function showToast(message, type = 'success') {
  const container = document.getElementById("customToastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `custom-toast ${type}`;

  const icon = {
    success: "✔️",
    error: "❌",
    
  }[type] || "";

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="flex-grow-1">${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 4000);
}


function toggleReviewForm() {
  const form = document.getElementById("previewReviewForm");
  if (form) {
    form.classList.toggle("d-none");
  }
}

function submitReview(event) {
  event.preventDefault();

  const rating = document.getElementById("previewRating").value;
  const comment = document.getElementById("previewComment").value;

  const reviewList = document.getElementById("previewReviews");
  const li = document.createElement("li");
  li.className = "list-group-item";
  li.innerHTML = `
    <strong>Customer</strong><br/>
    <span>${"★".repeat(rating)}${"☆".repeat(5 - rating)}</span><br/>
    <span>${comment}</span><br/>
    <small class="text-muted">${new Date().toLocaleDateString()}</small>
  `;
  reviewList.appendChild(li);

  document.getElementById("previewReviewForm").reset();
  document.getElementById("previewReviewForm").classList.add("d-none");
}


function handleAddToCart() {
  const previewProduct = JSON.parse(localStorage.getItem("previewProduct"));
  if (!previewProduct) return;
 const productToAdd = {
  productId: product._id,
  name: product.name,
  price: product.price,
  quantity: qty,
  image: resolveImagePath(product.images?.[0] || ""),
};
  addToCart(productToAdd);
}

 function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countElement = document.getElementById("cart-count");
  if (countElement) {
    countElement.textContent = totalCount;
  }
}

window.onload = function () {
  renderCartItems();
  updateCartCount(); 
}

