// Simple Shop - E-Commerce Website
// Product data comes from the free Fake Store API (no API key needed)

var searchInput = document.getElementById("searchInput");
var categorySelect = document.getElementById("categorySelect");
var productsDiv = document.getElementById("products");
var message = document.getElementById("message");
var cartCount = document.getElementById("cartCount");
var cartItems = document.getElementById("cartItems");
var cartTotal = document.getElementById("cartTotal");
var checkoutBtn = document.getElementById("checkoutBtn");
var toastMessage = document.getElementById("toastMessage");
var cartToast = new bootstrap.Toast(document.getElementById("cartToast"), { delay: 2000 });

// Shows a small green popup at the bottom of the screen for 2 seconds
function showToast(text) {
  toastMessage.innerText = text;
  cartToast.show();
}

var allProducts = [];

// The API gives prices in US dollars. Converting at the real rate made
// prices too high for an Indian shop, so we use a smaller multiplier.
// Change this number to make all prices higher or lower.
var PRICE_MULTIPLIER = 25;

// Converts an API price to rupees ending in 9, e.g. 7.95 becomes "₹199"
function formatPrice(dollars) {
  var rupees = Math.ceil((dollars * PRICE_MULTIPLIER) / 10) * 10 - 1;
  return "₹" + rupees.toLocaleString("en-IN");
}

// The cart is saved in the browser using localStorage
var cart = JSON.parse(localStorage.getItem("cart")) || [];


// 1. Get all products from the API
async function loadProducts() {
  message.innerText = "Loading products...";

  try {
    var response = await fetch("https://fakestoreapi.com/products");
    allProducts = await response.json();
    fixCategories();
    message.innerText = "";
    fillCategories();
    showProducts(allProducts);
  } catch (error) {
    message.innerText = "Could not load products. Please check your internet.";
  }
}


// The API puts a backpack in "men's clothing", so it showed up with the shirts.
// Move any backpack into its own "bags" category.
function fixCategories() {
  for (var i = 0; i < allProducts.length; i++) {
    var title = allProducts[i].title.toLowerCase();
    if (title.indexOf("backpack") != -1) {
      allProducts[i].category = "bags";
    }
  }
}


// 2. Fill the category dropdown (each category only once)
function fillCategories() {
  var categories = [];

  for (var i = 0; i < allProducts.length; i++) {
    var category = allProducts[i].category;
    if (categories.indexOf(category) == -1) {
      categories.push(category);
    }
  }

  for (var j = 0; j < categories.length; j++) {
    var option = document.createElement("option");
    option.value = categories[j];
    option.innerText = categories[j];
    categorySelect.appendChild(option);
  }
}


// 3. Show product cards on the page
function showProducts(list) {
  productsDiv.innerHTML = "";

  if (list.length == 0) {
    message.innerText = "No products found.";
    return;
  }
  message.innerText = "";

  for (var i = 0; i < list.length; i++) {
    var product = list[i];

    var col = document.createElement("div");
    col.className = "col-12 col-sm-6 col-lg-3";
    col.innerHTML =
      '<div class="card product-card h-100">' +
        '<img src="' + product.image + '" class="card-img-top">' +
        '<div class="card-body d-flex flex-column">' +
          '<h6 class="product-title">' + product.title + '</h6>' +
          '<p class="fw-bold mb-2">' + formatPrice(product.price) + '</p>' +
          '<button class="btn btn-primary btn-sm mt-auto" onclick="addToCart(' + product.id + ')">Add to Cart</button>' +
        '</div>' +
      '</div>';

    productsDiv.appendChild(col);
  }
}


// 4. Search and category filter
function filterProducts() {
  var text = searchInput.value.toLowerCase();
  var category = categorySelect.value;
  var filtered = [];

  for (var i = 0; i < allProducts.length; i++) {
    var product = allProducts[i];
    var matchesText = product.title.toLowerCase().indexOf(text) != -1;
    var matchesCategory = (category == "" || product.category == category);

    if (matchesText && matchesCategory) {
      filtered.push(product);
    }
  }

  showProducts(filtered);
}


// 5. Add a product to the cart
function addToCart(id) {
  // If it is already in the cart, increase the quantity
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id == id) {
      cart[i].qty = cart[i].qty + 1;
      saveCart();
      showToast("Added one more. Quantity: " + cart[i].qty);
      return;
    }
  }

  // Otherwise find the product and add it
  for (var j = 0; j < allProducts.length; j++) {
    if (allProducts[j].id == id) {
      cart.push({
        id: allProducts[j].id,
        title: allProducts[j].title,
        price: allProducts[j].price,
        image: allProducts[j].image,
        qty: 1
      });
      showToast("Added to cart");
      break;
    }
  }
  saveCart();
}


// 6. Increase or decrease quantity (change is +1 or -1)
function changeQty(id, change) {
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id == id) {
      cart[i].qty = cart[i].qty + change;
      if (cart[i].qty <= 0) {
        cart.splice(i, 1);   // remove the item when quantity reaches 0
      }
      break;
    }
  }
  saveCart();
}


// 7. Remove an item from the cart
function removeItem(id) {
  var newCart = [];
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id != id) {
      newCart.push(cart[i]);
    }
  }
  cart = newCart;
  saveCart();
}


// 8. Save the cart and refresh the cart panel
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  showCart();
}


// 9. Show the cart items, total and item count
function showCart() {
  cartItems.innerHTML = "";
  var total = 0;
  var count = 0;

  if (cart.length == 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
  }

  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    total = total + item.price * item.qty;
    count = count + item.qty;

    var div = document.createElement("div");
    div.className = "cart-item d-flex align-items-center mb-3";
    div.innerHTML =
      '<img src="' + item.image + '" class="me-2">' +
      '<div class="flex-grow-1">' +
        '<div class="small">' + item.title + '</div>' +
        '<div class="fw-bold">' + formatPrice(item.price) + '</div>' +
        '<button class="btn btn-sm btn-outline-secondary" onclick="changeQty(' + item.id + ', -1)">-</button> ' +
        '<span class="mx-1">' + item.qty + '</span> ' +
        '<button class="btn btn-sm btn-outline-secondary" onclick="changeQty(' + item.id + ', 1)">+</button>' +
      '</div>' +
      '<button class="btn btn-sm btn-outline-danger" onclick="removeItem(' + item.id + ')">Remove</button>';

    cartItems.appendChild(div);
  }

  cartTotal.innerText = formatPrice(total);
  cartCount.innerText = count;
}


// 10. Checkout (demo only, no real payment)
function checkout() {
  if (cart.length == 0) {
    alert("Your cart is empty.");
    return;
  }
  alert("Thank you for your order! (This is a demo, no real payment.)");
  cart = [];
  saveCart();
}


// Events
searchInput.addEventListener("input", filterProducts);
categorySelect.addEventListener("change", filterProducts);
checkoutBtn.addEventListener("click", checkout);

// When the page opens
showCart();
loadProducts();