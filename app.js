/* ==========================================
   LILY OF KIRA
   CUSTOMER WEBSITE + OWNER DASHBOARD
========================================== */

const $ = (id) => document.getElementById(id);

const KEYS = {
    products: "lilyOfKiraProducts",
    inventory: "lilyOfKiraInventory",
    orders: "lilyOfKiraOrders",
    expenses: "lilyOfKiraExpenses"
};

/*
    DEMO OWNER LOGIN

    Username: owner
    Password: lily123

    This is front-end demo authentication.
    Do not use this as production security.
*/

const OWNER_USERNAME = "owner";
const OWNER_PASSWORD = "lily123";

const firebaseConfig = {
    apiKey: "AIzaSyDyp-OdMyi8e9BT0fav7-xy178nTBU1q8I",
    authDomain: "lily-of-kira.firebaseapp.com",
    databaseURL: "https://lily-of-kira-default-rtdb.asia-southeast1.firebasedatabase.app/",
    projectId: "lily-of-kira",
    storageBucket: "lily-of-kira.firebasestorage.app",
    messagingSenderId: "585438131768",
    appId: "1:585438131768:web:7ac7e9b28495d40b57d8cd"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

/* ==========================================
   STARTER DATA
========================================== */

const starterProducts = [
    {
        id: "bouquet-1",
        name: "Rosy Dream",
        price: 350,
        flowers: "Crepe paper roses",
        color: "Blush pink",
        wrapper: "Korean paper",
        ribbon: "Satin ribbon",
        image: "images/f1.webp",
        description: "A lovely arrangement of soft pink handmade roses, carefully wrapped for your special someone.",
        published: true
    },
    {
        id: "bouquet-2",
        name: "Everlasting Bloom",
        price: 450,
        flowers: "Yarn flowers",
        color: "Cream and pink",
        wrapper: "Premium wrapping",
        ribbon: "Satin ribbon",
        image: "images/f2.webp",
        description: "A sweet handmade bouquet that brings warmth and beauty to any occasion.",
        published: true
    },
    {
        id: "bouquet-3",
        name: "Pink Elegance",
        price: 500,
        flowers: "Crepe paper flowers",
        color: "Dusty pink",
        wrapper: "Layered Korean paper",
        ribbon: "Decorative ribbon",
        image: "images/f3.webp",
        description: "An elegant bouquet designed to make birthdays, anniversaries, and celebrations memorable.",
        published: true
    },
    {
        id: "bouquet-4",
        name: "Sweet Petals",
        price: 300,
        flowers: "Handmade flowers",
        color: "Pastel colors",
        wrapper: "Matte wrapper",
        ribbon: "Satin ribbon",
        image: "images/f4.webp",
        description: "A charming little arrangement made for thoughtful surprises and everyday celebrations.",
        published: true
    },
    {
        id: "bouquet-5",
        name: "Forever Yours",
        price: 550,
        flowers: "Yarn and crepe flowers",
        color: "Rose pink",
        wrapper: "Premium paper",
        ribbon: "Satin ribbon",
        image: "images/f5.webp",
        description: "A beautiful handcrafted bouquet made to express love and appreciation.",
        published: true
    }
];

const starterInventory = [
    {
        id: "inv-1",
        name: "Blush crepe paper roll",
        category: "Flowers",
        qty: 18,
        reorder: 6,
        unitCost: 35,
        unit: "rolls"
    },
    {
        id: "inv-2",
        name: "Milk cotton yarn (pink)",
        category: "Flowers",
        qty: 4,
        reorder: 5,
        unitCost: 65,
        unit: "skeins"
    },
    {
        id: "inv-3",
        name: "Korean wrapper sheet",
        category: "Wrapper",
        qty: 25,
        reorder: 8,
        unitCost: 18,
        unit: "sheets"
    },
    {
        id: "inv-4",
        name: "Satin ribbon spool",
        category: "Ribbon",
        qty: 10,
        reorder: 4,
        unitCost: 30,
        unit: "spools"
    }
];

const starterOrders = [
    {
        id: "ord-1",
        customer: "Rhea Santos",
        bouquetId: "bouquet-1",
        bouquetName: "Rosy Dream",
        qty: 2,
        unitPrice: 350,
        status: "Completed",
        date: "2026-11-28"
    },
    {
        id: "ord-2",
        customer: "Marco Villanueva",
        bouquetId: "bouquet-2",
        bouquetName: "Everlasting Bloom",
        qty: 1,
        unitPrice: 450,
        status: "Pending",
        date: "2026-12-03"
    }
];

const starterExpenses = [
    {
        id: "exp-1",
        title: "Initial yarn & crepe stock bundle",
        category: "Supplies",
        amount: 650,
        date: "2026-11-20"
    },
    {
        id: "exp-2",
        title: "Packaging & delivery supplies",
        category: "Packaging",
        amount: 220,
        date: "2026-11-25"
    }
];

/* ==========================================
   STORAGE & FORMATTING HELPERS
========================================== */

let uploadedImageData = "";

function loadList(storageKey, fallbackList) {
    // Local storage is only a temporary display cache.
    // Firebase is the source of truth and will replace this data on startup.
    try {
        const saved = localStorage.getItem(storageKey);
        if (saved !== null) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (error) {
        console.warn(`Could not load ${storageKey} cache:`, error);
    }
    return [...fallbackList];
}

function persistList(storageKey, list) {
    // Write to Firebase first. Cache only after Firebase confirms the write.
    return db.ref(`lilyOfKira/${storageKey}`).set(list)
        .then(() => {
            try {
                localStorage.setItem(storageKey, JSON.stringify(list));
            } catch (error) {
                console.warn("Local cache warning:", error);
            }
            return true;
        })
        .catch((error) => {
            console.error(`Cloud sync error for ${storageKey}:`, error);
            alert("Could not save to Firebase. Check your internet connection and Firebase Realtime Database rules.");
            return false;
        });
}

function firebaseValueToArray(value) {
    if (Array.isArray(value)) return value;

    if (value && typeof value === "object") {
        return Object.keys(value)
            .sort((a, b) => Number(a) - Number(b))
            .map(key => value[key])
            .filter(item => item !== null && item !== undefined);
    }

    return [];
}

function startCloudSync() {
    const syncMap = {
        [KEYS.products]: {
            fallback: starterProducts,
            apply: (data) => {
                products = data;
                renderPublicProducts();
                syncBouquetSelectors();
            }
        },
        [KEYS.inventory]: {
            fallback: starterInventory,
            apply: (data) => {
                inventory = data;
                syncCalculatorMaterials();
            }
        },
        [KEYS.orders]: {
            fallback: starterOrders,
            apply: (data) => {
                orders = data;
            }
        },
        [KEYS.expenses]: {
            fallback: starterExpenses,
            apply: (data) => {
                expenses = data;
            }
        }
    };

    Object.entries(syncMap).forEach(([key, config]) => {
        db.ref(`lilyOfKira/${key}`).on("value", (snapshot) => {
            if (!snapshot.exists()) {
                // Seed only a genuinely new Firebase node.
                // Never restore data from stale localStorage.
                db.ref(`lilyOfKira/${key}`).set(config.fallback).catch(error => {
                    console.error(`Could not initialize ${key}:`, error);
                });
                return;
            }

            const cloudData = firebaseValueToArray(snapshot.val());

            try {
                localStorage.setItem(key, JSON.stringify(cloudData));
            } catch (error) {
                console.warn("Local cache warning:", error);
            }

            config.apply(cloudData);

            if ($("adminView") && !$("adminView").hidden) {
                renderAllAdminModules();
            }
        }, (error) => {
            console.error(`Firebase read error for ${key}:`, error);
        });
    });
}

// Data is first loaded from the local cache for an immediate display.
// Firebase listeners replace this temporary data with the cloud data.
let products = loadList(KEYS.products, starterProducts);
let inventory = loadList(KEYS.inventory, starterInventory);
let orders = loadList(KEYS.orders, starterOrders);
let expenses = loadList(KEYS.expenses, starterExpenses);

function saveProducts() {
    return persistList(KEYS.products, products);
}

function saveInventory() {
    return persistList(KEYS.inventory, inventory);
}

function saveOrders() {
    return persistList(KEYS.orders, orders);
}

function saveExpenses() {
    return persistList(KEYS.expenses, expenses);
}

function formatPrice(amount) {
    return new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
}

function formatPercent(value) {
    if (!Number.isFinite(value)) return "0.0%";
    return `${value.toFixed(1)}%`;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function readImageFile(file, maxWidth = 800, quality = 0.78) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            const img = new Image();

            img.onload = () => {
                const scale = Math.min(1, maxWidth / img.width);
                const canvas = document.createElement("canvas");

                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);

                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                const compressed = canvas.toDataURL("image/webp", quality);

                resolve(compressed.startsWith("data:image/webp")
                    ? compressed
                    : canvas.toDataURL("image/jpeg", quality));
            };

            img.onerror = () => reject(new Error("Could not process image."));
            img.src = String(reader.result || "");
        };

        reader.onerror = () => reject(new Error("Could not read image file."));
        reader.readAsDataURL(file);
    });
}

