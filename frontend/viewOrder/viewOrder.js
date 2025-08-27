document.addEventListener("DOMContentLoaded", () => {
  const loginTime = localStorage.getItem("adminLoginTime");
  if (!loginTime) return location.href = "../index/index.html";
  document.querySelector(".admin-menu")?.classList.remove("d-none");

  const mode = document.body.dataset.mode; // all | confirmed | pending
  fetch(`${CONFIG.API_BASE_URL}/api/orders`)

    .then(res => res.json())
    .then(data => {
      // Sort orders by most recent first
    data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (mode === "confirmed") {
  renderSummaryTable(data.filter(o => o.status === "Confirmed"), "Confirmed Orders");
} else if (mode === "pending") {
  renderSummaryTable(data.filter(o => o.status !== "Confirmed"), "Pending Orders");
} else {
  // Only show unconfirmed (pending) orders in "All Orders"
  const pendingOrders = data.filter(o => o.status !== "Confirmed");
  renderFullOrders(pendingOrders);
}

    })
    .catch(() => showError("Failed to load orders."));
});

function renderFullOrders(orders) {
  const container = document.getElementById("ordersList");
  if (!orders.length) {
    return container.innerHTML = `<p class="text-muted text-center">No orders found.</p>`;
  }

  container.innerHTML = orders.map(order => {
    const userName = order.userId?.name || order.shippingAddress?.name || 'Guest';
    const userPhone = order.userId?.phone || order.shippingAddress?.phone || 'N/A';
    const address = [
      order.shippingAddress?.addressLine1,
      order.shippingAddress?.city,
      order.shippingAddress?.country
    ].filter(Boolean).join(', ') || 'N/A';

    const isConfirmed = order.status === 'Confirmed';
    const statusClass = isConfirmed ? 'bg-success' : 'bg-warning text-dark';

    return `
      <div class="card my-4 shadow-sm">
       <div class="card-header d-flex justify-content-between align-items-center" style="background-color: #e9f2ff;">

          <div>
            <strong>${userName}</strong> | ${userPhone} | ${address}<br/>
            <span class="badge ${statusClass} mt-1">${order.status || 'Pending'}</span>
          </div>
          <div>
            ${!isConfirmed ? `<button class="btn btn-success btn-sm me-2" onclick="confirmOrder('${order._id}')"><i class="bi bi-check-circle"></i></button>` : ''}
            <button class="btn btn-danger btn-sm" onclick="deleteOrder('${order._id}')"> <i class="bi bi-trash3"></i></button>
          </div>
        </div>
        <div class="card-body p-0">
          <table class="table table-bordered mb-0">
            <thead class="table">
              <tr>
                <th>Image</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Status</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                 <td> <img src="${resolveImagePath(item.image)}" width="50"/></td>

                  <td>${item.name}</td>
                  <td>${item.quantity}</td>
                  <td>$${item.price}</td>
                  <td>${item.status || order.status}</td>
                  <td>$${(item.price * item.quantity).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="5" class="text-end fw-bold">Total</td>
                <td class="fw-bold">$${order.totalAmount.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    `;
  }).join('');
}

