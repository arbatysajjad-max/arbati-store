
const API_URL = "https://script.google.com/macros/s/AKfycby3XDt5t7JXcicmD4qLDejJNiXrucC8dqpZQJC8XOGvZVHzdr0BkvtQAugREO87BGc/exec";

const productsEl = document.getElementById("products");
const searchEl = document.getElementById("search");
const catsEl = document.getElementById("categories");
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty");

let PRODUCTS = [];
let active = "همه";

// تبدیل اعداد فارسی و عربی به انگلیسی
function toEnglishNumber(value) {
  return String(value ?? "")
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[٬,،]/g, "")
    .trim();
}

// نمایش قیمت به ریال
function formatPrice(value) {
  const number = Number(toEnglishNumber(value));

  return value && Number.isFinite(number)
    ? (number * 10).toLocaleString("fa-IR") + " ریال"
    : "تماس بگیرید";
}

// تبدیل لینک گوگل‌درایو به لینک مستقیم نمایش عکس
function getImageUrl(value) {
  const url = String(value || "").trim();

  if (!url) return "";

  const match = url.match(/\/file\/d\/([^/]+)/) ||
                url.match(/[?&]id=([^&]+)/);

  if (match) {
    return "https://drive.google.com/uc?export=view&id=" +
      encodeURIComponent(match[1]);
  }

  return url;
}

// نمایش عکس همراه با تصویر جایگزین در صورت خطا
function setProductImage(img, url, fallback) {
  img.onerror = () => {
    img.onerror = null;
    img.remove();
    if (fallback) fallback();
  };

  img.src = getImageUrl(url);
}

// ساخت کارت محصول
function createProductCard(p) {
  const card = document.createElement("article");
  card.className = "card";
  card.style.cursor = "pointer";
  card.onclick = () => openProduct(p);

  const photo = document.createElement("div");
  photo.className = "photo";

  if (p.image) {
    const img = document.createElement("img");
    img.alt = p.name;
    setProductImage(img, p.image, () => {
      photo.textContent = "⚡";
    });
    photo.appendChild(img);
  } else {
    photo.textContent = "⚡";
  }

  const info = document.createElement("div");
  info.className = "info";

  const title = document.createElement("h3");
  title.textContent = p.name;

  const desc = document.createElement("div");
  desc.className = "desc";
  desc.textContent = p.description;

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

// نمایش محصولات
function render() {
  if (!productsEl) return;

  const q = searchEl
    ? searchEl.value.trim().toLowerCase()
    : "";

  const list = PRODUCTS.filter(p => {
    const matchesCategory =
      active === "همه" || p.category === active;

    const searchableText =
      (p.name + " " + p.description + " " + p.fullDescription)
        .toLowerCase();

    return matchesCategory && searchableText.includes(q);
  });

  productsEl.innerHTML = "";

  list.forEach(p => {
    productsEl.appendChild(createProductCard(p));
  });

  if (countEl) {
    countEl.textContent = list.length.toLocaleString("fa-IR") + " محصول";
  }

  if (emptyEl) {
    emptyEl.hidden = list.length !== 0;
    emptyEl.textContent = "محصولی پیدا نشد.";
  }
}

// ساخت دسته‌بندی‌ها
function createCategories() {
  if (!catsEl) return;

  catsEl.innerHTML = "";

  const categories = [
    "همه",
    ...new Set(PRODUCTS.map(p => p.category).filter(Boolean))
  ];

  categories.forEach(category => {
    const button = document.createElement("button");
    button.className = "cat";
    button.textContent = category;

    if (category === active) {
      button.classList.add("active");
    }

    button.onclick = () => {
      active = category;

      catsEl.querySelectorAll("button").forEach(btn => {
        btn.classList.toggle(
          "active",
          btn.textContent === category
        );
      });

      render();
    };

    catsEl.appendChild(button);
  });
}

// دریافت اطلاعات از گوگل‌شیت
function showProducts(data) {
  if (!Array.isArray(data)) {
    throw new Error("اطلاعات محصولات معتبر نیست.");
  }

  PRODUCTS = data.map(p => ({
    name: String(p.name || "").trim(),
    category: String(p.category || "").trim(),
    price: String(p.price || "").trim(),
    stock: String(p.availability || "موجود").trim(),
    image: String(p.image || "").trim(),
    description: String(p.description || "").trim(),
    fullDescription: String(p.fullDescription || "").trim()
  })).filter(p => p.name !== "");

  createCategories();
  render();
}

// دریافت پاسخ JSONP
window.receiveArbatiProducts = function(data) {
  try {
    showProducts(data);
  } catch (error) {
    console.error("خطا در اطلاعات محصولات:", error);

    if (emptyEl) {
      emptyEl.hidden = false;
      emptyEl.textContent =
        "دریافت اطلاعات محصولات با مشکل روبه‌رو شد.";
    }
  }
};

// جست‌وجوی محصولات
if (searchEl) {
  searchEl.addEventListener("input", render);
}

// نمایش جزئیات محصول
function openProduct(p) {
  const detail = document.createElement("div");

  detail.style.cssText =
    "position:fixed;inset:0;z-index:9999;" +
    "background:#f5f5f5;padding:20px;" +
    "overflow-y:auto;direction:rtl;text-align:right;";

  const content = document.createElement("div");

  content.style.cssText =
    "max-width:650px;margin:20px auto;" +
    "background:white;padding:20px;border-radius:16px;";

  const close = document.createElement("button");
  close.textContent = "✕ بستن";
  close.style.cssText =
    "padding:10px 20px;cursor:pointer;";
  close.onclick = () => detail.remove();

  const img = document.createElement("img");
  img.alt = p.name;
  img.style.cssText =
    "display:block;width:100%;max-height:350px;" +
    "object-fit:contain;margin:20px auto;";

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
  price.style.color = "#d71920";

  const stock = document.createElement("p");
  stock.textContent = "وضعیت: " + p.stock;

  const descTitle = document.createElement("h3");
  descTitle.textContent = "توضیحات محصول";

  const desc = document.createElement("p");
  desc.textContent =
    p.description || "توضیحی ثبت نشده است.";

  const fullTitle = document.createElement("h3");
  fullTitle.textContent = "مشخصات کامل";

  const fullDesc = document.createElement("p");
  fullDesc.textContent =
    p.fullDescription || "مشخصات بیشتری ثبت نشده است.";

  content.append(
    close,
    img,
    name,
    price,
    stock,
    descTitle,
    desc,
    fullTitle,
    fullDesc
  );

  detail.appendChild(content);
  document.body.appendChild(detail);
}

// دریافت محصولات از Apps Script
const script = document.createElement("script");

script.src =
  API_URL + "?callback=receiveArbatiProducts";

script.onerror = () => {
  if (emptyEl) {
    emptyEl.hidden = false;
    emptyEl.textContent =
      "بارگذاری محصولات ناموفق بود. دوباره تلاش کنید.";
  }
};

document.body.appendChild(script);