function safeImage(image) {
    const value = String(image || "").trim();

    if (!value) return "images/f1.webp";

    if (/^(https?:\/\/|images\/|\.\/images\/|data:image\/(?:png|jpe?g|webp|gif);base64,)/i.test(value)) {
        return value;
    }

    return "images/f1.webp";
}

function imageMarkup(image, name) {
    const src = escapeHTML(safeImage(image));
    const alt = escapeHTML(name);

    return `
        <img src="${src}" alt="${alt}"
             loading="lazy"
             onerror="this.onerror=null;this.src='images/f1.webp';">
    `;
}

/* ==========================================
   CUSTOMER COLLECTION & MODALS
========================================== */

function createProductCard(product) {
    return `
        <article class="product-card">
            <div class="product-image">
                ${imageMarkup(product.image, product.name)}
            </div>

            <div class="product-info">
                <span class="product-category">
                    ${escapeHTML(product.flowers || "Handcrafted bouquet")}
                </span>

                <h3>${escapeHTML(product.name)}</h3>

                <p>${escapeHTML(product.description || "A beautiful handmade bouquet.")}</p>

                <div class="product-bottom">
                    <span class="product-price">
                        ${formatPrice(product.price)}
                    </span>

                    <button class="product-view-btn"
                            data-product="${escapeHTML(product.id)}">
                        View details ↗
                    </button>
                </div>
            </div>
        </article>
    `;
}

function renderPublicProducts() {
    const featuredGrid = $("featuredGrid");
    const catalogGrid = $("catalogGrid");

    if (!featuredGrid) return;

    const published = products.filter(product => product.published);

    if (published.length === 0) {
        featuredGrid.innerHTML = `
            <div class="loading-message">
                Our collection is being prepared. Please check back soon. ♡
            </div>
        `;

        if (catalogGrid) {
            catalogGrid.innerHTML = `
                <div class="empty-state">No bouquets are available right now.</div>
            `;
        }

        return;
    }

    featuredGrid.innerHTML = published.map(createProductCard).join("");

    if (catalogGrid) {
        catalogGrid.innerHTML = published.map(createProductCard).join("");
    }
}

function showProductDetails(productId) {
    const product = products.find(item => item.id === productId);

    if (!product || !product.published) return;

    $("productDetails").innerHTML = `
        <div class="details-layout">
            <div>
                ${imageMarkup(product.image, product.name)}
            </div>

            <div>
                <div class="section-label">LILY OF KIRA COLLECTION</div>

                <h2>${escapeHTML(product.name)}</h2>

                <div class="details-price">
                    ${formatPrice(product.price)}
                </div>

                <p>${escapeHTML(product.description || "A beautiful handmade bouquet.")}</p>

                <div class="details-meta">
                    <div>✿ Flower type: ${escapeHTML(product.flowers || "Handmade flowers")}</div>
                    <div>♡ Color: ${escapeHTML(product.color || "Custom")}</div>
                    <div>✧ Wrapper: ${escapeHTML(product.wrapper || "Custom")}</div>
                    <div>✿ Ribbon: ${escapeHTML(product.ribbon || "Custom")}</div>
                </div>

                <button class="primary-btn full-btn"
                        data-close="detailsModal">
                    Lovely! <span>♡</span>
                </button>
            </div>
        </div>
    `;

    openModal("detailsModal");
}

