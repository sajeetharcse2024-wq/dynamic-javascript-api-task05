import { fetchProducts } from "./api.js";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryButtons = document.getElementById("categoryButtons");
const sortSelect = document.getElementById("sortSelect");
const cartCount = document.getElementById("cartCount");
const loading = document.getElementById("loading");
const errorBanner = document.getElementById("errorBanner");

let products = [];
let selectedCategory = "all";
let cart = JSON.parse(localStorage.getItem("cart")) || [];

cartCount.textContent = cart.length;

function displayProducts(items) {
  productGrid.innerHTML = "";

  if (items.length === 0) {
    productGrid.textContent = "No products found.";
    return;
  }

  items.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
      <img src="${product.image}" alt="${product.title}">
      <h2>${product.title}</h2>
      <p class="price">$${product.price.toFixed(2)}</p>
      <p>${product.category}</p>
      <button class="add-to-cart">Add to Cart</button>
    `;

    card.querySelector(".add-to-cart").addEventListener("click", () => {
      cart.push(product.id);
      localStorage.setItem("cart", JSON.stringify(cart));
      cartCount.textContent = cart.length;
    });

    productGrid.appendChild(card);
  });
}

function filterAndSortProducts() {
  const searchTerm = searchInput.value.toLowerCase();

  let filtered = products.filter(product => {
    const matchesSearch = product.title.toLowerCase().includes(searchTerm);
    const matchesCategory =
      selectedCategory === "all" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (sortSelect.value === "low-high") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortSelect.value === "high-low") {
    filtered.sort((a, b) => b.price - a.price);
  }

  displayProducts(filtered);
}

searchInput.addEventListener("input", filterAndSortProducts);
sortSelect.addEventListener("change", filterAndSortProducts);

categoryButtons.addEventListener("click", event => {
  if (event.target.tagName === "BUTTON") {
    selectedCategory = event.target.dataset.category;
    filterAndSortProducts();
  }
});

async function initializeApp() {
  loading.hidden = false;
  errorBanner.hidden = true;

  try {
    products = await fetchProducts();
    filterAndSortProducts();
  } catch (error) {
    errorBanner.textContent =
      "Sorry, products could not be loaded. Please try again.";
    errorBanner.hidden = false;
  } finally {
    loading.hidden = true;
  }
}

initializeApp();
