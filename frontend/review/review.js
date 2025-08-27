
function getCurrentProductId() {
  const urlId = new URLSearchParams(window.location.search).get("id");
  if (urlId) return { type: "dynamic", id: urlId };
  const stored = localStorage.getItem("previewProduct");
  if (stored) {
    const product = JSON.parse(stored);
    const id = `static-${product.name.replace(/\s+/g, "-").toLowerCase()}`; 
    return { type: "static", id, product };
  }
  return { type: "none", id: null };
}

async function loadProductReviews() {
  const { type, id } = getCurrentProductId();
  const reviewList = document.getElementById("previewReviews");
  reviewList.innerHTML = "<li class='list-group-item text-muted'>Loading reviews...</li>";
  if (type === "none") {
    reviewList.innerHTML = "<li class='list-group-item text-danger'>Product not found.</li>";
    return;
  }
  try {
    const res = await fetch(`http://localhost:5000/api/reviews/product/${id}`);
    const reviews = await res.json();
    if (!Array.isArray(reviews) || reviews.length === 0) {
      reviewList.innerHTML = "<li class='list-group-item'>No reviews yet.</li>";
      return;
    }
    reviewList.innerHTML = "";
    reviews.forEach((review) => {
      const li = document.createElement("li");
      li.className = "list-group-item";
      li.innerHTML = `
        <strong>${review.user?.name || "Customer"}</strong><br/>
        <span>${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</span><br/>
        <span>${review.comment}</span><br/>
        <small class="text-muted">${new Date(review.createdAt).toLocaleDateString()}</small>
      `;
      reviewList.appendChild(li);
    });

  } catch (err) {
    reviewList.innerHTML = "<li class='list-group-item text-danger'>Failed to load reviews.</li>";
  }
}


async function submitReview(e) {
  e.preventDefault();

  const rating = parseInt(document.getElementById("previewRating").value);
  const comment = document.getElementById("previewComment").value.trim();
  const { type, id } = getCurrentProductId();

  if (!rating || !comment) {
    showToast("Rating and comment are required.", "error");
    return;
  }

  const userId = localStorage.getItem("userId") || "000000000000000000000000";
  const review = {
    productId: id,
    userId,
    rating,
    comment,
  };

  try {
    const res = await fetch("http://localhost:5000/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(review),
    });

    const data = await res.json();

    if (!res.ok) {
      showToast(data.message || "Failed to submit review.", "error");
    } else {
      showToast("Review submitted!", "success");
      e.target.reset();
      toggleReviewForm();
      loadProductReviews();
    }
  } catch (err) {
    showToast("Error submitting review.", "error");
  }
}

function toggleReviewForm() {
  const form = document.getElementById("previewReviewForm");
  if (form) form.classList.toggle("d-none");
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

document.addEventListener("DOMContentLoaded", loadProductReviews);