function openModal(id) {
    const modal = $(id);
    if (modal) modal.classList.add("active");
}

function closeModal(id) {
    const modal = $(id);
    if (modal) modal.classList.remove("active");
}

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        closeModal(button.dataset.close);
    });
});

document.querySelectorAll(".modal-overlay").forEach(modal => {
    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            modal.classList.remove("active");
        }
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        document.querySelectorAll(".modal-overlay.active").forEach(modal => {
            modal.classList.remove("active");
        });
    }
});

$("customerBtn").addEventListener("click", () => openModal("customerModal"));
$("viewAllBtn").addEventListener("click", () => openModal("customerModal"));

document.addEventListener("click", event => {
    const productButton = event.target.closest("[data-product]");

    if (productButton) {
        showProductDetails(productButton.dataset.product);
    }
});

$("mobileMenu").addEventListener("click", () => {
    $("mainNav").classList.toggle("open");
});

document.querySelectorAll("#mainNav a").forEach(link => {
    link.addEventListener("click", () => {
        $("mainNav").classList.remove("open");
    });
});

/* ==========================================
   OWNER LOGIN & NAVIGATION
========================================== */

function openAdminDashboard() {
    $("publicSite").hidden = true;
    $("adminView").hidden = false;

    showAdminSection("overviewSection");
    renderAllAdminModules();
}

function closeAdminDashboard() {
    // This is a demo front-end login. Use Firebase Authentication for real security.
    sessionStorage.removeItem("lilyOfKiraOwnerSession");

    $("adminView").hidden = true;
    $("publicSite").hidden = false;
}

$("loginBtn").addEventListener("click", () => {
    $("loginError").textContent = "";
    $("loginForm").reset();

    openModal("loginModal");

    setTimeout(() => {
        $("username").focus();
    }, 50);
});

$("loginForm").addEventListener("submit", event => {
    event.preventDefault();

    const username = $("username").value.trim();
    const password = $("password").value;

    if (username === OWNER_USERNAME && password === OWNER_PASSWORD) {
        sessionStorage.setItem("lilyOfKiraOwnerSession", "true");

        closeModal("loginModal");
        openAdminDashboard();
    } else {
        $("loginError").textContent =
            "Incorrect username or password. Please try again.";
    }
});

$("logoutBtn").addEventListener("click", () => {
    closeAdminDashboard();
});

function showAdminSection(sectionId) {
    document.querySelectorAll(".admin-section").forEach(section => {
        section.hidden = section.id !== sectionId;
    });

    document.querySelectorAll(".side-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.section === sectionId
        );
    });
}

document.querySelectorAll("[data-section]").forEach(button => {
    button.addEventListener("click", () => {
        showAdminSection(button.dataset.section);
    });
});

/* ==========================================
   FINANCIAL METRICS HELPERS
========================================== */

function getFinancialSummary() {
    const totalRevenue = orders.reduce(
        (sum, order) =>
            sum + (Number(order.qty) || 0) * (Number(order.unitPrice) || 0),
        0
    );

    const totalExpenses = expenses.reduce(
        (sum, exp) => sum + (Number(exp.amount) || 0),
        0
    );

    const netProfit = totalRevenue - totalExpenses;
    const roiPct = totalExpenses > 0
        ? (netProfit / totalExpenses) * 100
        : 0;

    const profitMarginPct = totalRevenue > 0
        ? (netProfit / totalRevenue) * 100
        : 0;

    return {
        totalRevenue,
        totalExpenses,
        netProfit,
        roiPct,
        profitMarginPct
    };
}

function renderOverview() {
    const publishedCount = products.filter(p => p.published).length;
    const hiddenCount = products.length - publishedCount;
    const fin = getFinancialSummary();

    $("totalCount").textContent = products.length;

    $("overviewPublishedCaption").textContent =
        `${publishedCount} published · ${hiddenCount} hidden`;

    $("overviewSalesTotal").textContent = formatPrice(fin.totalRevenue);
    $("overviewOrdersCaption").textContent = `${orders.length} orders recorded`;

    $("overviewNetProfit").textContent = formatPrice(fin.netProfit);
    $("overviewRoiCaption").textContent = `${formatPercent(fin.roiPct)} ROI`;
}

/* ==========================================
   1. INVENTORY MANAGEMENT
========================================== */

function renderInventory() {
    const lowStockItems = inventory.filter(
        item => (Number(item.qty) || 0) <= (Number(item.reorder) || 0)
    );

    const totalStockValue = inventory.reduce(
        (sum, item) =>
            sum + (Number(item.qty) || 0) * (Number(item.unitCost) || 0),
        0
    );

    $("invItemCount").textContent = inventory.length;
    $("invLowCount").textContent = lowStockItems.length;
    $("invTotalValue").textContent = formatPrice(totalStockValue);

    const listEl = $("inventoryList");

    if (inventory.length === 0) {
        listEl.innerHTML = `<div class="empty-state">No inventory items yet.</div>`;
        return;
    }

    listEl.innerHTML = inventory.map(item => {
        const isLow =
            (Number(item.qty) || 0) <= (Number(item.reorder) || 0);

        const badgeClass = isLow
            ? "status-pill hidden-status"
            : "status-pill";

        const badgeText = isLow ? "Low stock" : "In stock";
        const unitLabel = escapeHTML(item.unit || "pcs");

        return `
            <div class="admin-product-row ledger-row">
                <div>
                    <h3>${escapeHTML(item.name)}</h3>
                    <p>
                        ${escapeHTML(item.category || "Supplies")} ·
                        Stock: <strong>${Number(item.qty) || 0}</strong> ${unitLabel} ·
                        Alert at ≤ ${Number(item.reorder) || 0} ·
                        Unit cost: ${formatPrice(item.unitCost)}
                    </p>
                </div>

                <span class="${badgeClass}">${badgeText}</span>

                <div class="row-actions">
                    <button type="button"
                            data-inv-adjust="${escapeHTML(item.id)}"
                            data-delta="1">+1</button>

                    <button type="button"
                            data-inv-adjust="${escapeHTML(item.id)}"
                            data-delta="-1">-1</button>

                    <button type="button"
                            class="delete-btn"
                            data-inv-delete="${escapeHTML(item.id)}">Delete</button>
                </div>
            </div>
        `;
    }).join("");
}

