const API_URL = `${CONFIG.API_BASE_URL}/api/products`;


// Show toast notification
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `custom-toast ${type}`;
  toast.innerHTML = `
    <div class="toast-icon">
      <i class="bi ${type === 'success' ? 'bi-check' : 'bi-x'}"></i>
    </div>
    <div>${message}</div>`;
  document.getElementById('customToastContainer').appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// Load and render all products
async function loadProducts() {
  try {
    const res = await fetch(API_URL);
    const products = await res.json();
    
    renderProducts(products);
  } catch (err) {
    showToast('Failed to load products', 'error');
    console.error(err);
  }
}

function renderProducts(products) {
  const tbody = document.querySelector('#productTable tbody');
  tbody.innerHTML = '';
  products.forEach(product => {
    const row = document.createElement('tr');
    row.setAttribute('data-id', product._id);

   const imgUrl = product.images?.[0]
  ? `${CONFIG.API_BASE_URL}${product.images[0]}`
  : 'https://dummyimage.com/200x400/ccc/000&text=No+Image';

    row.innerHTML = `
      <td>${product.name}</td>
      <td>
        <img 
          src="${imgUrl}" 
          alt="${product.name}" 
          style="cursor:pointer; width: 70px; height: 70px; object-fit: cover;"
          onclick="openProductPreview('${product._id}')"
          onerror="this.src='https://dummyimage.com/200x400/ccc/000&text=No+Image';"
        />
      </td>
      <td>${product.price}</td>
      <td>${product.category}</td>
      <td>
        <button class="btn btn-sm btn-white me-1" style="background-color: #fff; color: #000; border: 1px solid #ccc;"  onclick="editProduct('${product._id}')">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteProduct('${product._id}')">
         <i class="bi bi-trash3"></i>
        </button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

// Image preview
function previewImage(event, previewId = 'preview') {
  const preview = document.getElementById(previewId);
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = () => {
      preview.src = reader.result;
      preview.classList.remove('d-none');
      preview.style.width = '150px';
      preview.style.height = '150px';
      preview.style.objectFit = 'cover';
    };
    reader.readAsDataURL(file);
  }
}

document.getElementById('imageUpload')?.addEventListener('change', e => previewImage(e, 'preview'));
document.getElementById('editImageUpload')?.addEventListener('change', e => previewImage(e, 'editPreview'));

// Submit new product
document.getElementById('productForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData();

  formData.append('name', form.name.value);
  formData.append('price', form.price.value);
  formData.append('category', form.category.value);

  if (form.imageUpload.files.length > 0) {
    formData.append('image', form.imageUpload.files[0]);
  }

  try {
  const res = await fetch(API_URL, {
    method: 'POST',
    body: formData
  });

  const result = await res.json(); 
  if (!res.ok) throw new Error(result.message || 'Failed to add product');

  showToast('Product added successfully');
  form.reset();
  document.getElementById('preview').classList.add('d-none');
  
  loadProducts();

} catch (err) {
  
  showToast('Error adding product', 'error');
}
});

// Edit product
async function editProduct(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    const product = await res.json();

    document.getElementById('editId').value = product._id;
    document.getElementById('editName').value = product.name;
    document.getElementById('editPrice').value = product.price;
    document.getElementById('editCategory').value = product.category;

    const preview = document.getElementById('editPreview');
    if (product.images?.[0]) {
     preview.src = `${CONFIG.API_BASE_URL}${product.images[0]}`;

      preview.classList.remove('d-none');
      preview.style.width = '80px';
      preview.style.height = '150px';
      preview.style.objectFit = 'cover';
      preview.onerror = () => {
        preview.src = 'https://dummyimage.com/150x150/ccc/000&text=No+Image';
      };
    } else {
      preview.classList.add('d-none');
    }

    const modal = new bootstrap.Modal(document.getElementById('editModal'));
    modal.show();
  } catch (err) {
    showToast('Error fetching product', 'error');
    console.error(err);
  }
}

// Submit edited product
document.getElementById('editForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;
  const id = form.editId.value;
  const formData = new FormData();

  formData.append('name', form.editName.value);
  formData.append('price', form.editPrice.value);
  formData.append('category', form.editCategory.value);

  if (form.editImageUpload.files.length > 0) {
    formData.append('image', form.editImageUpload.files[0]);
  }

  try {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    body: formData
  });

  const result = await res.json(); 
  if (!res.ok) throw new Error(result.message || 'Update failed');

  showToast('Product edited successfully');
  bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
   loadProducts()
} catch (err) {
 
  showToast('Error updating product', 'error');
}

});

// Delete product
async function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    document.querySelector(`tr[data-id="${id}"]`).remove();
    showToast('Product deleted');
  } catch (err) {
   
    showToast('Error deleting product', 'error');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const loginTime = localStorage.getItem("adminLoginTime");
  if (!loginTime) return location.href = "../index/index.html";

  document.querySelector(".admin-menu")?.classList.remove("d-none");
  loadProducts();
});


function logout() {
  localStorage.removeItem("adminLoginTime");
  location.href = "../index/index.html";
}


