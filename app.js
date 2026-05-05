const PRODUCTS = [
  { id: "choc-chip", name: "Classic Chocolate Chip", emoji: "🍪", price: 3.0, description: "Buttery, chewy, loaded with semi-sweet chocolate chunks." },
  { id: "oatmeal-raisin", name: "Oatmeal Raisin", emoji: "🥮", price: 2.75, description: "Warm cinnamon oats with plump raisins. The classic." },
  { id: "double-choc", name: "Double Chocolate", emoji: "🍫", price: 3.5, description: "Cocoa dough with white and dark chocolate chunks." },
  { id: "peanut-butter", name: "Peanut Butter", emoji: "🥜", price: 3.0, description: "Soft and crumbly with that signature crisscross top." },
  { id: "snickerdoodle", name: "Snickerdoodle", emoji: "🌀", price: 2.75, description: "Rolled in cinnamon sugar for a chewy classic." },
  { id: "white-mac", name: "White Choc Macadamia", emoji: "🥥", price: 3.75, description: "Buttery white chocolate with toasted macadamia nuts." },
];

const cart = new Map();

const $ = (id) => document.getElementById(id);
const productsEl = $("products");
const cartPanel = $("cart-panel");
const cartItemsEl = $("cart-items");
const cartCountEl = $("cart-count");
const cartTotalEl = $("cart-total");
const checkoutBtn = $("checkout-btn");
const checkoutModal = $("checkout-modal");
const confirmation = $("confirmation");

function renderProducts() {
  productsEl.innerHTML = PRODUCTS.map((p) => `
    <article class="product">
      <div class="product-emoji">${p.emoji}</div>
      <h3>${p.name}</h3>
      <p>${p.description}</p>
      <div class="product-footer">
        <span class="price">$${p.price.toFixed(2)}</span>
        <button class="add-btn" data-id="${p.id}">Add to cart</button>
      </div>
    </article>
  `).join("");

  productsEl.querySelectorAll(".add-btn").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.dataset.id));
  });
}

function addToCart(id) {
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  cartPanel.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
}

function changeQty(id, delta) {
  const next = (cart.get(id) || 0) + delta;
  if (next <= 0) cart.delete(id);
  else cart.set(id, next);
  renderCart();
}

function cartTotal() {
  let total = 0;
  for (const [id, qty] of cart) {
    const product = PRODUCTS.find((p) => p.id === id);
    total += product.price * qty;
  }
  return total;
}

function cartCount() {
  let count = 0;
  for (const qty of cart.values()) count += qty;
  return count;
}

function renderCart() {
  cartCountEl.textContent = cartCount();

  if (cart.size === 0) {
    cartItemsEl.innerHTML = '<li class="cart-empty">Your cart is empty.</li>';
  } else {
    cartItemsEl.innerHTML = [...cart].map(([id, qty]) => {
      const p = PRODUCTS.find((p) => p.id === id);
      return `
        <li class="cart-item">
          <div class="cart-item-info">
            <span class="cart-item-name">${p.emoji} ${p.name}</span>
            <span class="cart-item-price">$${p.price.toFixed(2)} each</span>
          </div>
          <div class="qty-controls">
            <button data-action="dec" data-id="${id}" aria-label="Decrease">−</button>
            <span>${qty}</span>
            <button data-action="inc" data-id="${id}" aria-label="Increase">+</button>
          </div>
        </li>
      `;
    }).join("");

    cartItemsEl.querySelectorAll("button[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const delta = btn.dataset.action === "inc" ? 1 : -1;
        changeQty(btn.dataset.id, delta);
      });
    });
  }

  cartTotalEl.textContent = `$${cartTotal().toFixed(2)}`;
  checkoutBtn.disabled = cart.size === 0;
}

$("cart-toggle").addEventListener("click", () => {
  const isOpen = cartPanel.classList.toggle("open");
  cartPanel.setAttribute("aria-hidden", isOpen ? "false" : "true");
});

$("cart-close").addEventListener("click", () => {
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
});

checkoutBtn.addEventListener("click", () => {
  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
});

$("checkout-cancel").addEventListener("click", () => {
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
});

$("checkout-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const orderTotal = cartTotal();
  const orderCount = cartCount();

  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
  e.target.reset();

  $("confirmation-message").textContent =
    `${data.get("name")}, your order of ${orderCount} cookie${orderCount === 1 ? "" : "s"} ` +
    `($${orderTotal.toFixed(2)}) is on the way to ${data.get("address")}. ` +
    `A receipt has been sent to ${data.get("email")}.`;

  confirmation.classList.add("open");
  confirmation.setAttribute("aria-hidden", "false");

  cart.clear();
  renderCart();
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
});

$("confirmation-close").addEventListener("click", () => {
  confirmation.classList.remove("open");
  confirmation.setAttribute("aria-hidden", "true");
});

renderProducts();
renderCart();