$("inventoryForm").addEventListener("submit", event => {
    event.preventDefault();

    const newItem = {
        id: `inv-${Date.now()}`,
        name: $("invName").value.trim(),
        category: $("invCategory").value.trim() || "Supplies",
        qty: Math.max(0, Number($("invQty").value) || 0),
        reorder: Math.max(0, Number($("invReorder").value) || 0),
        unitCost: Math.max(0, Number($("invUnitCost").value) || 0),
        unit: $("invUnit").value.trim() || "pcs"
    };

    if (!newItem.name) return;

    inventory.unshift(newItem);

    if (saveInventory()) {
        renderInventory();
        syncCalculatorMaterials();
        renderCalcMaterialsList();
        recalculatePrice();

        $("inventoryForm").reset();
    }
});

document.addEventListener("click", event => {
    const adjustBtn = event.target.closest("[data-inv-adjust]");

    if (adjustBtn) {
        const id = adjustBtn.dataset.invAdjust;
        const delta = Number(adjustBtn.dataset.delta) || 0;
        const item = inventory.find(entry => entry.id === id);

        if (!item) return;

        item.qty = Math.max(0, (Number(item.qty) || 0) + delta);

        saveInventory();
        renderInventory();
        syncCalculatorMaterials();
        recalculatePrice();

        return;
    }

    const deleteBtn = event.target.closest("[data-inv-delete]");

    if (deleteBtn) {
        const id = deleteBtn.dataset.invDelete;

        inventory = inventory.filter(entry => entry.id !== id);

        saveInventory();
        renderInventory();
        syncCalculatorMaterials();
        renderCalcMaterialsList();
        recalculatePrice();
    }
});

/* ==========================================
   2. BOUQUET MANAGEMENT
========================================== */

function renderAdminProductLists() {
    const dashboardList = $("dashboardProductList");
    const adminList = $("adminProductList");

    if (products.length === 0) {
        const empty = `
            <div class="empty-state">
                No bouquets added yet. Start by adding your first creation. ♡
            </div>
        `;

        dashboardList.innerHTML = empty;
        adminList.innerHTML = empty;

        return;
    }

    const buildRow = (product, showActions = true) => {
        const statusClass = product.published ? "" : "hidden-status";
        const statusText = product.published ? "Published" : "Hidden";

        const actionsMarkup = showActions
            ? `
                <div class="row-actions">
                    <button type="button"
                            data-edit="${escapeHTML(product.id)}">Edit</button>

                    <button type="button"
                            class="delete-btn"
                            data-delete="${escapeHTML(product.id)}">
                        Delete
                    </button>
                </div>
            `
            : "";

        return `
            <div class="admin-product-row ${showActions ? "" : "overview-row"}">
                ${imageMarkup(product.image, product.name)}

                <div>
                    <h3>${escapeHTML(product.name)}</h3>
                    <p>${escapeHTML(product.flowers || "Handmade bouquet")}</p>
                </div>

                <span class="admin-product-price">
                    ${formatPrice(product.price)}
                </span>

                <span class="status-pill ${statusClass}">
                    ${statusText}
                </span>

                ${actionsMarkup}
            </div>
        `;
    };

    dashboardList.innerHTML =
        products.map(item => buildRow(item, false)).join("");

    adminList.innerHTML =
        products.map(item => buildRow(item, true)).join("");
}

function syncBouquetSelectors() {
    const calcSelect = $("calcBouquetSelect");
    const orderSelect = $("orderBouquetSelect");
    const currentOrderVal = orderSelect.value;

    calcSelect.innerHTML =
        `<option value="">-- Custom calculation --</option>` +
        products.map(p => `
            <option value="${escapeHTML(p.id)}">
                ${escapeHTML(p.name)} (${formatPrice(p.price)})
            </option>
        `).join("");

    orderSelect.innerHTML = products.length
        ? products.map(p => `
            <option value="${escapeHTML(p.id)}"
                    data-price="${Number(p.price) || 0}">
                ${escapeHTML(p.name)}
            </option>
        `).join("")
        : `<option value="" data-price="0">Custom Bouquet</option>`;

    if (currentOrderVal && products.some(p => p.id === currentOrderVal)) {
        orderSelect.value = currentOrderVal;
    }

    const selectedOption = orderSelect.selectedOptions?.[0];

    if (selectedOption && !$("orderUnitPrice").dataset.manual) {
        $("orderUnitPrice").value = selectedOption.dataset.price || 0;
    }
}

$("productImage").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
        uploadedImageData = await readImageFile(file);
    } catch (error) {
        console.error(error);
        alert("Could not load that image from your device.");
    }
});

function openProductEditor(product = null) {
    $("productForm").reset();

    uploadedImageData = product?.image || "";

    $("productId").value = product?.id || "";
    $("productName").value = product?.name || "";
    $("productPrice").value = product?.price ?? "";
    $("productFlowers").value = product?.flowers || "";
    $("productColor").value = product?.color || "";
    $("productWrapper").value = product?.wrapper || "";
    $("productRibbon").value = product?.ribbon || "";
    $("productDescription").value = product?.description || "";

    $("productPublished").checked = product
        ? Boolean(product.published)
        : true;

    $("editorTitle").innerHTML = product
        ? 'Edit your <em>bouquet.</em>'
        : 'Add a <em>new bouquet.</em>';

    openModal("productEditor");
}

$("addProductBtn").addEventListener("click", () => openProductEditor());
$("quickAddBtn").addEventListener("click", () => openProductEditor());

$("productForm").addEventListener("submit", event => {
    event.preventDefault();

    const id = $("productId").value;

    const productData = {
        id: id || `bouquet-${Date.now()}`,
        name: $("productName").value.trim(),
        price: Number($("productPrice").value),
        flowers: $("productFlowers").value.trim(),
        color: $("productColor").value.trim(),
        wrapper: $("productWrapper").value.trim(),
        ribbon: $("productRibbon").value.trim(),
        image: uploadedImageData || "images/f1.webp",
        description: $("productDescription").value.trim(),
        published: $("productPublished").checked
    };

    if (
        !productData.name ||
        !Number.isFinite(productData.price) ||
        productData.price < 0
    ) {
        alert("Please enter a valid bouquet name and price.");
        return;
    }

    const previousProducts = [...products];

    if (id) {
        const index = products.findIndex(product => product.id === id);

        if (index !== -1) {
            products[index] = productData;
        }
    } else {
        products.unshift(productData);
    }

    if (!saveProducts()) {
        products = previousProducts;
        return;
    }

    renderPublicProducts();
    renderOverview();
    renderAdminProductLists();
    syncBouquetSelectors();

    closeModal("productEditor");

    uploadedImageData = "";
    $("productForm").reset();
});

