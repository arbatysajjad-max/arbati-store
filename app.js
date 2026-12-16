
const API_URL = "https://script.google.com/macros/s/AKfycby3XDt5t7JXcicmD4qLDejJNiXrucC8dqpZQJC8XOGvZVHzdr0BkvtQAugREO87BGc/exec";

const productsEl = document.getElementById("products");
const searchEl = document.getElementById("search");
const catsEl = document.getElementById("categories");
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty");

let PRODUCTS = [];
let active = "همه";

function toEnglishNumber(value) {
  return String(value ?? "")
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[٬,،]/g, "")
    .trim();
}

function formatPrice(value) {
  const number = Number(toEnglishNumber(value));

  if (value === "" || value == null || !Number.isFinite(number)) {
    return "تماس بگیرید";
  }

  return (number * 10).toLocaleString("fa-IR") + " ریال";
}

function getImageUrl(value) {
  const url = String(value || "").trim();

  if (!url) return "";

  const match = url.match(/\/file\/d\/([^/?]+)/) ||
                url.match(/[?&]id=([^&]+)/);

  if (match) {
    return "https://drive.google.com/uc?export=view&id=" +
      encodeURIComponent(match[1] || match[2]);
  }

  return url;
}

function setProductImage(img, url, fallback) {
  const imageUrl = getImageUrl(url);

  if (!imageUrl) {
    fallback();
    return;
  }

  img.onload = () => {
    img.classList.add("loaded");
  };

  img.onerror = () => {
    img.onerror = null;
    img.remove();
    fallback();
  };

  img.src = imageUrl;
}

function createProductCard(p) {
  const card = document.createElement("article");
  card.className = "card";
  card.style.cursor = "pointer";
  card.addEventListener("click", () => openProduct(p));

  const photo = document.createElement("div");
  photo.className = "photo";
  photo.textContent = "⚡";

  if (p.image) {
    const img = document.createElement("img");
    img.alt = p.name;
    img.loading = "lazy";
    img.style.width = "100%";
    img.style.height = "190px";
    img.style.objectFit = "contain";

    setProductImage(img, p.image, () => {
      photo.textContent = "⚡";
    });

    photo.appendChild(img);
  }

  const info = document.createElement("div");
  info.className = "info";

  const title = document.createElement("h3");
  title.textContent = p.name;

  const desc = document.createElement("div");
  desc.className = "desc";
  desc.textContent = p.description || "";

  const bottom = document.createElement("div");
  bottom.className = "bottom";

  const price = document.createElement("span");
  price.className = "price";
  price.textContent = formatPrice(p.price);

  const stock = document.createElement("span");
  stock.className = "stock";
  stock.textContent = p.stock || "موجود";

  bottom.append(price, stock);
  info.append(title, desc, bottom);
  card.append(photo, info);

  return card;
}

function render() {
  if (!productsEl) return;

  const q = searchEl ? searchEl.value.trim().toLowerCase() : "";

  const list = PRODUCTS.filter(p => {
    const matchesCategory =
      active === "همه" || p.category === active;

    const searchableText = (
      p.name + " " + p.description + " " + p.fullDescription
    ).toLowerCase();

    return matchesCategory && searchableText.includes(q);
  });

  productsEl.innerHTML = "";

  list.forEach(p => {
    productsEl.appendChild(createProductCard(p));
  });

  if (countEl) {
    countEl.textContent = list.length.toLocaleString("fa-IR");
  }

  if (emptyEl) {
    emptyEl.hidden = list.length !== 0;
  }
}

function createCategories() {
  if (!catsEl) return;

  catsEl.innerHTML = "";

  const categories = [
    "همه",
    ...new Set(PRODUCTS.map(p => p.category).filter(Boolean))
  ];

  categories.forEach(category => {
    const button = document.createElement("button");
    button.className =
      category === active ? "active" : "";

    button.textContent = category;

    button.addEventListener("click", () => {
      active = category;
      createCategories();
      render();
    });

    catsEl.appendChild(button);
  });
}

function showProducts(data) {
  if (!Array.isArray(data)) {
    throw new Error("اطلاعات محصولات معتبر نیست.");
  }

  PRODUCTS = data.map(p => ({
    name: String(p.name || "").trim(),
    category: String(p.category || "").trim(),
    price: p.price,
    stock: String(p.availability || "موجود").trim(),
    image: String(p.image || "").trim(),
    description: String(p.description || "").trim(),
    fullDescription: String(p.fullDescription || "").trim()
  })).filter(p => p.name);

  createCategories();
  render();

  if (countEl) {
    countEl.textContent = PRODUCTS.length.toLocaleString("fa-IR");
  }
}

window.receiveArbatiProducts = function(data) {
  try {
    showProducts(data);
  } catch (error) {
    console.error(error);

    if (countEl) {
      countEl.textContent = "خطا در اطلاعات";
    }

    if (emptyEl) {
      emptyEl.hidden = false;
      emptyEl.textContent = "اطلاعات محصولات قابل خواندن نیست.";
    }
  }
};

if (searchEl) {
  searchEl.addEventListener("input", render);
}

function openProduct(p) {
  const detail = document.createElement("div");

  detail.style.cssText =
    "position:fixed;inset:0;z-index:9999;" +
    "background:#0009;padding:15px;overflow-y:auto;" +
    "display:flex;align-items:center;justify-content:center;";

  const content = document.createElement("div");

  content.style.cssText =
    "width:100%;max-width:550px;max-height:90vh;" +
    "overflow-y:auto;background:white;padding:22px;" +
    "border-radius:16px;direction:rtl;";

  const close = document.createElement("button");
  close.textContent = "✕ بستن";
  close.style.cssText =
    "background:#d92332;color:white;border:0;" +
    "padding:9px 18px;border-radius:8px;cursor:pointer;";
  close.onclick = () => detail.remove();

  const img = document.createElement("img");
  img.alt = p.name;
  img.style.cssText =
    "display:block;width:100%;height:250px;" +
    "object-fit:contain;margin:15px auto;";

  if (p.image) {
    setProductImage(img, p.image, () => {
      img.style.display = "none";
    });
  } else {
    img.style.display = "none";
  }

  const name = document.createElement("h2");
  name.textContent = p.name;

  const price = document.createElement("h3");
  price.textContent = formatPrice(p.price);
  price.style.color = "#d92332";

  const stock = document.createElement("p");
  stock.textContent = "وضعیت: " + p.stock;

  const description = document.createElement("p");
  description.textContent =
    "توضیحات: " + (p.description || "ثبت نشده است.");

  const fullDescription = document.createElement("p");
  fullDescription.textContent =
    "مشخصات کامل: " +
    (p.fullDescription || "ثبت نشده است.");

  content.append(
    close,
    img,
    name,
    price,
    stock,
    description,
    fullDescription
  );

  detail.appendChild(content);

  detail.addEventListener("click", event => {
    if (event.target === detail) detail.remove();
  });

  document.body.appendChild(detail);
}

const script = document.createElement("script");
script.src = API_URL + "?callback=receiveArbatiProducts";

script.onerror = () => {
  if (countEl) {
    countEl.textContent = "خطا در دریافت محصولات";
  }

  if (emptyEl) {
    emptyEl.hidden = false;
    emptyEl.textContent =
      "اتصال به منبع محصولات برقرار نشد.";
  }
};

document.body.appendChild(script);
