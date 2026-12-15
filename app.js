
const API_URL = "https://script.google.com/macros/s/AKfycby3XDt5t7JXcicmD4qLDejJNiXrucC8dqpZQJC8XOGvZVHzdr0BkvtQAugREO87BGc/exec";

const productsEl = document.getElementById("products");
const searchEl = document.getElementById("search");
const catsEl = document.getElementById("categories");
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty");

let PRODUCTS = [];
let active = "همه";
function setProductImage(img, url, fallback) {
  img.onerror = () => {
    img.remove();
    if (fallback) fallback();
  };

  img.src = String(url || "").trim();
}
function toEnglishNumber(value) {
  return String(value ?? "")
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[٬,،]/g, "")
    .trim();
}

function formatPrice(value) {
  const number = Number(toEnglishNumber(value));
  return value && Number.isFinite(number)
    ? (number * 10).toLocaleString("fa-IR") + " ریال"
    : "تماس بگیرید";
}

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
    price.textContent = formatPrice(p.price);

    const stock = document.createElement("span");
    stock.className = "stock";
    stock.textContent = p.stock || "موجود";

    bottom.append(price, stock);
    info.append(h, d, bottom);
    card.append(photo, info);
    productsEl.appendChild(card);
  });

  if (countEl) countEl.textContent = list.length + " محصول";
  if (emptyEl) {
    emptyEl.hidden = list.length !== 0;
    emptyEl.textContent = "محصولی پیدا نشد.";
  }
}

function showProducts(data) {
  if (!Array.isArray(data)) {
    throw new Error("داده محصولات معتبر نیست");
  }

  PRODUCTS = data.map(p => ({
    ...p,
    name: String(p.name || ""),
    category: String(p.category || ""),
    description: String(p.description || ""),
    fullDescription: String(p.fullDescription || ""),
    stock: String(p.availability || "موجود")
  })).filter(p => p.name.trim() !== "");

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
  try {
    showProducts(data);
  } catch (error) {
    console.error(error);
    if (emptyEl) {
      emptyEl.hidden = false;
      emptyEl.textContent = "دریافت اطلاعات محصولات با مشکل روبه‌رو شد.";
    }
  }
};

if (searchEl) {
  searchEl.addEventListener("input", render);
}

function openProduct(p) {
  const detail = document.createElement("div");
  detail.style.cssText = "position:fixed;inset:0;z-index:9999;background:#f5f5f5;padding:20px;overflow-y:auto;direction:rtl;text-align:right;";

  const content = document.createElement("div");
  content.style.cssText = "max-width:650px;margin:20px auto;background:white;padding:20px;border-radius:16px;";

  const close = document.createElement("button");
  close.textContent = "✕ بستن";
  close.style.cssText = "padding:10px 20px;cursor:pointer;";
  close.onclick = () => detail.remove();

  const img = document.createElement("img");
  img.alt = p.name;
  img.style.cssText = "display:block;width:100%;max-height:350px;object-fit:contain;margin:20px auto;";

  if (p.image) {
    img.src = p.image;
  } else {
    img.style.display = "none";
  }

  const name = document.createElement("h2");
  name.textContent = p.name;

  const price = document.createElement("h3");
  price.textContent = formatPrice(p.price);
  price.style.color = "#d71920";

  const stock = document.createElement("p");
  stock.textContent = "وضعیت: " + p.stock;

  const descTitle = document.createElement("h3");
  descTitle.textContent = "توضیحات محصول";

  const desc = document.createElement("p");
  desc.textContent = p.description || "توضیحی ثبت نشده است.";

  const fullTitle = document.createElement("h3");
  fullTitle.textContent = "مشخصات کامل";

  const fullDesc = document.createElement("p");
  fullDesc.textContent = p.fullDescription || "مشخصات بیشتری ثبت نشده است.";

  content.append(close, img, name, price, stock, descTitle, desc, fullTitle, fullDesc);
  detail.appendChild(content);
  document.body.appendChild(detail);
}

const script = document.createElement("script");
script.src = API_URL + "?callback=receiveArbatiProducts";

script.onerror = () => {
  if (emptyEl) {
    emptyEl.hidden = false;
    emptyEl.textContent = "بارگذاری محصولات ناموفق بود. دوباره تلاش کنید.";
  }
};

document.body.appendChild(script);
