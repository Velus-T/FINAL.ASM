// ==================== BIẾN TOÀN CỤC ====================
let currentUser = null;
let cart = [];

// ==================== KHỞI TẠO ====================
document.addEventListener("DOMContentLoaded", async function () {
  console.log("DOM loaded - bắt đầu khởi tạo");

  await checkSession();
  await loadCartFromDB();
  toggleAdminMenu();

  let path = window.location.pathname.split("/").pop();
  console.log("Trang hiện tại:", path);

  if (path === "homepage.html" || path === "") {
    loadProductsFromAPI();
    displayCategories();
    attachCartEvents();
  } else if (path === "category.html") {
    loadCategoryFromAPI();
  } else if (path === "cart.html") {
    showCart();
  } else if (path === "profile.html") {
    // Profile tự xử lý
  } else if (path === "admin.html") {
    checkAdminAndLoad();
  } else if (path === "sale.html") {
    loadSaleProducts();
  } else if (path === "checkout.html") {
    if (!currentUser) {
      alert("Vui lòng đăng nhập để thanh toán");
      window.location.href = "index.html";
    } else {
      document.getElementById("fullName").value = currentUser.name || "";
      document.getElementById("phone").value = currentUser.phone || "";
      document.getElementById("email").value = currentUser.email || "";
    }
  } else if (path === "order-success.html") {
    loadOrderSuccess();
  }

  let categorySelect = document.getElementById("pCategory");
  if (categorySelect) {
    categorySelect.addEventListener("change", function () {
      loadSubcategories(this.value);
    });
  }

  attachCartEvents();
});

// ==================== KIỂM TRA SESSION ====================
async function checkSession() {
  // LẤY NGAY TỪ LOCALSTORAGE ĐỂ HIỆN GIAO DIỆN TRƯỚC
  const savedUser = localStorage.getItem("currentUser");
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
  }

  try {
    let res = await fetch("api/check_session.php");
    let data = await res.json();
    if (data.logged_in) {
      currentUser = data.user;
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
    } else {
      // Nếu server báo chưa login thì mới xóa
      currentUser = null;
      localStorage.removeItem("currentUser");
    }
  } catch (e) {
    console.error("Lỗi xác thực session:", e);
  }
}

// ==================== ẨN/HIỆN MENU ADMIN ====================
function toggleAdminMenu() {
  const adminMenu = document.getElementById("adminMenu");
  if (!adminMenu) return;

  if (currentUser && currentUser.role === "admin") {
    adminMenu.style.display = "block";
    console.log("Hiện menu admin");
  } else {
    adminMenu.style.display = "none";
    console.log("Ẩn menu admin");
  }
}

// ==================== LẤY GIỎ HÀNG TỪ DB ====================
async function loadCartFromDB() {
  if (!currentUser) {
    cart = [];
    return;
  }

  try {
    let res = await fetch("api/cart.php?action=get");
    let data = await res.json();
    if (data.success && data.cart) {
      cart = data.cart;
      localStorage.setItem("cart", JSON.stringify(cart));
      console.log("Đã load giỏ hàng, số lượng:", cart.length);
    }
  } catch (e) {
    console.error("Lỗi tải giỏ hàng:", e);
  }
}

// ==================== ĐĂNG NHẬP ====================
async function handleLogin() {
  let email = document.getElementById("loginEmail").value;
  let pass = document.getElementById("loginPass").value;

  if (!email || !pass) {
    alert("Vui lòng nhập email và mật khẩu");
    return;
  }

  try {
    let res = await fetch("api/login.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pass }),
    });

    let data = await res.json();

    if (data.success && data.user) {
      currentUser = data.user;
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      await loadCartFromDB();
      toggleAdminMenu();
      alert("Đăng nhập thành công!");
      window.location.href = "homepage.html";
    } else {
      alert("Sai email hoặc mật khẩu!");
    }
  } catch (e) {
    console.error("Lỗi đăng nhập:", e);
    alert("Lỗi kết nối đến server!");
  }
}