function renderSummaryTable(orders, title) {
  const list = document.getElementById("ordersList");
  if (!orders.length) {
    list.innerHTML = `<p class="text-muted text-center">No ${title.toLowerCase()} found.</p>`;
    return;
  }

  list.innerHTML = `
    <table class="table table-bordered bg-white">
      <thead style="background-color: #e9f2ff;" class="text-black">

        <tr><th>Order ID</th><th>Status</th><th>Total</th><th>Actions</th></tr>
      </thead>
      <tbody>
        ${orders.map(order => {
          const isConfirmed = order.status === "Confirmed";
          return `
            <tr>
              <td>${order._id}</td>
              <td>${order.status}</td>
              <td>$${order.totalAmount.toFixed(2)}</td>
              <td>
                <button class="btn btn-#e9f2ffbtn-sm me-2"  color: #000;" style="background-color: #fff; color: #000; border: 1px solid #ccc; padding: 2px 6px; font-size: 14px; width: 32px; height: 32px;"   onclick="viewOrderDetails('${order._id}')"><i class="bi bi-eye"></i></button>
                ${!isConfirmed ? `<button class="btn btn-success btn-sm me-2" onclick="confirmOrder('${order._id}')"><i class="bi bi-check-circle"></i></button>` : ""}
                <button class="btn btn-danger btn-sm" onclick="deleteOrder('${order._id}')"><i class="bi bi-trash3"></i></button>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

function confirmOrder(id) {
  fetch(`${CONFIG.API_BASE_URL}/api/orders/confirm/${id}`, {
  method: "PUT"
})

    .then(res => res.json())
    .then(() => {
      showToast("Order confirmed successfully!", "success");
      setTimeout(() => location.reload(), 1500);
    })
    .catch(() => showToast("Error confirming order.", "error"));
}


function deleteOrder(id) {
  if (!confirm("Delete this order?")) return;
 fetch(`${CONFIG.API_BASE_URL}/api/orders/${id}`, {
  method: "DELETE"
})

    .then(() => {
      showToast("Order deleted successfully.", "success");
      setTimeout(() => location.reload(), 1500);
    })
    .catch(() => showToast("Error deleting order.", "error"));
}


function logout() {
  localStorage.removeItem("adminLoginTime");
  location.href = "../index/index.html";
}

function showError(msg) {
  document.getElementById("ordersList").innerHTML = `<p class="text-danger text-center">${msg}</p>`;
}

function viewOrderDetails(orderId) {
 fetch(`${CONFIG.API_BASE_URL}/api/orders/${orderId}`)
    .then(res => res.json())
    .then(order => {
      const userName = order.userId?.name || order.shippingAddress?.name || 'Guest';
      const userPhone = order.userId?.phone || order.shippingAddress?.phone || 'N/A';
      const address = [
        order.shippingAddress?.addressLine1,
        order.shippingAddress?.city,
        order.shippingAddress?.country
      ].filter(Boolean).join(', ') || 'N/A';

      const isConfirmed = order.status === 'Confirmed';
      const statusClass = isConfirmed ? 'bg-success' : 'bg-warning text-dark';

      const bodyHtml = `
        <p><strong>Name:</strong> ${userName}</p>
        <p><strong>Phone:</strong> ${userPhone}</p>
        <p><strong>Address:</strong> ${address}</p>
        <p><strong>Status:</strong> <span class="badge ${statusClass}">${order.status}</span></p>

        <table class="table table-bordered">
          <thead class="table-light">
            <tr><th>Image</th><th>Product</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr>
          </thead>
          <tbody>
            ${order.items.map(item => `
              <tr>
             <td><img src="${resolveImagePath(item.image)}" width="50"/></td>

                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>$${item.price}</td>
                <td>$${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr><td colspan="4" class="text-end fw-bold">Total</td><td class="fw-bold">$${order.totalAmount.toFixed(2)}</td></tr>
          </tfoot>
        </table>
      `;

      document.getElementById("orderDetailsBody").innerHTML = bodyHtml;
      const modal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));
      modal.show();
    })
    .catch(() => showToast("Failed to load order details.", "error"));
} 

function showToast(message, type = 'success') {
  const container = document.getElementById("customToastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `custom-toast ${type}`;

  const icon = {
    success: "✔️",
    error: "❌",
    info: "ℹ️"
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

function resolveImagePath(imgPath) {
  if (!imgPath) return "https://dummyimage.com/60x60/ccc/000&text=No+Image";
  if (imgPath.startsWith("data:image")) return imgPath;
  if (imgPath.startsWith("http") || imgPath.startsWith("/")) return imgPath;
  if (imgPath.startsWith("uploads/")) return `../${imgPath}`;
  if (imgPath.startsWith("images/") || imgPath.startsWith("img/")) return `../${imgPath}`;
  return `../images/${imgPath}`;
}