document.addEventListener("click", event => {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    if (editButton) {
        const product = products.find(
            item => item.id === editButton.dataset.edit
        );

        if (product) {
            openProductEditor(product);
        }
    }

    if (deleteButton) {
        const productId = deleteButton.dataset.delete;
        const product = products.find(item => item.id === productId);

        if (!product) return;

        const confirmed = confirm(
            `Are you sure you want to delete "${product.name}"?`
        );

        if (!confirmed) return;

        const previousProducts = [...products];

        products = products.filter(item => item.id !== productId);

        renderPublicProducts();
        renderOverview();
        renderAdminProductLists();
        syncBouquetSelectors();

        saveProducts().then(saved => {
            if (!saved) {
                products = previousProducts;

                renderPublicProducts();
                renderAllAdminModules();
            }
        });
    }
});

/* ==========================================
   3. PRICE CALCULATOR
========================================== */

let calcMaterialsUsed = [];
let lastCalculatedPrice = 350;
let lastCalculatedUnitCost = 185;

function getCalcMode() {
    return $("calcModeSelect")?.value || "bouquet";
}

function getCalcOrderMultiplier() {
    const mode = getCalcMode();

    if (mode === "bulk") {
        return Math.max(1, Number($("calcOrderQty")?.value) || 1);
    }

    return 1;
}

function syncCalculatorMaterials() {
    const select = $("calcMaterialSelect");

    if (!select) return;

    if (!Array.isArray(inventory) || inventory.length === 0) {
        select.innerHTML = `
            <option value="">
                -- No inventory items yet (enter manual material cost below) --
            </option>
        `;
        return;
    }

    select.innerHTML = `
        <option value="">-- Select material from inventory --</option>
    ` + inventory.map(item => {
        const unitCost = Number(item.unitCost) || 0;
        const unit = escapeHTML(item.unit || "pcs");
        const qty = Number(item.qty) || 0;

        return `
            <option value="${escapeHTML(item.id)}">
                ${escapeHTML(item.name)} · ${formatPrice(unitCost)}/${unit}
                (${qty} ${unit} left)
            </option>
        `;
    }).join("");
}

function getLiveMaterialLineCost(entry) {
    const invItem = inventory.find(i => i.id === entry.inventoryId);

    const unitCost = invItem
        ? (Number(invItem.unitCost) || 0)
        : (Number(entry.fallbackUnitCost) || 0);

    const qtyUsed = Math.max(0, Number(entry.qtyUsed) || 0);

    const wastageFactor =
        1 + Math.max(0, Number(entry.wastagePct) || 0) / 100;

    const label = invItem
        ? invItem.name
        : (entry.name || "Material");

    const unit = invItem
        ? (invItem.unit || "pcs")
        : (entry.unit || "pcs");

    return {
        label,
        unit,
        qtyUsed,
        unitCost,
        total: unitCost * qtyUsed * wastageFactor
    };
}

function renderCalcMaterialsList() {
    const listEl = $("calcMaterialsList");

    if (!listEl) return;

    if (calcMaterialsUsed.length === 0) {
        listEl.innerHTML = `
            <div class="empty-state">
                No inventory materials added yet. Add materials above or use manual material cost below.
            </div>
        `;
        return;
    }

    listEl.innerHTML = calcMaterialsUsed.map((entry, idx) => {
        const line = getLiveMaterialLineCost(entry);

        return `
            <div class="admin-product-row ledger-row">
                <div>
                    <h3>${escapeHTML(line.label)}</h3>
                    <p>
                        ${line.qtyUsed} ${escapeHTML(line.unit)} ×
                        ${formatPrice(line.unitCost)}
                        (+${Number(entry.wastagePct) || 0}% wastage)
                    </p>
                </div>

                <span class="admin-product-price">
                    ${formatPrice(line.total)}
                </span>

                <div class="row-actions">
                    <button type="button"
                            class="delete-btn"
                            data-calc-mat-remove="${idx}">
                        Remove
                    </button>
                </div>
            </div>
        `;
    }).join("");
}