// ==================== ĐĂNG KÝ ====================
async function handleRegister() {
  let name = document.getElementById("regName").value;
  let email = document.getElementById("regEmail").value;
  let phone = document.getElementById("regPhone").value;
  let pass = document.getElementById("regPass").value;

  if (!name || !email || !phone || !pass) {
    alert("Vui lòng điền đầy đủ thông tin");
    return;
  }

  if (pass.length < 6) {
    alert("Mật khẩu phải có ít nhất 6 ký tự");
    return;
  }

  try {
    let res = await fetch("api/register.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, password: pass }),
    });

    let data = await res.json();

    if (data.success) {
      currentUser = data.user;
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      alert("Đăng ký thành công!");
      window.location.href = "homepage.html";
    } else {
      alert(data.message || "Đăng ký thất bại!");
    }
  } catch (e) {
    console.error("Lỗi đăng ký:", e);
    alert("Lỗi kết nối đến server!");
  }
}

function showTab(tab) {
  let loginForm = document.getElementById("loginForm");
  let registerForm = document.getElementById("registerForm");
  let tabs = document.querySelectorAll(".auth-tab");

  if (tab === "login") {
    if (loginForm) loginForm.classList.add("active");
    if (registerForm) registerForm.classList.remove("active");
    if (tabs[0]) tabs[0].classList.add("active");
    if (tabs[1]) tabs[1].classList.remove("active");
  } else {
    if (loginForm) loginForm.classList.remove("active");
    if (registerForm) registerForm.classList.add("active");
    if (tabs[0]) tabs[0].classList.remove("active");
    if (tabs[1]) tabs[1].classList.add("active");
  }
}

// ==================== ĐĂNG XUẤT ====================
async function handleLogout() {
  await fetch("api/logout.php");
  localStorage.removeItem("currentUser");
  localStorage.removeItem("cart");
  currentUser = null;
  cart = [];
  toggleAdminMenu();
  alert("Đã đăng xuất!");
  window.location.href = "index.html";
}

window.logout = handleLogout;
window.handleLogout = handleLogout;

// ==================== THÊM VÀO GIỎ HÀNG ====================
async function addToCart(id, name, price, image = null) {
  console.log("addToCart được gọi");
  console.log("currentUser hiện tại:", currentUser);

  // Kiểm tra đăng nhập - gọi API để chắc chắn
  let isLoggedIn = false;
  let userId = null;

  try {
    let res = await fetch("api/check_session.php");
    let data = await res.json();
    console.log("Kết quả check_session:", data);

    if (data.logged_in && data.user) {
      isLoggedIn = true;
      currentUser = data.user;
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      console.log("Đã đăng nhập, role:", currentUser.role);
    }
  } catch (e) {
    console.error("Lỗi kiểm tra session:", e);
  }

  // Nếu vẫn chưa có, thử lấy từ localStorage
  if (!isLoggedIn) {
    let localUser = localStorage.getItem("currentUser");
    if (localUser) {
      currentUser = JSON.parse(localUser);
      isLoggedIn = true;
      console.log("Lấy từ localStorage:", currentUser);
    }
  }

  // Nếu chưa đăng nhập, hiện modal
  if (!isLoggedIn || !currentUser) {
    console.log("Chưa đăng nhập, hiện modal yêu cầu đăng nhập");
    let loginModal = document.getElementById("loginModal");
    if (loginModal) {
      loginModal.style.display = "block";
    } else {
      alert("Vui lòng đăng nhập để mua hàng");
      window.location.href = "index.html";
    }
    return;
  }

  console.log("Đang thêm sản phẩm:", id, name, price);

  try {
    let res = await fetch("api/cart.php?action=add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: id, quantity: 1 }),
    });

    let data = await res.json();
    console.log("Kết quả thêm vào giỏ:", data);

    if (data.success) {
      await loadCartFromDB();
      alert("Đã thêm vào giỏ hàng!");
      if (window.location.pathname.includes("cart.html")) {
        showCart();
      }
    } else {
      alert(data.message || "Thêm vào giỏ thất bại");
    }
  } catch (e) {
    console.error("Lỗi thêm vào giỏ:", e);
    alert("Lỗi kết nối!");
  }
}

