
   const cart = JSON.parse(localStorage.getItem("cart")) || [];
    function renderCartItems() {
      const container = document.getElementById("cart-items");
      const totalElement = document.getElementById("total");
      const subtotalElem = document.getElementById("subtotal");

      let total = 0;

      container.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        return `
          <div class="cart-item">
            <div class="cart-item-left">
              <img src="${item.image}" alt="${item.name}" />
              <div class="cart-item-info">
                <strong>${item.name}</strong>
               <div class="details">${item.size || 'Small'} | Quantity: ${item.quantity}</div>

              </div>
            </div>
            <div class="cart-item-price">Rs ${itemTotal.toLocaleString()}</div>
          </div>
        `;
      }).join("");

      totalElement.textContent = `Rs ${total.toLocaleString()}`;
      subtotalElem.textContent = `Rs ${total.toLocaleString()}`;
    }

    window.onload = renderCartItems;
  

  async function submitOrder() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  const firstName = document.querySelector('.checkout-left input[placeholder="First name"]').value.trim();
  const lastName = document.querySelector('.checkout-left input[placeholder="Last name"]').value.trim();
  const address = document.querySelector('.checkout-left input[placeholder="Address"]').value.trim();
  const city = document.querySelector('.checkout-left input[placeholder="City"]').value.trim();
  const zip = document.querySelector('.checkout-left input[placeholder="Postal code (optional)"]').value.trim();
  const country = document.querySelector('.checkout-left select').value;
  const phone = document.querySelector('.checkout-left input[placeholder="Phone"]').value.trim();
  const paymentMethod = document.querySelector('input[name="payment"]:checked')?.labels[0].textContent.trim() || "Cash on Delivery";

  if (!firstName || !address || !city || !phone || cart.length === 0) {
    showToast("Please fill all fields and ensure cart is not empty.", "error");
    return;
  }

  const shippingAddress = {
    name: `${firstName} ${lastName}`,
    phone,
    street: address,
    city,
    zip,
    country
  };

  let billingAddress = {
    name: `${firstName} ${lastName}`,
    phone,
    addressLine1: address,
    addressLine2: '',
    city,
    postalCode: zip,
    country
  };

  if (document.getElementById("billing-form").style.display !== "none") {
    const billingFirstName = document.querySelector('#billing-form input[placeholder="First name"]').value.trim();
    const billingLastName = document.querySelector('#billing-form input[placeholder="Last name"]').value.trim();
    const billingAddressLine = document.querySelector('#billing-form input[placeholder="Address"]').value.trim();
    const billingCity = document.querySelector('#billing-form input[placeholder="City"]').value.trim();
    const billingPostalCode = document.querySelector('#billing-form input[placeholder="Postal code (optional)"]').value.trim();
    const billingPhone = document.querySelector('#billing-form input[placeholder="Phone (optional)"]').value.trim();

    billingAddress = {
      name: `${billingFirstName} ${billingLastName}`,
      phone: billingPhone || '',
      addressLine1: billingAddressLine,
      addressLine2: '',
      city: billingCity,
      postalCode: billingPostalCode,
      country
    };
  }

  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const orderData = {
    userId: null,
    items: cart.map(item => ({
      productId: item._id || item.id,
      name: item.name,
 image: item.image,
      price: item.price,
      quantity: item.quantity
    })),
    shippingAddress,
    billingAddress,
    totalAmount,
    paymentMethod
  };

  try {
  const response = await fetch('http://localhost:5000/api/payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData),
  });
  const text = await response.text(); 

  if (!response.ok) {
    showToast('Order failed: ' + text, 'error');
    return;
  }

  const result = JSON.parse(text); 
  showToast('Order placed successfully!', 'success');
 localStorage.removeItem("cart");

  window.location.href = 'thank-you.html';

} catch (err) {

  showToast("An error occurred while placing the order.", 'error');
}
  }


  document.addEventListener("DOMContentLoaded", function () {
    const sameRadio = document.getElementById("same");
    const differentRadio = document.getElementById("different");
    const billingForm = document.getElementById("billing-form");

    sameRadio.addEventListener("change", function () {
      if (this.checked) {
        billingForm.style.display = "none";
      }
    });

    differentRadio.addEventListener("change", function () {
      if (this.checked) {
        billingForm.style.display = "block";
      }
    });
  });

   document.addEventListener("DOMContentLoaded", function () {
    const bankRadio = document.getElementById("bank");
    const bankDetails = document.getElementById("bank-details");

    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    
    paymentRadios.forEach(radio => {
      radio.addEventListener("change", function () {
        if (bankRadio.checked) {
          bankDetails.style.display = "block";
        } else {
          bankDetails.style.display = "none";
        }
      });
    });
  });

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





function resolveImagePath(imgPath) {
  if (!imgPath) return '';
  if (imgPath.startsWith("data:image")) return imgPath;
  if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) return imgPath;

  const cleanPath = imgPath.replace(/^\/+/, '');
  const baseUrl = window.CONFIG?.API_BASE_URL || "http://localhost:5000";

  if (cleanPath.startsWith("upload") || cleanPath.startsWith("uploads")) {
    return `${baseUrl.replace("/api", "")}/${cleanPath}`;
  }

  return `${baseUrl}/uploads/${cleanPath}`;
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
function openCheckout() {
  window.location.href = '../checkoutpagelayout/checkoutpagelayout.html';
}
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