function recalculatePrice() {
    const mode = getCalcMode();
    const multiplier = getCalcOrderMultiplier();

    const inventoryMaterialsTotal = calcMaterialsUsed.reduce(
        (sum, entry) => sum + getLiveMaterialLineCost(entry).total,
        0
    );

    const manualMaterials =
        Math.max(0, Number($("calcMaterialsCost")?.value) || 0);

    const materials =
        calcMaterialsUsed.length > 0 && manualMaterials === 0
            ? inventoryMaterialsTotal
            : (
                calcMaterialsUsed.length > 0
                    ? inventoryMaterialsTotal + manualMaterials
                    : manualMaterials
            );

    const packaging =
        Math.max(0, Number($("calcPackagingCost")?.value) || 0);

    const hours = Math.max(0, Number($("calcHours")?.value) || 0);
    const minutes = Math.max(0, Number($("calcMinutes")?.value) || 0);

    const totalLaborHours = hours + minutes / 60;

    const rate =
        Math.max(0, Number($("calcHourlyRate")?.value) || 0);

    const laborCost = totalLaborHours * rate;

    const electricity =
        Math.max(0, Number($("calcElectricity")?.value) || 0);

    const overhead =
        Math.max(0, Number($("calcOverhead")?.value) || 0);

    const unitProductionCost =
        materials + packaging + laborCost + electricity + overhead;

    const totalProductionCost = unitProductionCost * multiplier;

    const pricingMode = $("calcPricingType")?.value || "margin";

    const ratePct = Math.min(
        95,
        Math.max(0, Number($("calcMargin")?.value) || 0)
    );

    let rawUnitSellingPrice = unitProductionCost;

    if (pricingMode === "markup") {
        rawUnitSellingPrice =
            unitProductionCost * (1 + ratePct / 100);
    } else {
        rawUnitSellingPrice = ratePct < 95
            ? unitProductionCost / (1 - ratePct / 100)
            : unitProductionCost;
    }

    const roundWholePeso = Boolean($("calcRoundPeso")?.checked);

    const unitSellingPrice = roundWholePeso
        ? Math.ceil(rawUnitSellingPrice)
        : Number(rawUnitSellingPrice.toFixed(2));

    const totalSellingPrice = unitSellingPrice * multiplier;

    const totalProfit =
        totalSellingPrice - totalProductionCost;

    const markupPct = totalProductionCost > 0
        ? (totalProfit / totalProductionCost) * 100
        : 0;

    const marginPct = totalSellingPrice > 0
        ? (totalProfit / totalSellingPrice) * 100
        : 0;

    lastCalculatedUnitCost =
        Number(unitProductionCost.toFixed(2));

    lastCalculatedPrice = unitSellingPrice;

    if ($("calcTotalCost")) {
        $("calcTotalCost").textContent =
            formatPrice(totalProductionCost);
    }

    if ($("calcSuggestedPrice")) {
        $("calcSuggestedPrice").textContent =
            formatPrice(totalSellingPrice);
    }

    if ($("calcProfitPerUnit")) {
        $("calcProfitPerUnit").textContent =
            formatPrice(totalProfit);
    }

    if ($("calcMarkupPct")) {
        $("calcMarkupPct").textContent =
            `${formatPercent(markupPct)} markup · ${formatPercent(marginPct)} margin`;
    }

    const modeLabel = mode === "flower"
        ? "Per Flower"
        : mode === "bulk"
            ? `Bulk Order (${multiplier} pcs · ${formatPrice(unitSellingPrice)}/pc)`
            : "Per Bouquet";

    if ($("calcFormulaNote")) {
        $("calcFormulaNote").textContent =
            `${modeLabel} · Materials: ${formatPrice(materials * multiplier)} · Labor: ${formatPrice(laborCost * multiplier)}`;
    }

    if ($("calcWarningNote")) {
        if (totalProfit <= 0) {
            $("calcWarningNote").textContent =
                "⚠ Warning: Selling price does not cover production cost.";
        } else if (marginPct < 20) {
            $("calcWarningNote").textContent =
                `⚠ Low margin (${formatPercent(marginPct)}): Consider raising markup or reducing material/labor cost.`;
        } else {
            $("calcWarningNote").textContent = "";
        }
    }
}

$("addCalcMaterialBtn")?.addEventListener("click", () => {
    const invId = $("calcMaterialSelect")?.value;

    const qtyUsed =
        Math.max(0, Number($("calcMaterialQty")?.value) || 0);

    const wastagePct =
        Math.max(0, Number($("calcMaterialWastage")?.value) || 0);

    if (!invId || qtyUsed <= 0) {
        alert("Select an inventory material and enter a quantity greater than 0.");
        return;
    }

    const item = inventory.find(i => i.id === invId);

    if (!item) return;

    calcMaterialsUsed.push({
        inventoryId: item.id,
        name: item.name,
        unit: item.unit || "pcs",
        fallbackUnitCost: Number(item.unitCost) || 0,
        qtyUsed,
        wastagePct
    });

    if ($("calcMaterialsCost")) {
        $("calcMaterialsCost").value = "";
    }

    $("calcMaterialQty").value = "1";

    renderCalcMaterialsList();
    recalculatePrice();
});

document.addEventListener("click", event => {
    const removeBtn = event.target.closest("[data-calc-mat-remove]");

    if (!removeBtn) return;

    const index = Number(removeBtn.dataset.calcMatRemove);

    if (
        Number.isInteger(index) &&
        index >= 0 &&
        index < calcMaterialsUsed.length
    ) {
        calcMaterialsUsed.splice(index, 1);

        renderCalcMaterialsList();
        recalculatePrice();
    }
});

[
    "calcModeSelect",
    "calcOrderQty",
    "calcMaterialsCost",
    "calcPackagingCost",
    "calcHours",
    "calcMinutes",
    "calcHourlyRate",
    "calcElectricity",
    "calcOverhead",
    "calcPricingType",
    "calcMargin",
    "calcRoundPeso"
].forEach(id => {
    const el = $(id);

    if (!el) return;

    el.addEventListener("input", recalculatePrice);
    el.addEventListener("change", recalculatePrice);
});

$("calcBouquetSelect")?.addEventListener("change", () => {
    const selected = products.find(
        p => p.id === $("calcBouquetSelect").value
    );

    if (selected) {
        const estBase =
            Math.max(50, (Number(selected.price) || 300) * 0.55);

        if ($("calcMaterialsCost") && calcMaterialsUsed.length === 0) {
            $("calcMaterialsCost").value =
                Number((estBase * 0.7).toFixed(2));
        }

        if ($("calcPackagingCost")) {
            $("calcPackagingCost").value =
                Number((estBase * 0.3).toFixed(2));
        }
    }

    recalculatePrice();
});

$("applyCalcToBouquetBtn")?.addEventListener("click", () => {
    const targetId = $("calcBouquetSelect")?.value;

    if (!targetId) {
        alert("Select a bouquet from the dropdown first.");
        return;
    }

    const product = products.find(p => p.id === targetId);

    if (!product) return;

    product.price = lastCalculatedPrice;

    saveProducts();

    renderPublicProducts();
    renderAdminProductLists();
    syncBouquetSelectors();

    alert(
        `Updated "${product.name}" price to ${formatPrice(lastCalculatedPrice)}.`
    );
});