// ==================== CẬP NHẬT SỐ LƯỢNG ====================
async function updateCartQuantity(productId, newQuantity) {
  if (!currentUser) return;
  if (newQuantity < 0) return;

  try {
    let res = await fetch("api/cart.php?action=update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId, quantity: newQuantity }),
    });

    let data = await res.json();

    if (data.success) {
      await loadCartFromDB();
      showCart();
    }
  } catch (e) {
    console.error("Lỗi cập nhật giỏ:", e);
  }
}

async function removeCartItem(productId) {
  if (!currentUser) return;
  if (confirm("Xóa sản phẩm này khỏi giỏ hàng?")) {
    await updateCartQuantity(productId, 0);
  }
}

// ==================== HIỂN THỊ GIỎ HÀNG ====================
function showCart() {
  let itemsDiv = document.getElementById("cartItems");
  let summaryDiv = document.getElementById("cartSummary");

  if (!itemsDiv) return;

  if (!currentUser) {
    itemsDiv.innerHTML =
      '<p class="empty-cart">Vui lòng đăng nhập để xem giỏ hàng</p>';
    if (summaryDiv) summaryDiv.innerHTML = "";
    return;
  }

  if (cart.length === 0) {
    itemsDiv.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Giỏ hàng trống</p>
                <a href="homepage.html" class="btn">Mua sắm ngay</a>
            </div>
        `;
    if (summaryDiv) summaryDiv.innerHTML = "";
    return;
  }

  let subtotal = 0;
  itemsDiv.innerHTML = cart
    .map((item) => {
      let itemTotal = item.price * item.quantity;
      subtotal += itemTotal;
      return `
                <div class="cart-item">
                    <div class="cart-item-image">
                        <img src="${item.image && item.image.trim() !== "" ? item.image : "img/no-image.jpg"}" 
                             alt="${item.name}" 
                             onerror="this.src='img/no-image.jpg'">
                    </div>
                    <div class="cart-item-info">
                        <h3>${item.name}</h3>
                        <p class="cart-item-price">${item.price.toLocaleString()}đ</p>
                        <div class="cart-item-quantity">
                            <button onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
                            <button class="cart-item-remove" onclick="removeCartItem(${item.id})">Xóa</button>
                        </div>
                    </div>
                    <div class="cart-item-total">
                        ${itemTotal.toLocaleString()}đ
                    </div>
                </div>
            `;
    })
    .join("");

  let shipping = subtotal > 500000 ? 0 : 30000;
  let total = subtotal + shipping;

  if (summaryDiv) {
    summaryDiv.innerHTML = `
            <div class="cart-summary">
                <h3>Tóm tắt đơn hàng</h3>
                <div class="summary-row">
                    <span>Tạm tính:</span>
                    <span>${subtotal.toLocaleString()}đ</span>
                </div>
                <div class="summary-row">
                    <span>Phí vận chuyển:</span>
                    <span>${shipping === 0 ? "Miễn phí" : shipping.toLocaleString() + "đ"}</span>
                </div>
                <div class="summary-row total">
                    <span>Tổng cộng:</span>
                    <span>${total.toLocaleString()}đ</span>
                </div>
                <button class="checkout-btn" onclick="goToCheckout()">
                    <i class="fas fa-credit-card"></i> Tiến hành thanh toán
                </button>
            </div>
        `;
  }
}

function goToCheckout() {
  if (cart.length === 0) {
    alert("Giỏ hàng trống!");
    return;
  }
  window.location.href = "checkout.html";
}

// ==================== CÁC HÀM KHÁC ====================
function attachCartEvents() {
  document.querySelectorAll(".add-cart").forEach((btn) => {
    btn.onclick = function (e) {
      e.stopPropagation();
      let id = this.getAttribute("data-id");
      let name = this.getAttribute("data-name");
      let price = parseInt(this.getAttribute("data-price"));
      let image = this.getAttribute("data-image");
      addToCart(id, name, price, image);
    };
  });
}

function getProductImage(imageUrl, name, category) {
  if (imageUrl && imageUrl.trim() !== "") {
    return imageUrl;
  }
  return "img/no-image.jpg";
}

function displayCategories() {
  let grid = document.getElementById("categoryGrid");
  if (!grid) return;

  const categories = [
    { name: "Nam", slug: "nam", image: "img/6.jpg" },
    { name: "Nữ", slug: "nu", image: "img/dam-du-tiec.jpg" },
    { name: "Trẻ em", slug: "tre-em", image: "img/be-trai.jpg" },
    { name: "Phụ kiện", slug: "phu-kien", image: "img/tui-xach.jpg" },
  ];

  grid.innerHTML = categories
    .map(
      (cat) => `
            <div class="category-card" onclick="location.href='category.html?cat=${cat.slug}'">
                <img src="${cat.image}" alt="${cat.name}" onerror="this.src='https://picsum.photos/id/20/400/300'">
                <div class="category-overlay"><h3>${cat.name}</h3></div>
            </div>
        `,
    )
    .join("");
}

async function loadProductsFromAPI() {
  try {
    let res = await fetch("api/get_products.php");
    let data = await res.json();
    let grid = document.getElementById("productGrid");
    if (!grid) return;

    if (data.success && data.products && data.products.length > 0) {
      grid.innerHTML = data.products
        .slice(0, 8)
        .map(
          (p) => `
                    <div class="product-card" data-category="${p.category}" onclick="viewProduct(${p.id})">
                        <div class="product-image">
                            <img src="${getProductImage(p.image, p.name, p.category)}" 
                                 onerror="this.src='img/no-image.jpg'">
                        </div>
                        <div class="product-info">
                            <h3>${p.name}</h3>
                            <p class="price">
                                ${p.price.toLocaleString()}đ 
                                ${p.old_price ? `<s>${p.old_price.toLocaleString()}đ</s>` : ""}
                            </p>
                            <button class="add-cart" data-id="${p.id}" data-name="${p.name}" data-price="${p.price}" data-image="${p.image || ""}">
                                Thêm vào giỏ
                            </button>
                        </div>
                    </div>
                `,
        )
        .join("");
    } else {
      grid.innerHTML =
        '<p style="text-align:center; padding:2rem;">Chưa có sản phẩm nào.</p>';
    }
    attachCartEvents();
  } catch (e) {
    console.error("Lỗi tải sản phẩm:", e);
  }
}

async function loadCategoryFromAPI() {
  let url = new URLSearchParams(window.location.search);
  let cat = url.get("cat");
  let sub = url.get("sub");

  try {
    let apiUrl = "api/get_products.php";
    if (cat && sub) {
      apiUrl += `?cat=${cat}&sub=${sub}`;
    } else if (cat) {
      apiUrl += `?cat=${cat}`;
    }

    let res = await fetch(apiUrl);
    let data = await res.json();

    let parentNames = {
      nam: "Nam",
      nu: "Nữ",
      "tre-em": "Trẻ em",
      "phu-kien": "Phụ kiện",
    };

    let title = cat && parentNames[cat] ? parentNames[cat] : "Sản phẩm";

    let titleEl = document.getElementById("catTitle");
    let nameEl = document.getElementById("catName");
    if (titleEl) titleEl.innerText = title;
    if (nameEl) nameEl.innerText = title;

    let grid = document.getElementById("catProducts");
    if (grid) {
      if (data.success && data.products && data.products.length > 0) {
        grid.innerHTML = data.products
          .map(
            (p) => `
                        <div class="product-card" onclick="viewProduct(${p.id})">
                            <div class="product-image">
                                <img src="${getProductImage(p.image, p.name, p.category)}" 
                                     onerror="this.src='img/no-image.jpg'">
                            </div>
                            <div class="product-info">
                                <h3>${p.name}</h3>
                                <p class="price">${p.price.toLocaleString()}đ ${p.old_price ? `<s>${p.old_price.toLocaleString()}đ</s>` : ""}</p>
                                <button class="add-cart" data-id="${p.id}" data-name="${p.name}" data-price="${p.price}" data-image="${p.image || ""}">Thêm vào giỏ</button>
                            </div>
                        </div>
                    `,
          )
          .join("");
      } else {
        grid.innerHTML =
          '<p style="text-align:center; padding:2rem;">Không có sản phẩm trong danh mục này</p>';
      }
      attachCartEvents();
    }
  } catch (e) {
    console.error("Lỗi tải danh mục:", e);
  }
}

async function loadSaleProducts() {
  try {
    let res = await fetch("api/get_products.php?sale=1");
    let data = await res.json();
    let grid = document.getElementById("saleProductsGrid");

    if (grid) {
      if (data.success && data.products && data.products.length > 0) {
        grid.innerHTML = data.products
          .map(
            (p) => `
                <div class="product-card">
                    <div class="product-image" onclick="viewProduct(${p.id})">
                        <img src="${getProductImage(p.image, p.name, p.category)}" onerror="this.src='img/no-image.jpg'">
                    </div>
                    <div class="product-info">
                        <h3>${p.name}</h3>
                        <p class="price">${p.price.toLocaleString()}đ <s>${p.old_price ? p.old_price.toLocaleString() + "đ" : ""}</s></p>
                        <button class="add-cart" 
                                data-id="${p.id}" 
                                data-name="${p.name}" 
                                data-price="${p.price}" 
                                data-image="${p.image || ""}">
                            Thêm vào giỏ
                        </button>
                    </div>
                </div>
            `,
          )
          .join("");

        // PHẢI GỌI LẠI HÀM NÀY SAU KHI RENDER XONG
        attachCartEvents();
      } else {
        grid.innerHTML = "<p>Chưa có sản phẩm giảm giá.</p>";
      }
    }
  } catch (e) {
    console.error("Lỗi tải sản phẩm sale:", e);
  }
}

function filterProducts(category) {
  let cards = document.querySelectorAll(".product-card");
  let btns = document.querySelectorAll(".filter-btn");

  btns.forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");

  if (category === "all") {
    cards.forEach((card) => (card.style.display = "block"));
  } else {
    cards.forEach((card) => {
      let cardCategory = card.getAttribute("data-category");
      card.style.display = cardCategory === category ? "block" : "none";
    });
  }
}

function viewProduct(id) {
  window.location.href = `product-detail.html?id=${id}`;
}

function toggleSearch() {
  let modal = document.getElementById("searchModal");
  if (modal) modal.style.display = "block";
}

function closeSearch() {
  let modal = document.getElementById("searchModal");
  if (modal) modal.style.display = "none";
}

function closeLoginModal() {
  let modal = document.getElementById("loginModal");
  if (modal) modal.style.display = "none";
}

function searchProducts() {
  let keyword = document.getElementById("searchInput")?.value.toLowerCase();
  let results = document.getElementById("searchResults");
  if (!keyword || keyword.length < 2) {
    if (results) results.innerHTML = "";
    return;
  }

  let products = document.querySelectorAll(".product-card");
  let html = "";
  products.forEach((p) => {
    let name = p.querySelector("h3")?.innerText.toLowerCase();
    if (name && name.includes(keyword)) {
      let price = p.querySelector(".price")?.innerText;
      html += `<div style="padding:10px; border-bottom:1px solid #eee; cursor:pointer;" onclick="this.closest('.modal').style.display='none'">${p.querySelector("h3").innerText} - ${price}</div>`;
    }
  });
  if (results) results.innerHTML = html;
}

window.onclick = function (event) {
  let modals = ["searchModal", "loginModal", "productFormModal"];
  modals.forEach((id) => {
    let modal = document.getElementById(id);
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });
};

// ==================== ADMIN FUNCTIONS ====================
async function checkAdminAndLoad() {
  if (!currentUser || currentUser.role !== "admin") {
    alert("Bạn không có quyền truy cập!");
    window.location.href = "homepage.html";
    return;
  }
  loadAdminProducts();
}

async function loadAdminProducts() {
  try {
    let res = await fetch("api/get_products.php");
    let data = await res.json();
    let tbody = document.getElementById("adminProductList");

    if (tbody && data.success && data.products) {
      if (data.products.length > 0) {
        tbody.innerHTML = data.products
          .map(
            (p) => `
                        <tr>
                            <td>${p.id}</td>
                            <td><img src="${getProductImage(p.image, p.name, p.category)}" width="50" height="50" style="object-fit:cover;" onerror="this.src='img/no-image.jpg'"></td>
                            <td>${p.name}</td>
                            <td>${p.category}</td>
                            <td>${p.price.toLocaleString()}đ</td>
                            <td>
                                <button class="btn-edit" onclick="editProduct(${p.id})">Sửa</button>
                                <button class="btn-delete" onclick="deleteProduct(${p.id})">Xóa</button>
                            </td>
                        </tr>
                    `,
          )
          .join("");
      } else {
        tbody.innerHTML =
          '<tr><td colspan="6" style="text-align:center;">Chưa có sản phẩm nào.</td></tr>';
      }
    }
  } catch (e) {
    console.error("Lỗi tải sản phẩm admin:", e);
  }
}

function loadSubcategories(category) {
  let subcategories = {
    nam: [
      { value: "ao-so-mi", name: "Áo sơ mi" },
      { value: "ao-thun", name: "Áo thun" },
      { value: "quan-jeans", name: "Quần jeans" },
      { value: "quan-tay", name: "Quần tây" },
      { value: "ao-khoac", name: "Áo khoác" },
    ],
    nu: [
      { value: "dam", name: "Đầm" },
      { value: "chan-vay", name: "Chân váy" },
      { value: "ao-so-mi", name: "Áo sơ mi" },
      { value: "ao-thun", name: "Áo thun" },
      { value: "quan-jeans", name: "Quần jeans" },
    ],
    "tre-em": [
      { value: "be-trai", name: "Bé trai" },
      { value: "be-gai", name: "Bé gái" },
    ],
    "phu-kien": [
      { value: "tui-xach", name: "Túi xách" },
      { value: "vi-da", name: "Ví da" },
      { value: "that-lung", name: "Thắt lưng" },
    ],
  };

  let select = document.getElementById("pSubcategory");
  if (!select) return;

  select.innerHTML = '<option value="">Chọn danh mục con</option>';
  let subs = subcategories[category] || [];
  subs.forEach((sub) => {
    select.innerHTML += `<option value="${sub.value}">${sub.name}</option>`;
  });
}

function showAddProductForm() {
  document.getElementById("formTitle").innerText = "Thêm sản phẩm";
  document.getElementById("productId").value = "";
  document.getElementById("pName").value = "";
  document.getElementById("pCategory").value = "";
  document.getElementById("pSubcategory").innerHTML =
    '<option value="">Chọn danh mục trước</option>';
  document.getElementById("pPrice").value = "";
  document.getElementById("pOldPrice").value = "";
  document.getElementById("pImage").value = "";
  document.getElementById("pDesc").value = "";
  document.getElementById("productFormModal").style.display = "block";
}

function closeProductForm() {
  document.getElementById("productFormModal").style.display = "none";
}

async function editProduct(id) {
  try {
    let res = await fetch(`api/get_products.php?id=${id}`);
    let data = await res.json();
    if (data.success && data.product) {
      let p = data.product;
      document.getElementById("formTitle").innerText = "Sửa sản phẩm";
      document.getElementById("productId").value = p.id;
      document.getElementById("pName").value = p.name;
      document.getElementById("pCategory").value = p.category;
      loadSubcategories(p.category);
      setTimeout(() => {
        let subSelect = document.getElementById("pSubcategory");
        if (subSelect && p.subcategory) subSelect.value = p.subcategory;
      }, 100);
      document.getElementById("pPrice").value = p.price;
      document.getElementById("pOldPrice").value = p.old_price || "";
      document.getElementById("pImage").value = p.image || "";
      document.getElementById("pDesc").value = p.description || "";
      document.getElementById("productFormModal").style.display = "block";
    }
  } catch (e) {
    console.error("Lỗi sửa sản phẩm:", e);
  }
}

async function saveProduct(event) {
  event.preventDefault();
  let id = document.getElementById("productId").value;
  let product = {
    name: document.getElementById("pName").value,
    category: document.getElementById("pCategory").value,
    subcategory: document.getElementById("pSubcategory").value,
    price: parseInt(document.getElementById("pPrice").value),
    old_price: document.getElementById("pOldPrice").value
      ? parseInt(document.getElementById("pOldPrice").value)
      : null,
    image: document.getElementById("pImage").value,
    description: document.getElementById("pDesc").value,
  };
  if (id) product.id = parseInt(id);
  let url = id ? "api/edit_product.php" : "api/add_product.php";
  try {
    let res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });
    let data = await res.json();
    if (data.success) {
      alert(id ? "Cập nhật thành công!" : "Thêm sản phẩm thành công!");
      closeProductForm();
      loadAdminProducts();
      loadProductsFromAPI();
    } else {
      alert("Lỗi: " + (data.message || "Không xác định"));
    }
  } catch (e) {
    console.error("Lỗi lưu sản phẩm:", e);
  }
}

async function deleteProduct(id) {
  if (confirm("Bạn có chắc muốn xóa sản phẩm này?")) {
    try {
      let res = await fetch("api/delete_product.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: id }),
      });
      let data = await res.json();
      if (data.success) {
        alert("Xóa sản phẩm thành công!");
        loadAdminProducts();
        loadProductsFromAPI();
      } else {
        alert("Xóa thất bại!");
      }
    } catch (e) {
      console.error("Lỗi xóa sản phẩm:", e);
    }
  }
}

function copyCoupon(code) {
  navigator.clipboard.writeText(code);
  alert(`Đã copy mã: ${code}`);
}

// ==================== CHECKOUT FUNCTIONS ====================
let currentStep = 1;

function nextStep(step) {
  if (step === 2) {
    let fullName = document.getElementById("fullName")?.value;
    let phone = document.getElementById("phone")?.value;
    let email = document.getElementById("email")?.value;
    let address = document.getElementById("address")?.value;
    let city = document.getElementById("city")?.value;
    let district = document.getElementById("district")?.value;
    if (!fullName || !phone || !email || !address || !city || !district) {
      alert("Vui lòng điền đầy đủ thông tin giao hàng");
      return;
    }
  }
  document
    .querySelectorAll(".checkout-step")
    .forEach((s) => s.classList.remove("active"));
  document.getElementById(`step${step}`).classList.add("active");
  document.querySelectorAll(".step").forEach((s, i) => {
    s.classList.remove("active");
    if (i + 1 <= step) s.classList.add("active");
  });
  currentStep = step;
  if (step === 3) updateOrderSummary();
}

function prevStep(step) {
  nextStep(step);
}

function updateOrderSummary() {
  let summaryDiv = document.getElementById("orderSummary");
  if (!summaryDiv) return;
  let subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  let shipping = subtotal > 500000 ? 0 : 30000;
  let total = subtotal + shipping;
  summaryDiv.innerHTML = `
        <div class="order-summary">
            ${cart.map((item) => `<div class="order-item"><span>${item.name} x${item.quantity}</span><span>${(item.price * item.quantity).toLocaleString()}đ</span></div>`).join("")}
            <div class="order-total"><span>Tạm tính:</span><span>${subtotal.toLocaleString()}đ</span></div>
            <div class="order-total"><span>Phí vận chuyển:</span><span>${shipping === 0 ? "Miễn phí" : shipping.toLocaleString() + "đ"}</span></div>
            <div class="order-total"><span>Tổng cộng:</span><span>${total.toLocaleString()}đ</span></div>
        </div>
    `;
}

// ==================== ĐẶT HÀNG ====================
async function placeOrder() {
  // Kiểm tra đăng nhập bằng cả session
  let isLoggedIn = false;
  try {
    let res = await fetch("api/check_session.php");
    let data = await res.json();
    if (data.logged_in) {
      isLoggedIn = true;
      currentUser = data.user;
    }
  } catch (e) {
    console.error("Lỗi kiểm tra:", e);
  }

  // Nếu chưa đăng nhập, chuyển về trang đăng nhập
  if (!isLoggedIn && !currentUser) {
    alert("Vui lòng đăng nhập để đặt hàng");
    window.location.href = "index.html";
    return;
  }

  // Kiểm tra giỏ hàng
  if (cart.length === 0) {
    alert("Giỏ hàng trống!");
    window.location.href = "cart.html";
    return;
  }

  // Lấy thông tin giao hàng
  let fullName = document.getElementById("fullName")?.value;
  let phone = document.getElementById("phone")?.value;
  let email = document.getElementById("email")?.value;
  let address = document.getElementById("address")?.value;
  let city = document.getElementById("city")?.value;
  let district = document.getElementById("district")?.value;
  let note = document.getElementById("note")?.value || "";
  let payment = document.querySelector('input[name="payment"]:checked')?.value;

  if (!fullName || !phone || !email || !address || !city || !district) {
    alert("Vui lòng điền đầy đủ thông tin giao hàng");
    return;
  }

  // Tính tổng tiền
  let subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  let shipping_fee = subtotal > 500000 ? 0 : 30000;
  let total = subtotal + shipping_fee;

  // Tạo mã đơn hàng
  let orderCode = "VELUS" + Date.now();
  let orderDate = new Date().toLocaleString("vi-VN");

  let paymentText = {
    cod: "Thanh toán khi nhận hàng (COD)",
    bank: "Chuyển khoản ngân hàng",
  };

  // Lưu đơn hàng vào localStorage (tạm thời)
  let order = {
    code: orderCode,
    date: orderDate,
    items: cart,
    subtotal: subtotal,
    shipping: shipping_fee,
    total: total,
    payment: payment,
    paymentText: paymentText[payment],
    shippingInfo: { fullName, phone, email, address, city, district, note },
  };

  // Lưu đơn hàng
  let orders = localStorage.getItem("orders");
  orders = orders ? JSON.parse(orders) : [];
  orders.push(order);
  localStorage.setItem("orders", JSON.stringify(orders));

  // Lưu đơn hàng cuối
  localStorage.setItem(
    "lastOrder",
    JSON.stringify({
      code: orderCode,
      date: orderDate,
      total: total,
      payment: paymentText[payment],
      shippingName: fullName,
      shippingPhone: phone,
      shippingAddress: `${address}, ${district}, ${city}`,
      shippingNote: note,
    }),
  );

  // Xóa giỏ hàng
  cart = [];
  localStorage.setItem("cart", JSON.stringify(cart));

  // Chuyển sang trang thành công
  alert("Đặt hàng thành công!");
  window.location.href = "order-success.html";
}

function loadOrderSuccess() {
  let lastOrder = localStorage.getItem("lastOrder");
  if (lastOrder) {
    let order = JSON.parse(lastOrder);
    document.getElementById("orderCode").innerText = order.code;
    document.getElementById("orderDate").innerText = order.date;
    document.getElementById("orderTotal").innerText =
      order.total.toLocaleString() + "đ";
    document.getElementById("orderPayment").innerText = order.payment;
    document.getElementById("shippingName").innerText = order.shippingName;
    document.getElementById("shippingPhone").innerText = order.shippingPhone;
    document.getElementById("shippingAddress").innerText =
      order.shippingAddress;
    document.getElementById("shippingNote").innerText =
      order.shippingNote || "Không có ghi chú";
  }
}

// ==================== EXPORT GLOBAL FUNCTIONS ====================
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.logout = handleLogout;
window.showTab = showTab;
window.addToCart = addToCart;
window.updateCartQuantity = updateCartQuantity;
window.removeCartItem = removeCartItem;
window.goToCheckout = goToCheckout;
window.toggleSearch = toggleSearch;
window.closeSearch = closeSearch;
window.closeLoginModal = closeLoginModal;
window.searchProducts = searchProducts;
window.viewProduct = viewProduct;
window.showAddProductForm = showAddProductForm;
window.closeProductForm = closeProductForm;
window.editProduct = editProduct;
window.saveProduct = saveProduct;
window.deleteProduct = deleteProduct;
window.loadSubcategories = loadSubcategories;
window.nextStep = nextStep;
window.prevStep = prevStep;
window.placeOrder = placeOrder;
window.filterProducts = filterProducts;
window.copyCoupon = copyCoupon;
