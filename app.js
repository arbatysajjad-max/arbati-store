const API_URL = "https://script.google.com/macros/s/AKfycby3XDt5t7JXcicmD4qLDejJNiXrucC8dqpZQJC8XOGvZVHzdr0BkvtQAugREO87BGc/exec";

const productsEl = document.getElementById("products");
const searchEl = document.getElementById("search");
const catsEl = document.getElementById("categories");
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty");

let PRODUCTS = [];
let active = "همه";

function render() {
  if (!productsEl) return;

  const q = searchEl ? searchEl.value.trim().toLowerCase() : "";

  const list = PRODUCTS.filter(p =>
    (active === "همه" || p.category === active) &&
    (p.name + " " + p.description).toLowerCase().includes(q)
  );

  productsEl.innerHTML = "";

  list.forEach(p => {
    const card = document.createElement("article");
    card.className = "card";
card.style.cursor = "pointer";
card.onclick = () => openProduct(p);
    const photo = document.createElement("div");
    photo.className = "photo";

    if (p.image) {
      const img = document.createElement("img");
      img.src = p.image;
      img.alt = p.name;
      photo.appendChild(img);
    } else {
      photo.textContent = "⚡";
    }

    const info = document.createElement("div");
    info.className = "info";

    const h = document.createElement("h3");
    h.textContent = p.name;

    const d = document.createElement("div");
    d.className = "desc";
    d.textContent = p.description || "";

    const bottom = document.createElement("div");
    bottom.className = "bottom";

    const price = document.createElement("span");
    price.className = "price";
 price.textContent = p.price ? (Number(p.price.replace(/,/g, "")) * 10).toLocaleString("fa-IR") + " ریال" : "تماس بگیرید";

    const stock = document.createElement("span");
    stock.className = "stock";
    stock.textContent = p.stock || "موجود";

    bottom.append(price, stock);
    info.append(h, d, bottom);
    card.append(photo, info);
    productsEl.appendChild(card);
  });

  if (countEl) countEl.textContent = list.length + " محصول";
  if (emptyEl) emptyEl.hidden = list.length !== 0;
}

function showProducts(data) {
  PRODUCTS = data.map(p => ({
    ...p,
    stock: p.availability || "موجود"
  }));

  if (catsEl) {
    catsEl.innerHTML = "";

    ["همه", ...new Set(PRODUCTS.map(p => p.category).filter(Boolean))]
      .forEach(c => {
        const b = document.createElement("button");
        b.className = "cat";
        b.textContent = c;

        if (c === active) b.classList.add("active");

        b.onclick = () => {
          active = c;
          render();
          catsEl.querySelectorAll("button").forEach(x =>
            x.classList.toggle("active", x.textContent === c)
          );
        };

        catsEl.appendChild(b);
      });
  }

  render();
}

window.receiveArbatiProducts = function(data) {
  showProducts(data);
};

if (searchEl) searchEl.addEventListener("input", render);

const script = document.createElement("script");
script.src = API_URL + "?callback=receiveArbatiProducts";
script.onerror = () => {
  if (emptyEl) {
    emptyEl.hidden = false;
    emptyEl.textContent = "بارگذاری محصولات ناموفق بود. دوباره تلاش کنید.";
  }
};
document.body.appendChild(script);
function openProduct(p) {
  const price = p.price
    ? (Number(String(p.price).replace(/,/g, "")) * 10).toLocaleString("fa-IR") + " ریال"
    : "تماس بگیرید";

  const detail = document.createElement("div");
  detail.style.cssText = "position:fixed;inset:0;z-index:9999;background:white;padding:25px;overflow-y:auto;direction:rtl;text-align:right;";

  const close = document.createElement("button");
  close.textContent = "بستن ✕";
  close.onclick = () => detail.remove();

  const name = document.createElement("h2");
  name.textContent = p.name;

  const priceEl = document.createElement("h3");
  priceEl.textContent = price;

  const description = document.createElement("p");
  description.textContent = p.description || "";

  const fullDescription = document.createElement("p");
  fullDescription.textContent = p.fullDescription || "";

  detail.append(close, name);

  if (p.image) {
    const img = document.createElement("img");
    img.src = p.image;
    img.alt = p.name;
    img.style.cssText = "width:100%;max-width:450px;object-fit:contain;";
    detail.appendChild(img);
  }

  detail.append(priceEl, description, fullDescription);
  document.body.appendChild(detail);
}