$("saveCalcAsBouquetBtn")?.addEventListener("click", () => {
    const selected = products.find(
        p => p.id === $("calcBouquetSelect")?.value
    );

    const defaultName = selected
        ? `${selected.name} (Custom)`
        : "Custom Bloom Bouquet";

    const name = prompt(
        "Enter a name for this calculated bouquet:",
        defaultName
    );

    if (!name || !name.trim()) return;

    const newBouquet = {
        id: `bouquet-${Date.now()}`,
        name: name.trim(),
        price: lastCalculatedPrice,
        flowers: selected?.flowers || "Handcrafted arrangement",
        color: selected?.color || "Custom",
        wrapper: selected?.wrapper || "Custom wrapper",
        ribbon: selected?.ribbon || "Satin ribbon",
        image: selected?.image || "images/f1.webp",
        description: `Calculated unit cost: ${formatPrice(lastCalculatedUnitCost)}. Crafted for Lily of Kira.`,
        published: true
    };

    products.unshift(newBouquet);

    if (saveProducts()) {
        renderPublicProducts();
        renderOverview();
        renderAdminProductLists();
        syncBouquetSelectors();

        alert(
            `Saved "${newBouquet.name}" at ${formatPrice(newBouquet.price)}.`
        );
    }
});

$("logCalcExpenseBtn")?.addEventListener("click", () => {
    const totalCost =
        lastCalculatedUnitCost * getCalcOrderMultiplier();

    if (totalCost <= 0) {
        alert("Enter cost values before logging a production expense.");
        return;
    }

    const selected = products.find(
        p => p.id === $("calcBouquetSelect")?.value
    );

    const label = selected
        ? `${selected.name} production cost`
        : "Bouquet production cost";

    expenses.unshift({
        id: `exp-${Date.now()}`,
        title: label,
        category: "Production",
        amount: Number(totalCost.toFixed(2)),
        date: new Date().toISOString().slice(0, 10)
    });

    if (saveExpenses()) {
        renderFinance();
        renderOverview();
        renderReports();

        alert(
            `Logged ${formatPrice(totalCost)} under Expenses & Profits.`
        );
    }
});

/* ==========================================
   4. ORDERS AND SALES
========================================== */

$("orderBouquetSelect").addEventListener("change", () => {
    const selectedOption =
        $("orderBouquetSelect").selectedOptions?.[0];

    if (selectedOption) {
        $("orderUnitPrice").value =
            selectedOption.dataset.price || 0;

        delete $("orderUnitPrice").dataset.manual;
    }
});

$("orderUnitPrice").addEventListener("input", () => {
    $("orderUnitPrice").dataset.manual = "true";
});

function renderOrders() {
    const grossTotal = orders.reduce(
        (sum, o) =>
            sum + (Number(o.qty) || 0) * (Number(o.unitPrice) || 0),
        0
    );

    const completedCount =
        orders.filter(o => o.status === "Completed").length;

    const pendingCount =
        orders.filter(o => o.status !== "Completed").length;

    $("ordersGrossTotal").textContent = formatPrice(grossTotal);
    $("ordersCompletedCount").textContent = completedCount;
    $("ordersPendingCount").textContent = pendingCount;

    const listEl = $("ordersList");

    if (orders.length === 0) {
        listEl.innerHTML =
            `<div class="empty-state">No orders recorded yet.</div>`;
        return;
    }

    listEl.innerHTML = orders.map(order => {
        const lineTotal =
            (Number(order.qty) || 0) * (Number(order.unitPrice) || 0);

        const isCompleted = order.status === "Completed";

        const statusClass = isCompleted
            ? "status-pill"
            : "status-pill hidden-status";

        return `
            <div class="admin-product-row ledger-row">
                <div>
                    <h3>
                        ${escapeHTML(order.customer)} —
                        ${escapeHTML(order.bouquetName)}
                    </h3>

                    <p>
                        Qty: ${Number(order.qty) || 0} ×
                        ${formatPrice(order.unitPrice)} ·
                        Date: ${escapeHTML(order.date || "—")}
                    </p>
                </div>

                <span class="${statusClass}">
                    ${escapeHTML(order.status)} · ${formatPrice(lineTotal)}
                </span>

                <div class="row-actions">
                    <button type="button"
                            data-order-toggle="${escapeHTML(order.id)}">
                        Mark ${isCompleted ? "Pending" : "Completed"}
                    </button>

                    <button type="button"
                            class="delete-btn"
                            data-order-delete="${escapeHTML(order.id)}">
                        Delete
                    </button>
                </div>
            </div>
        `;
    }).join("");
}

$("orderForm").addEventListener("submit", event => {
    event.preventDefault();

    const bouquetId = $("orderBouquetSelect").value;

    const matchedProduct = products.find(
        p => p.id === bouquetId
    );

    const bouquetName = matchedProduct
        ? matchedProduct.name
        : "Custom Bouquet";

    const newOrder = {
        id: `ord-${Date.now()}`,
        customer: $("orderCustomer").value.trim(),
        bouquetId,
        bouquetName,
        qty: Math.max(1, Number($("orderQty").value) || 1),
        unitPrice: Math.max(0, Number($("orderUnitPrice").value) || 0),
        status: $("orderStatus").value || "Completed",
        date: $("orderDate").value ||
            new Date().toISOString().slice(0, 10)
    };

    if (!newOrder.customer) return;

    orders.unshift(newOrder);

    if (saveOrders()) {
        renderOrders();
        renderOverview();
        renderFinance();
        renderReports();

        $("orderForm").reset();

        delete $("orderUnitPrice").dataset.manual;

        syncBouquetSelectors();
    }
});

document.addEventListener("click", event => {
    const toggleBtn = event.target.closest("[data-order-toggle]");

    if (toggleBtn) {
        const order = orders.find(
            o => o.id === toggleBtn.dataset.orderToggle
        );

        if (!order) return;

        order.status =
            order.status === "Completed" ? "Pending" : "Completed";

        saveOrders();

        renderOrders();
        renderReports();

        return;
    }

    const deleteBtn = event.target.closest("[data-order-delete]");

    if (deleteBtn) {
        orders = orders.filter(
            o => o.id !== deleteBtn.dataset.orderDelete
        );

        saveOrders();

        renderOrders();
        renderOverview();
        renderFinance();
        renderReports();
    }
});

/* ==========================================
   5. EXPENSES AND PROFITS
========================================== */

function renderFinance() {
    const fin = getFinancialSummary();

    $("finRevenueTotal").textContent =
        formatPrice(fin.totalRevenue);

    $("finExpenseTotal").textContent =
        formatPrice(fin.totalExpenses);

    $("finNetProfit").textContent =
        formatPrice(fin.netProfit);

    $("finMarginCaption").textContent =
        `${formatPercent(fin.profitMarginPct)} profit margin`;

    const listEl = $("expensesList");

    if (expenses.length === 0) {
        listEl.innerHTML =
            `<div class="empty-state">No expenses logged yet.</div>`;
        return;
    }

    listEl.innerHTML = expenses.map(exp => `
        <div class="admin-product-row ledger-row">
            <div>
                <h3>${escapeHTML(exp.title)}</h3>
                <p>
                    ${escapeHTML(exp.category || "General")} ·
                    Date: ${escapeHTML(exp.date || "—")}
                </p>
            </div>

            <span class="status-pill hidden-status">
                -${formatPrice(exp.amount)}
            </span>

            <div class="row-actions">
                <button type="button"
                        class="delete-btn"
                        data-exp-delete="${escapeHTML(exp.id)}">
                    Delete
                </button>
            </div>
        </div>
    `).join("");
}

$("expenseForm").addEventListener("submit", event => {
    event.preventDefault();

    const newExpense = {
        id: `exp-${Date.now()}`,
        title: $("expTitle").value.trim(),
        category: $("expCategory").value.trim() || "General",
        amount: Math.max(0, Number($("expAmount").value) || 0),
        date: $("expDate").value ||
            new Date().toISOString().slice(0, 10)
    };

    if (!newExpense.title) return;

    expenses.unshift(newExpense);

    if (saveExpenses()) {
        renderFinance();
        renderOverview();
        renderReports();

        $("expenseForm").reset();
    }
});

document.addEventListener("click", event => {
    const deleteBtn = event.target.closest("[data-exp-delete]");

    if (deleteBtn) {
        expenses = expenses.filter(
            e => e.id !== deleteBtn.dataset.expDelete
        );

        saveExpenses();

        renderFinance();
        renderOverview();
        renderReports();
    }
});

/* ==========================================
   6. ROI AND REPORTS
========================================== */

function renderReports() {
    const fin = getFinancialSummary();

    const totalUnitsSold = orders.reduce(
        (sum, o) => sum + (Number(o.qty) || 0),
        0
    );

    const avgOrderValue = orders.length > 0
        ? fin.totalRevenue / orders.length
        : 0;

    const salesByBouquet = new Map();

    orders.forEach(order => {
        const name = order.bouquetName || "Custom Bouquet";

        const revenue =
            (Number(order.qty) || 0) * (Number(order.unitPrice) || 0);

        const current = salesByBouquet.get(name) || {
            name,
            revenue: 0,
            units: 0
        };

        current.revenue += revenue;
        current.units += Number(order.qty) || 0;

        salesByBouquet.set(name, current);
    });

    const rankedBouquets =
        Array.from(salesByBouquet.values()).sort(
            (a, b) => b.revenue - a.revenue
        );

    const topBouquet = rankedBouquets[0];

    $("repRoiValue").textContent =
        formatPercent(fin.roiPct);

    $("repTopBouquet").textContent =
        topBouquet ? topBouquet.name : "—";

    $("repTopBouquetSub").textContent = topBouquet
        ? `${formatPrice(topBouquet.revenue)} · ${topBouquet.units} sold`
        : "No sales yet";

    $("repAvgOrder").textContent =
        formatPrice(avgOrderValue);

    $("repTotalUnitsSub").textContent =
        `${totalUnitsSold} bouquets sold`;

    const breakdownEl = $("reportBreakdownList");

    const summaryRows = [
        {
            title: "Gross Sales Revenue",
            meta: `Across ${orders.length} orders (${totalUnitsSold} units)`,
            value: formatPrice(fin.totalRevenue),
            badge: "Revenue"
        },
        {
            title: "Total Logged Expenses",
            meta: `Across ${expenses.length} expense entries`,
            value: formatPrice(fin.totalExpenses),
            badge: "Expenses"
        },
        {
            title: "Net Profit",
            meta: `Profit margin: ${formatPercent(fin.profitMarginPct)}`,
            value: formatPrice(fin.netProfit),
            badge: fin.netProfit >= 0 ? "Positive" : "Deficit"
        },
        {
            title: "Return on Investment (ROI)",
            meta: "Calculated as (Net Profit ÷ Total Expenses) × 100",
            value: formatPercent(fin.roiPct),
            badge: "ROI"
        }
    ];

    breakdownEl.innerHTML = summaryRows.map(row => `
        <div class="admin-product-row ledger-row">
            <div>
                <h3>${escapeHTML(row.title)}</h3>
                <p>${escapeHTML(row.meta)}</p>
            </div>

            <span class="status-pill">
                ${escapeHTML(row.badge)}
            </span>

            <span class="admin-product-price">
                ${escapeHTML(row.value)}
            </span>
        </div>
    `).join("");
}

$("exportReportBtn").addEventListener("click", () => {
    const payload = {
        exportedAt: new Date().toISOString(),
        summary: getFinancialSummary(),
        productsCount: products.length,
        inventory,
        orders,
        expenses
    };

    const blob = new Blob(
        [JSON.stringify(payload, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
        `lily-of-kira-report-${new Date().toISOString().slice(0, 10)}.json`;

    link.click();

    URL.revokeObjectURL(url);
});

/* ==========================================
   MASTER RENDER & PAGE INITIALIZATION
========================================== */

function renderAllAdminModules() {
    renderOverview();
    renderInventory();
    renderAdminProductLists();
    syncBouquetSelectors();
    syncCalculatorMaterials();
    renderCalcMaterialsList();
    recalculatePrice();
    renderOrders();
    renderFinance();
    renderReports();
}

function initializeWebsite() {
    const ownerSessionActive =
        sessionStorage.getItem("lilyOfKiraOwnerSession") === "true";

    $("publicSite").hidden = ownerSessionActive;
    $("adminView").hidden = !ownerSessionActive;

    $("currentYear").textContent =
        new Date().getFullYear();

    const today = new Date().toISOString().slice(0, 10);

    if ($("orderDate")) {
        $("orderDate").value = today;
    }

    if ($("expDate")) {
        $("expDate").value = today;
    }

    renderPublicProducts();
    syncBouquetSelectors();
    syncCalculatorMaterials();
    renderCalcMaterialsList();
    recalculatePrice();

    if (ownerSessionActive) {
        showAdminSection("overviewSection");
        renderAllAdminModules();
    }

    startCloudSync();
}

initializeWebsite();
