const bundleState = {
  selectedFrequencyId: null,
  selectedBundleId: null,
  selectedBundleSize: null,
  selectedBundleMin: null,
  selectedBundleMax: null,
  discountId: null,
  products: [],
};

// staging url
var appUrl = "https://phpstack-1443252-5402756.cloudwaysapps.com/";

//   production url
// var appUrl = 'https://app.recurlo.app/';

const addToCartButton = document.querySelector(".alioc-btn-add-to-cart");
const metafieldsData = window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle;

const bundleConfig = metafieldsData?.bundle_data;
const sellingPlanConfig = metafieldsData?.selling_plan;
const frequencyData = JSON.parse(sellingPlanConfig?.frequency_data);
const bundleData = JSON.parse(bundleConfig?.data);

console.log("bundleConfig", bundleConfig);
console.log("bundleData", bundleData);

document.addEventListener("DOMContentLoaded", () => {
  const moduleStatuses = JSON.parse(window.SUBSCRIPTION_BUNDLE.moduleStatuses);
  if (moduleStatuses?.session?.subscription === 1) {
    updateCssVariables(bundleData);
    updateBundleUI(bundleConfig);
    handleDiscounts(bundleData);
    chooseFrequencyButtonListeners(bundleData);
    chooseBundleSizeButtonListeners(bundleData);
  }
});

document.addEventListener("click", function (event) {
  const targetToggle = event.target.matches(".selected-products-toggle") ? event.target : event.target.closest(".selected-products-toggle");
  const removeProduct = event.target.matches(".alioc-card-remove-icon") ? event.target : event.target.closest(".alioc-card-remove-icon");
  const productCards = document.querySelectorAll(".alioc-bundle-product-wrapper");

  if (targetToggle) {
    targetToggle.closest(".alioc-display-selected-products")?.classList.toggle("is_open");
  }

  if (removeProduct) {
    handleRemoveProduct(removeProduct, productCards);
  }
});

function convertToSlug(text) {
  return text
    .toLowerCase() // Convert to lowercase
    .trim() // Remove leading/trailing whitespace
    .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric characters with hyphens
    .replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens
}

function handleRemoveProduct(removeProduct, productCards) {
  const dataId = removeProduct.getAttribute("data-id");

  productCards?.forEach((card) => {
    const selectWrapper = card.querySelector("select");
    const addButton = card.querySelector(".alioc-add-product-btn");
    const quantityWrapper = card.querySelector(".alioc-card-footer-quantity-wrapper");
    const input = card.querySelector(".alioc-form-input");

    let totalSelectedQty = 0;

    if (selectWrapper) {
      const options = selectWrapper.querySelectorAll("option");

      options?.forEach((option) => {
        const optionDataInputId = option?.getAttribute("data-input-id");

        if (optionDataInputId === dataId) {
          option?.setAttribute("data-quantity", "0");
        }

        const optionQuantity = Number(option?.getAttribute("data-quantity"));

        if (optionQuantity > 0) {
          totalSelectedQty += optionQuantity;
        }
      });

      updateCardUI(totalSelectedQty, input, addButton, quantityWrapper);
    } else {
      const dataInputId = input.getAttribute("data-input-id");
      if (dataInputId === dataId) {
        updateCardUI(0, input, addButton, quantityWrapper);
      }
    }
  });

  handleAddProducts();
  checkTheSelectedQTYs(bundleConfig);
  handleAddToCartButton(bundleConfig);
  handlePricing(bundleData);
}

function updateCardUI(totalSelectedQty, input, addButton, quantityWrapper) {
  if (totalSelectedQty > 0) {
    input.value = totalSelectedQty;
    addButton.classList.add("hidden");
    quantityWrapper.classList.remove("hidden");
  } else {
    input.value = "0";
    addButton.classList.remove("hidden");
    quantityWrapper.classList.add("hidden");
  }
}

function updateBundleUI(bundleConfig) {
  const bundleData = JSON.parse(bundleConfig?.data);
  const aliocBundleFooter = document.querySelector(".alioc-bundle-footer");

  if (aliocBundleFooter) {
    document.body.appendChild(aliocBundleFooter);
  }

  // Update the image dynamically
  if (bundleConfig.bundle_image) {
    document.getElementById("alioc-bundle-image").src = `${appUrl}${bundleConfig.bundle_image}`;
  }

  // Update the bundle title dynamically
  if (bundleConfig.bundle_name) {
    document.getElementById("bundle-title").innerText = bundleConfig.bundle_name;
  }

  // Update the bundle description dynamically
  if (bundleConfig.description) {
    document.getElementById("bundle-description").innerHTML = JSON.parse(bundleConfig.description);
  }

  updateFrequencySelector(bundleConfig, frequencyData);

  // Update the bundle footer description dynamically
  if (bundleConfig.footer) {
    document.querySelector(".alioc-bundle-footer-description").innerHTML = JSON.parse(bundleConfig.footer);
  }

  // Handle bundle size selector for "Fixed" size type
  if (bundleConfig?.bundle_size_type === "Fixed") {
    addBundleSizeSelector(bundleConfig);
  }

  // Handle categories or products
  if (bundleData?.want_to_create_bundle_categories === "1" && bundleData?.categories?.length > 0) {
    addCategories(bundleConfig);
  } else {
    addProducts(bundleConfig);
  }

  // Handle range for "Range" size type
  if (bundleConfig?.bundle_size_type === "Range") {
    bundleState.selectedBundleMin = bundleData?.range_min_items;
    bundleState.selectedBundleMax = bundleData?.range_max_items;
  }
}

function updateCssVariables(bundleData) {
  const newVariables = {
    "--alioc-bundle-bg-color": `#${bundleData?.customizedata?.pageBackground}`,
    "--alioc-bundle-heading-color": `#${bundleData?.customizedata?.heading}`,
    "--alioc-bundle-body-color": `#${bundleData?.customizedata?.text}`,
    "--alioc-bundle-name-color": `#${bundleData?.customizedata?.bundleTitle}`,
    "--alioc-bundle-image-width": `${bundleData?.customizedata?.bundleImageWidth}px`,
    "--alioc-bundle-image-height": `${bundleData?.customizedata?.bundleImageHeight}px`,
    "--alioc-bundle-outline-button-border-radius": `${bundleData?.customizedata?.buttonBorderRadius}px`,
    "--alioc-bundle-outline-button-text-color": `#${bundleData?.customizedata?.outlineButton}`,
    "--alioc-bundle-selected-button-bg-color": `#${bundleData?.customizedata?.selectedButtonBackgroud}`,
    "--alioc-bundle-selected-button-border-radius": `${bundleData?.customizedata?.buttonBorderRadius}px`,
    "--alioc-bundle-selected-button-text-color": `#${bundleData?.customizedata?.selectedButtonText}`,
    "--alioc-product-card-bg-color": `#${bundleData?.customizedata?.productCardBackground}`,
    "--alioc-product-card-border-color": `#${bundleData?.customizedata?.productCardBorder}`,
    "--alioc-product-card-border-radius": `${bundleData?.customizedata?.productCardBorderRadius}px`,
    "--alioc-product-card-image-height": `${bundleData?.customizedata?.productCardImageHeight}px`,
    "--alioc-product-card-title-color": `#${bundleData?.customizedata?.productCardTitle}`,
    "--alioc-product-card-discounted-price-color": `#${bundleData?.customizedata?.productCardDiscountedPrice}`,
    "--alioc-product-card-product-price-color": `#${bundleData?.customizedata?.productCardPrice}`,

    "--alioc-product-card-add-product-button-bg-color": `#${bundleData?.customizedata?.productCardAddButtonBackground}`,
    "--alioc-product-card-add-product-button-text-color": `#${bundleData?.customizedata?.productCardAddButtonText}`,
    "--alioc-product-card-add-product-button-border-radius": `${bundleData?.customizedata?.buttonBorderRadius}px`,
    "--alioc-product-card-add-product-button-border-color": `#${bundleData?.customizedata?.productCardAddButtonBorder}`,

    "--alioc-bundle-input-button-border-top-radius": `${bundleData?.customizedata?.buttonBorderRadius}px`,
    "--alioc-bundle-input-button-border-bottom-radius": `${bundleData?.customizedata?.buttonBorderRadius}px`,

    "--alioc-product-card-input-button-bg-color": `#${bundleData?.customizedata?.productCardInputButtonBackground}`,
    "--alioc-product-card-input-button-text-color": `#${bundleData?.customizedata?.productCardInputButtonText}`,

    "--alioc-bundle-input-border-color": `#${bundleData?.customizedata?.productCardInputBorder}`,
    "--alioc-bundle-input-bg-color": `#${bundleData?.customizedata?.productCardInputBackground}`,
    "--alioc-bundle-input-text-color": `#${bundleData?.customizedata?.productCardInputText}`,

    "--alioc-bundle-footer-bg-color": `#${bundleData?.customizedata?.footerBackground}`,
    "--alioc-bundle-add-to-cart-button-bg-color": `#${bundleData?.customizedata?.addToCartButtonBackground}`,
    "--alioc-bundle-add-to-cart-button-text-color": `#${bundleData?.customizedata?.addToCartButtonText}`,
    "--alioc-bundle-add-to-cart-button-border-radius": `${bundleData?.customizedata?.buttonBorderRadius}px`,
    "--alioc-bundle-progress-bar-container-bg-color": `#${bundleData?.customizedata?.progressBarBackground}`,
    "--alioc-bundle-progress-bar-bg-color": `#${bundleData?.customizedata?.progressBarFillColor}`,
    "--alioc-bundle-show-more-less-text-color": `#${bundleData?.customizedata?.showMoreLessText}`,
    "--alioc-selected-product-card-bg-color": `#${bundleData?.customizedata?.selectedProductCardBackground}`,
    "--alioc-selected-product-card-border-radius": `${bundleData?.customizedata?.selectedProductCardBorderRadius}px`,
    "--alioc-selected-product-card-border-color": `#${bundleData?.customizedata?.selectedProductCardBorder}`,
  };

  Object.keys(newVariables).forEach((variable) => {
    document.documentElement.style.setProperty(variable, newVariables[variable]);
  });
}

function addBundleSizeSelector(bundleConfig) {
  const bundleData = JSON.parse(bundleConfig?.data);
  const bundleHeaderWrapper = document.querySelector(".alioc-bundle-header-wrapper");
  const bundleSizeSelector = document.createElement("div");
  bundleSizeSelector.classList.add("alioc-bundle-size-selector");

  bundleSizeSelector.innerHTML = `
      <h2 class="alioc-h2 alioc-bundle-size-selector-label">
        ${bundleData?.customizedata?.selectBundleSizeText || "Select bundle"}
      </h2>
      <div class="alioc-bundle-selector"></div>
    `;

  bundleHeaderWrapper.appendChild(bundleSizeSelector);

  const bundleSelector = bundleSizeSelector.querySelector(".alioc-bundle-selector");

  bundleData?.bundle_sizes?.forEach((size) => {
    const button = document.createElement("button");
    button.classList.add(
      "alioc-bundle-selector-btn",
      size?.set_as_default == 1 ? "alioc-bundle-selector-btn-selected" : "alioc-bundle-selector-btn-outline",
    );
    button.id = `bundle-btn-${size.id}`;
    button.innerText = size.size_label;

    button.setAttribute("data-bundle-id", size.id);
    button.setAttribute("min-product-size", "0");
    button.setAttribute("max-product-size", size.size);

    bundleSelector.appendChild(button);

    if (size?.set_as_default == 1) {
      bundleState.selectedBundleId = size.id;
      bundleState.selectedBundleSize = size.size;
    }
  });
}

function addCategories(bundleConfig) {
  // Parse the bundle data
  const bundleData = JSON.parse(bundleConfig?.data);

  const bundleSelectProductTitleWrapper = document.querySelector(".alioc-bundle-select-product-title-wrapper");
  const categoryListContainer = document.querySelector(".alioc-category-list-container");
  const bundleSelectProductTitle = bundleSelectProductTitleWrapper.querySelector(".alioc-bundle-select-product-title");

  bundleSelectProductTitleWrapper.style.display = "flex";
  bundleSelectProductTitle.textContent = bundleData?.customizedata?.selectProductsText || "Select your items";
  // Create the category list element
  const categoryList = document.createElement("div");
  categoryList.classList.add("alioc-category-list");

  // Append the category list to the list container
  categoryListContainer.appendChild(categoryList);

  // Clear any existing content
  categoryList.innerHTML = "";

  // Store references for mapping categories to their containers
  const categoryMap = {};

  bundleData?.categories?.forEach((category) => {
    const categoryDiv = document.createElement("div");
    categoryDiv.classList.add("alioc-category-item");
    categoryDiv.id = `category-btn-${category.id}`;

    // Check if the category has an image
    if (category?.category_image) {
      const categoryImage = document.createElement("img");
      categoryImage.src = `${appUrl}${category.category_image}`;
      categoryImage.alt = category.title;
      categoryImage.classList.add("alioc-category-item-image");
      categoryDiv.appendChild(categoryImage);

      const categoryTitle = document.createElement("span");
      categoryTitle.textContent = category.title;
      categoryTitle.classList.add("alioc-category-item-title");
      categoryDiv.appendChild(categoryTitle);
    } else {
      const categoryTitle = document.createElement("p");
      categoryTitle.textContent = category.title;
      categoryDiv.appendChild(categoryTitle);
    }

    categoryList.appendChild(categoryDiv);

    // Save reference to be used for scrolling
    categoryMap[category.id] = categoryDiv;
  });

  bundleData?.categories?.forEach((category) => {
    const categoryContainer = document.createElement("div");
    categoryContainer.classList.add("alioc-category-container-section", `alioc-category-container-section-${category.title.replace(/\s+/g, "")}`);
    categoryContainer.setAttribute("data-id", category.id);

    if (category?.category_level_product_limit === "true" && category?.same_limit_for_all_bundle_sizes === "true") {
      categoryContainer.setAttribute("min-product-limit", category.min);
      categoryContainer.setAttribute("max-product-limit", category.max);
    }
    if (category?.category_level_product_limit === "true" && category?.same_limit_for_all_bundle_sizes === "false") {
      category?.bundle_lists?.forEach((size) => {
        const sizeButton = document.getElementById(`bundle-btn-${size?.id}`);
        sizeButton.setAttribute("min-product-size", size.min);
        sizeButton.setAttribute("max-product-size", size.max);
      });
    }

    // Create the category header
    const headerDiv = document.createElement("div");
    headerDiv.classList.add("alioc-category-header");

    const headerContent = `
      <div class="alioc-category-header-content">
        <div class="alioc-category-header-content-left">
          <div class="alioc-category-header-content-left-top">
            <h2 class="alioc-h2">${category.title}</h2>
            <svg width="14" height="10" viewBox="0 0 10 7">
              <path
                d="M2.08578644,6.5 C1.69526215,6.89052429 1.69526215,7.52368927 2.08578644,7.91421356 C2.47631073,8.30473785 3.10947571,8.30473785 3.5,7.91421356 L8.20710678,3.20710678 L3.5,-1.5 C3.10947571,-1.89052429 2.47631073,-1.89052429 2.08578644,-1.5 C1.69526215,-1.10947571 1.69526215,-0.476310729 2.08578644,-0.0857864376 L5.37867966,3.20710678 L2.08578644,6.5 Z"
                transform="translate(5.000000, 3.207107) rotate(90.000000) translate(-5.000000, -3.207107) "
              ></path>
            </svg>
          </div>
          <div>
            <p class="alioc-text-p1 m-0 alioc-bundle-alioc-category-header-content-left-subTitle">
              ${category.subtitle || ""}
            </p>
          </div>
        </div>
      </div>`;
    headerDiv.innerHTML = headerContent;

    // Append the header to the container
    categoryContainer.appendChild(headerDiv);

    // Create the products section
    const productsDiv = document.createElement("div");
    productsDiv.classList.add("alioc-products-available");

    const productAlignDiv = document.createElement("div");
    productAlignDiv.classList.add("alioc-products-align");

    const variants = category?.products?.flatMap((product) =>
      product.shopify_variant_ids.map((variant) => ({
        product_image: product.product_image,
        product_price: product.product_price,
        product_title: product.product_title,
        shopify_product_id: product.shopify_product_id,
        shopify_variant_id: variant.shopify_variant_id,
        variant_title: variant.variant_title,
        variant_price: variant.variant_price,
      })),
    );

    if (bundleConfig?.item_display_option === "Variant cards") {
      variants?.forEach((variant) => {
        const productWrapper = document.createElement("div");
        productWrapper.classList.add("alioc-bundle-product-wrapper");

        if (
          bundleData?.same_product_count_limit === "true" &&
          bundleData?.same_limit_on_all_box_sizes === "true" &&
          bundleData?.same_limit_for_all_categories === "true"
        ) {
          const maxProductLimit = bundleData?.max_qty_allowed || 0; // Set a default value if not provided
          productWrapper.setAttribute("max-product-limit", maxProductLimit);
        }

        if (
          bundleData?.same_product_count_limit === "true" &&
          bundleData?.same_limit_on_all_box_sizes === "true" &&
          bundleData?.same_limit_for_all_categories === "false"
        ) {
          productWrapper.setAttribute("max-product-limit", category?.max_qty_allowed);
        }

        if (
          bundleData?.same_product_count_limit === "true" &&
          bundleData?.same_limit_on_all_box_sizes === "false" &&
          bundleData?.bundle_sizes[0]?.same_limit_for_all_categories === "true"
        ) {
          productWrapper.setAttribute("max-product-limit", bundleData?.bundle_sizes[0]?.max_qty_allowed);
        }

        const variantCard = `
            <div class="alioc-bundle-product-container">
              <div 
                data-product-id="${variant.shopify_product_id}" 
                class="alioc-card alioc-bundle-product-card"
              >
                <div class="alioc-card-header">
                  <div class="alioc-bundle-product-image-container">
                    <div class="alioc-image-product">
                      <img src="${variant.product_image}" class="alioc-img-fit image-width" />
                    </div>
                  </div>
                  <div class="alioc-card-body-wrapper">
                    <div class="alioc-card-body">
                      <div class="alioc-bundle-product-card-title">
                        <a href="/products/${convertToSlug(variant.product_title)}" target="_blank">
                          <p>${variant.product_title} - ${variant?.variant_title}</p>
                        </a>
                      </div>
                      <div class="alioc-display-product-price" data-original-price="${variant.variant_price}">
                        <p class="alioc-discounted-price">${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${variant.variant_price}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="alioc-body-footer-wrapper">
                  <div class="alioc-card-footer">
                    <div class="alioc-add-product-btn">
                      <button class="alioc-btn-add-product" data-product-id="${variant.shopify_product_id}">Add</button>
                    </div>
                    <div class="alioc-card-footer-quantity-wrapper hidden">
                      <button class="alioc-btn-input-decrease" data-product-id="${variant.shopify_product_id}">-</button>
                      <input
                        class="alioc-form-input"
                        data-product-id="${variant.shopify_product_id}"
                        data-variant-id="${variant.shopify_variant_id}"
                        data-variant-price="${variant.variant_price}"
                        data-input-id="id-category-${category.id}-${variant.shopify_variant_id}"
                        data-title="${variant?.product_title}-${variant.variant_title}"
                        data-image="${variant?.product_image}"
                        value="0"
                        readonly
                      />
                      <button class="alioc-btn-input-increase" data-product-id="${variant.shopify_product_id}">+</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>`;
        productWrapper.innerHTML = variantCard;
        productAlignDiv.appendChild(productWrapper);

        const addButton = productWrapper.querySelector(".alioc-btn-add-product");
        const quantityWrapper = productWrapper.querySelector(".alioc-card-footer-quantity-wrapper");
        const decreaseButton = quantityWrapper.querySelector(".alioc-btn-input-decrease");
        const increaseButton = quantityWrapper.querySelector(".alioc-btn-input-increase");
        const quantityInput = quantityWrapper.querySelector(".alioc-form-input");

        // Add event listener for "Add" button
        addButton.addEventListener("click", function () {
          // Set initial quantity to 1
          quantityWrapper.querySelector("input").value = 1;

          // Hide "Add" button and show quantity controls
          addButton.parentElement.classList.add("hidden");
          quantityWrapper.classList.remove("hidden");

          checkTheSelectedQTYs(bundleConfig);
          handleAddProducts();
          handleAddToCartButton(bundleConfig);
          handlePricing(bundleData);
        });

        // Add event listeners for quantity controls
        decreaseButton.addEventListener("click", function () {
          if (parseInt(quantityInput.value) > 0) {
            quantityInput.value = parseInt(quantityInput.value) - 1; // Ensure numeric subtraction
          }
          if (parseInt(quantityInput.value) < 1) {
            addButton.parentElement.classList.remove("hidden");
            quantityWrapper.classList.add("hidden");
          }

          handleAddProducts();
          checkTheSelectedQTYs(bundleConfig);
          handleAddToCartButton(bundleConfig);
          handlePricing(bundleData);
        });

        increaseButton.addEventListener("click", function () {
          quantityInput.value = parseInt(quantityInput.value) + 1; // Correct increment operation

          handleAddProducts();
          checkTheSelectedQTYs(bundleConfig);
          handleAddToCartButton(bundleConfig);
          handlePricing(bundleData);
        });
      });
    } else {
      category?.products?.forEach((product) => {
        const productWrapper = document.createElement("div");
        productWrapper.classList.add("alioc-bundle-product-wrapper");

        let variantOptions = "";

        if (product.shopify_variant_ids.length > 1) {
          variantOptions = product.shopify_variant_ids
            .map((variant, index) => {
              return `
                  <option 
                    value="${variant.shopify_variant_id}" 
                    data-variant-price="${variant.variant_price}"
                    ${index === 0 ? 'selected="selected"' : ""} 
                    data-quantity="0"
                    data-input-id="id-category-${category.id}-${variant.shopify_variant_id}"
                    data-title="${product?.product_title}-${variant.variant_title}"
                    data-image="${product?.product_image}"
                  >
                    ${variant.variant_title}
                  </option>
                `;
            })
            .join("");
        } else {
          variantOptions = `
              <option 
                value="${product.shopify_variant_ids[0].shopify_variant_id}" 
                data-variant-price="${product.shopify_variant_ids[0].variant_price}"
              >
                ${product.shopify_variant_ids[0].variant_title}
              </option>
            `;
        }

        if (
          bundleData?.same_product_count_limit === "true" &&
          bundleData?.same_limit_on_all_box_sizes === "true" &&
          bundleData?.same_limit_for_all_categories === "true"
        ) {
          const maxProductLimit = bundleData?.max_qty_allowed || 0; // Set a default value if not provided
          productWrapper.setAttribute("max-product-limit", maxProductLimit);
        }

        if (
          bundleData?.same_product_count_limit === "true" &&
          bundleData?.same_limit_on_all_box_sizes === "true" &&
          bundleData?.same_limit_for_all_categories === "false"
        ) {
          productWrapper.setAttribute("max-product-limit", category?.max_qty_allowed);
        }

        if (
          bundleData?.same_product_count_limit === "true" &&
          bundleData?.same_limit_on_all_box_sizes === "false" &&
          bundleData?.bundle_sizes[0]?.same_limit_for_all_categories === "true"
        ) {
          productWrapper.setAttribute("max-product-limit", bundleData?.bundle_sizes[0]?.max_qty_allowed);
        }

        const productCard = `
            <div class="alioc-bundle-product-container">
              <div 
                data-product-id="${product.shopify_product_id}" 
                class="alioc-card alioc-bundle-product-card"
              >
                <div class="alioc-card-header">
                  <div class="alioc-bundle-product-image-container">
                    <div class="alioc-image-product">
                      <img src="${product.product_image}" class="alioc-img-fit image-width" />
                    </div>
                  </div>
                  <div class="alioc-card-body-wrapper">
                    <div class="alioc-card-body">
                      <div class="alioc-bundle-product-card-title">
                        <a href="/products/${convertToSlug(product.product_title)}" target="_blank">
                          <p>${product.product_title}</p>
                        </a>
                      </div>
                      <div class="alioc-display-product-price" data-original-price="${product.product_price}">
                        <p class="alioc-discounted-price">${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${product.product_price}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="alioc-body-footer-wrapper">
                  <div class="alioc-card-footer">
                    ${
                      product.shopify_variant_ids.length > 1
                        ? `<div class="alioc-product-variant-select">
                              <select id="customSelect" class="custom--variant-select">
                                ${variantOptions}
                              </select>
                           </div>`
                        : ""
                    }
                    <div class="alioc-add-product-btn">
                      <button class="alioc-btn-add-product" data-product-id="${product.shopify_product_id}">Add</button>
                    </div>
                    <div class="alioc-card-footer-quantity-wrapper hidden">
                      <button class="alioc-btn-input-decrease" data-product-id="${product.shopify_product_id}">-</button>
                      <input
                        class="alioc-form-input"
                        data-product-id="${product.shopify_product_id}"
                        data-variant-id="${product.shopify_variant_ids[0].shopify_variant_id}"
                        data-variant-price="${product.shopify_variant_ids[0].variant_price}"
                        data-input-id="id-category-${category.id}-${product.shopify_variant_ids[0].shopify_variant_id}"
                        data-title="${product?.product_title}"
                        data-image="${product?.product_image}"
                        value="0"
                        readonly
                      />
                      <button class="alioc-btn-input-increase" data-product-id="${product.shopify_product_id}">+</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>`;
        productWrapper.innerHTML = productCard;
        productAlignDiv.appendChild(productWrapper);

        // Update price when a variant is selected
        const variantSelect = productWrapper.querySelector(".custom--variant-select");
        const priceDisplay = productWrapper.querySelector(".alioc-discounted-price");
        const addButton = productWrapper.querySelector(".alioc-btn-add-product");
        const quantityWrapper = productWrapper.querySelector(".alioc-card-footer-quantity-wrapper");
        const decreaseButton = quantityWrapper.querySelector(".alioc-btn-input-decrease");
        const increaseButton = quantityWrapper.querySelector(".alioc-btn-input-increase");
        const quantityInput = quantityWrapper.querySelector(".alioc-form-input");

        if (variantSelect) {
          variantSelect.addEventListener("change", (event) => {
            const selectedOption = event.target.options[event.target.selectedIndex];

            for (let option of event.target.options) {
              option.removeAttribute("selected");
            }

            selectedOption.setAttribute("selected", "selected");

            const variantPrice = selectedOption.getAttribute("data-variant-price");
            const variantId = selectedOption.value;

            // Update price display
            priceDisplay.textContent = `${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${variantPrice}`;

            // Update data-variant-id attribute in input
            quantityInput.setAttribute("data-variant-id", variantId);

            addButton.parentElement.classList.remove("hidden");
            quantityWrapper.classList.add("hidden");
          });
        }

        // Add event listener for "Add" button
        addButton.addEventListener("click", function () {
          const thisParent = this.closest(".alioc-card-footer");
          const selectElement = thisParent.querySelector("select");

          // Set initial quantity to 1
          quantityWrapper.querySelector("input").value = 1;

          // Hide "Add" button and show quantity controls
          addButton.parentElement.classList.add("hidden");
          quantityWrapper.classList.remove("hidden");

          if (selectElement) {
            const selectedOption = selectElement.options[selectElement.selectedIndex];
            selectedOption?.setAttribute("data-quantity", quantityInput.value);
          }

          checkTheSelectedQTYs(bundleConfig);
          handleAddProducts();
          handleAddToCartButton(bundleConfig);
          handlePricing(bundleData);
        });

        // Add event listeners for quantity controls
        decreaseButton.addEventListener("click", function () {
          if (parseInt(quantityInput.value) > 0) {
            quantityInput.value = parseInt(quantityInput.value) - 1; // Ensure numeric subtraction
          }
          if (parseInt(quantityInput.value) < 1) {
            addButton.parentElement.classList.remove("hidden");
            quantityWrapper.classList.add("hidden");
          }

          const thisParent = this.closest(".alioc-card-footer");
          const selectElement = thisParent.querySelector("select");
          if (selectElement) {
            const selectedOption = selectElement.options[selectElement.selectedIndex];
            selectedOption?.setAttribute("data-quantity", quantityInput.value);
          }

          handleAddProducts();
          checkTheSelectedQTYs(bundleConfig);
          handleAddToCartButton(bundleConfig);
          handlePricing(bundleData);
        });

        increaseButton.addEventListener("click", function () {
          quantityInput.value = parseInt(quantityInput.value) + 1; // Correct increment operation

          const thisParent = this.closest(".alioc-card-footer");
          const selectElement = thisParent.querySelector("select");

          if (selectElement) {
            const selectedOption = selectElement.options[selectElement.selectedIndex];
            selectedOption?.setAttribute("data-quantity", quantityInput.value);
          }

          handleAddProducts();
          checkTheSelectedQTYs(bundleConfig);
          handleAddToCartButton(bundleConfig);
          handlePricing(bundleData);
        });
      });
    }

    // Append products to the container
    productsDiv.appendChild(productAlignDiv);
    categoryContainer.appendChild(productsDiv);

    // Add toggle functionality for the header
    headerDiv.addEventListener("click", () => {
      productsDiv.classList.toggle("hidden");
    });

    categoryListContainer.parentElement.appendChild(categoryContainer);

    // Add event listener to scroll to categoryContainer on category click
    const categoryListElement = document.getElementById(`category-btn-${category.id}`);
    if (categoryListElement) {
      categoryListElement.addEventListener("click", () => {
        categoryContainer.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  });
}

function addProducts(bundleConfig) {
  const listContainer = document.querySelector(".listing-container");
  const bundleData = JSON.parse(bundleConfig?.data);

  const products = JSON.parse(bundleConfig?.has_selling_plan?.selected_product_variant_ids);

  const productsDiv = document.createElement("div");
  productsDiv.classList.add("alioc-products-available");

  const productHeading = document.createElement("h2");
  productHeading.classList.add("alioc-bundle-select-product-title");
  productHeading.textContent = bundleData?.customizedata?.selectProductsText || "Select your items";

  productsDiv.appendChild(productHeading);

  const productAlignDiv = document.createElement("div");
  productAlignDiv.classList.add("alioc-products-align");

  const variants = products?.flatMap((product) =>
    product.shopify_variant_ids.map((variant) => ({
      product_image: product.product_image,
      product_price: product.product_price,
      product_title: product.product_title,
      shopify_product_id: product.shopify_product_id,
      shopify_variant_id: variant.shopify_variant_id,
      variant_title: variant.variant_title,
      variant_price: variant.variant_price,
    })),
  );

  if (bundleConfig?.item_display_option === "Variant cards") {
    variants?.forEach((variant) => {
      const productWrapper = document.createElement("div");
      productWrapper.classList.add("alioc-bundle-product-wrapper");

      if (bundleData?.same_product_count_limit === "true" && bundleData?.same_limit_on_all_box_sizes === "true") {
        const maxProductLimit = bundleData?.max_qty_allowed || 0; // Set a default value if not provided
        productWrapper.setAttribute("max-product-limit", maxProductLimit);
      }

      if (bundleData?.same_product_count_limit === "true" && bundleData?.same_limit_on_all_box_sizes === "false") {
        productWrapper.setAttribute("max-product-limit", bundleData?.bundle_sizes[0]?.max_qty_allowed);
      }

      const variantCard = `
          <div class="alioc-bundle-product-container">
            <div 
              data-product-id="${variant.shopify_product_id}" 
              class="alioc-card alioc-bundle-product-card"
            >
              <div class="alioc-card-header">
                <div class="alioc-bundle-product-image-container">
                  <div class="alioc-image-product">
                    <img src="${variant.product_image}" class="alioc-img-fit image-width" />
                  </div>
                </div>
                <div class="alioc-card-body-wrapper">
                  <div class="alioc-card-body">
                    <div class="alioc-bundle-product-card-title">
                      <a href="/products/${convertToSlug(variant.product_title)}" target="_blank">
                        <p>${variant.product_title} - ${variant?.variant_title}</p>
                      </a>
                    </div>
                    <div class="alioc-display-product-price" data-original-price="${variant.variant_price}">
                      <p class="alioc-discounted-price">${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${variant.variant_price}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div class="alioc-body-footer-wrapper">
                <div class="alioc-card-footer">
                  <div class="alioc-add-product-btn">
                    <button class="alioc-btn-add-product" data-product-id="${variant.shopify_product_id}">Add</button>
                  </div>
                  <div class="alioc-card-footer-quantity-wrapper hidden">
                    <button class="alioc-btn-input-decrease" data-product-id="${variant.shopify_product_id}">-</button>
                    <input
                      class="alioc-form-input"
                      data-product-id="${variant.shopify_product_id}"
                      data-variant-id="${variant.shopify_variant_id}"
                      data-variant-price="${variant.variant_price}"
                      data-input-id="id-${variant?.product_title}-${variant.shopify_variant_id}"
                      data-title="${variant?.product_title}-${variant.variant_title}"
                      data-image="${variant?.product_image}"
                      value="0"
                      readonly
                    />
                    <button class="alioc-btn-input-increase" data-product-id="${variant.shopify_product_id}">+</button>
                  </div>
                </div>
              </div>
            </div>
          </div>`;
      productWrapper.innerHTML = variantCard;
      productAlignDiv.appendChild(productWrapper);

      const priceDisplay = productWrapper.querySelector(".alioc-discounted-price");
      const addButton = productWrapper.querySelector(".alioc-btn-add-product");
      const quantityWrapper = productWrapper.querySelector(".alioc-card-footer-quantity-wrapper");
      const decreaseButton = quantityWrapper.querySelector(".alioc-btn-input-decrease");
      const increaseButton = quantityWrapper.querySelector(".alioc-btn-input-increase");
      const quantityInput = quantityWrapper.querySelector(".alioc-form-input");

      // Add event listener for "Add" button
      addButton.addEventListener("click", function () {
        // Set initial quantity to 1
        quantityWrapper.querySelector("input").value = 1;

        // Hide "Add" button and show quantity controls
        addButton.parentElement.classList.add("hidden");
        quantityWrapper.classList.remove("hidden");

        checkTheSelectedQTYs(bundleConfig);
        handleAddProducts();
        handleAddToCartButton(bundleConfig);
        handlePricing(bundleData);
      });

      // Add event listeners for quantity controls
      decreaseButton.addEventListener("click", function () {
        if (parseInt(quantityInput.value) > 0) {
          quantityInput.value = parseInt(quantityInput.value) - 1; // Ensure numeric subtraction
        }
        if (parseInt(quantityInput.value) < 1) {
          addButton.parentElement.classList.remove("hidden");
          quantityWrapper.classList.add("hidden");
        }

        handleAddProducts();
        checkTheSelectedQTYs(bundleConfig);
        handleAddToCartButton(bundleConfig);
        handlePricing(bundleData);
      });

      increaseButton.addEventListener("click", function () {
        const maxQtyAllowed = bundleData.max_qty_allowed;

        quantityInput.value = parseInt(quantityInput.value) + 1; // Correct increment operation

        handleAddProducts();
        checkTheSelectedQTYs(bundleConfig);
        handleAddToCartButton(bundleConfig);
        handlePricing(bundleData);
      });
    });
  } else {
    products?.forEach((product) => {
      const productWrapper = document.createElement("div");
      productWrapper.classList.add("alioc-bundle-product-wrapper");

      let variantOptions = "";

      if (product.shopify_variant_ids.length > 1) {
        variantOptions = product.shopify_variant_ids
          .map((variant, index) => {
            return `
                <option 
                  value="${variant.shopify_variant_id}" 
                  data-variant-price="${variant.variant_price}"
                  data-input-id="id-${variant?.product_title}-${variant.shopify_variant_id}"
                  ${index === 0 ? 'selected="selected"' : ""} 
                  data-quantity="0"
                  data-title="${product?.product_title}-${variant.variant_title}"
                  data-image="${product?.product_image}"
                >
                  ${variant.variant_title}
                </option>
              `;
          })
          .join("");
      } else {
        variantOptions = `
            <option 
              value="${product.shopify_variant_ids[0].shopify_variant_id}" 
              data-variant-price="${product.shopify_variant_ids[0].variant_price}"
            >
              ${product.shopify_variant_ids[0].variant_title}
            </option>
          `;
      }

      if (bundleData?.same_product_count_limit === "true" && bundleData?.same_limit_on_all_box_sizes === "true") {
        const maxProductLimit = bundleData?.max_qty_allowed || 0; // Set a default value if not provided
        productWrapper.setAttribute("max-product-limit", maxProductLimit);
      }

      if (bundleData?.same_product_count_limit === "true" && bundleData?.same_limit_on_all_box_sizes === "false") {
        productWrapper.setAttribute("max-product-limit", bundleData?.bundle_sizes[0]?.max_qty_allowed);
      }

      const productCard = `
          <div class="alioc-bundle-product-container">
            <div 
              data-product-id="${product.shopify_product_id}" 
              class="alioc-card alioc-bundle-product-card"
            >
              <div class="alioc-card-header">
                <div class="alioc-bundle-product-image-container">
                  <div class="alioc-image-product">
                    <img src="${product.product_image}" class="alioc-img-fit image-width" />
                  </div>
                </div>
                <div class="alioc-card-body-wrapper">
                  <div class="alioc-card-body">
                    <div class="alioc-bundle-product-card-title">
                      <a href="/products/${convertToSlug(product.product_title)}" target="_blank">
                        <p>${product.product_title}</p>
                      </a>
                      
                    </div>
                    <div class="alioc-display-product-price" data-original-price="${product.product_price}">
                      <p class="alioc-discounted-price">${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${product.product_price}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div class="alioc-body-footer-wrapper">
                <div class="alioc-card-footer">
                  ${
                    product.shopify_variant_ids.length > 1
                      ? `<div class="alioc-product-variant-select">
                            <select id="customSelect" class="custom--variant-select">
                              ${variantOptions}
                            </select>
                         </div>`
                      : ""
                  }
                  <div class="alioc-add-product-btn">
                    <button class="alioc-btn-add-product" data-product-id="${product.shopify_product_id}">Add</button>
                  </div>
                  <div class="alioc-card-footer-quantity-wrapper hidden">
                    <button class="alioc-btn-input-decrease" data-product-id="${product.shopify_product_id}">-</button>
                    <input
                      class="alioc-form-input"
                      data-product-id="${product.shopify_product_id}"
                      data-variant-id="${product.shopify_variant_ids[0].shopify_variant_id}"
                      data-variant-price="${product.shopify_variant_ids[0].variant_price}"
                      data-title="${product?.product_title}"
                      data-image="${product?.product_image}"
                      value="0"
                      readonly
                    />
                    <button class="alioc-btn-input-increase" data-product-id="${product.shopify_product_id}">+</button>
                  </div>
                </div>
              </div>
            </div>
          </div>`;
      productWrapper.innerHTML = productCard;
      productAlignDiv.appendChild(productWrapper);

      // Update price when a variant is selected
      const variantSelect = productWrapper.querySelector(".custom--variant-select");
      const priceDisplay = productWrapper.querySelector(".alioc-discounted-price");
      const addButton = productWrapper.querySelector(".alioc-btn-add-product");
      const quantityWrapper = productWrapper.querySelector(".alioc-card-footer-quantity-wrapper");
      const decreaseButton = quantityWrapper.querySelector(".alioc-btn-input-decrease");
      const increaseButton = quantityWrapper.querySelector(".alioc-btn-input-increase");
      const quantityInput = quantityWrapper.querySelector(".alioc-form-input");

      if (variantSelect) {
        variantSelect.addEventListener("change", (event) => {
          const selectedOption = event.target.options[event.target.selectedIndex];

          for (let option of event.target.options) {
            option.removeAttribute("selected");
          }

          selectedOption.setAttribute("selected", "selected");

          const variantPrice = selectedOption.getAttribute("data-variant-price");
          const variantId = selectedOption.value;

          // Update price display
          priceDisplay.textContent = `${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${variantPrice}`;

          // Update data-variant-id attribute in input
          quantityInput.setAttribute("data-variant-id", variantId);

          addButton.parentElement.classList.remove("hidden");
          quantityWrapper.classList.add("hidden");
        });
      }

      // Add event listener for "Add" button
      addButton.addEventListener("click", function () {
        const thisParent = this.closest(".alioc-card-footer");
        const selectElement = thisParent.querySelector("select");

        // Set initial quantity to 1
        quantityWrapper.querySelector("input").value = 1;

        // Hide "Add" button and show quantity controls
        addButton.parentElement.classList.add("hidden");
        quantityWrapper.classList.remove("hidden");

        if (selectElement) {
          const selectedOption = selectElement.options[selectElement.selectedIndex];
          selectedOption?.setAttribute("data-quantity", quantityInput.value);
        }

        checkTheSelectedQTYs(bundleConfig);
        handleAddProducts();
        handleAddToCartButton(bundleConfig);
        handlePricing(bundleData);
      });

      // Add event listeners for quantity controls
      decreaseButton.addEventListener("click", function () {
        if (parseInt(quantityInput.value) > 0) {
          quantityInput.value = parseInt(quantityInput.value) - 1; // Ensure numeric subtraction
        }
        if (parseInt(quantityInput.value) < 1) {
          addButton.parentElement.classList.remove("hidden");
          quantityWrapper.classList.add("hidden");
        }

        const thisParent = this.closest(".alioc-card-footer");
        const selectElement = thisParent.querySelector("select");
        if (selectElement) {
          const selectedOption = selectElement.options[selectElement.selectedIndex];
          selectedOption?.setAttribute("data-quantity", quantityInput.value);
        }

        handleAddProducts();
        checkTheSelectedQTYs(bundleConfig);
        handleAddToCartButton(bundleConfig);
        handlePricing(bundleData);
      });

      increaseButton.addEventListener("click", function () {
        const maxQtyAllowed = bundleData.max_qty_allowed;

        quantityInput.value = parseInt(quantityInput.value) + 1; // Correct increment operation

        const thisParent = this.closest(".alioc-card-footer");
        const selectElement = thisParent.querySelector("select");

        if (selectElement) {
          const selectedOption = selectElement.options[selectElement.selectedIndex];
          selectedOption?.setAttribute("data-quantity", quantityInput.value);
        }

        handleAddProducts();
        checkTheSelectedQTYs(bundleConfig);
        handleAddToCartButton(bundleConfig);
        handlePricing(bundleData);
      });
    });
  }

  productsDiv.appendChild(productAlignDiv);
  listContainer.appendChild(productsDiv);
}

function handleDiscounts(bundleData) {
  const selectedBundle = document.querySelector(".alioc-bundle-selector-btn-selected");
  const selectedFrequency = document.querySelector(".alioc-frequency-selector-btn-selected");

  if (selectedBundle && selectedFrequency) {
    const bundleId = selectedBundle.getAttribute("data-bundle-id");
    const selectedBundleData = bundleData?.bundle_sizes?.find((item) => Number(item?.id) === Number(bundleId));
    const frequencyId = selectedFrequency.getAttribute("data-selling-plan-id");

    if (selectedBundleData) {
      const isOneTimeFrequency = frequencyId === "ONETIME";
      const removeDiscounts = selectedBundleData?.applicable_for_one_time_purchase === "false" && isOneTimeFrequency;

      const productCards = document.querySelectorAll(".alioc-bundle-product-wrapper");

      if (productCards?.length > 0) {
        if (bundleData?.bundle_size_type === "Fixed") {
          productCards.forEach((card) => {
            const selectWrapper = card.querySelector("select");
            const input = card.querySelector(".alioc-form-input");

            const displayProductPriceContainer = card.querySelector(".alioc-display-product-price");
            const discountedPriceElement = card.querySelector(".alioc-discounted-price");
            const existingOriginalPriceElement = displayProductPriceContainer.querySelector(".alioc-product-price");
            const originalPrice = parseFloat(displayProductPriceContainer.getAttribute("data-original-price"));

            if (removeDiscounts) {
              // Empty the displayProductPriceContainer
              displayProductPriceContainer.innerHTML = "";

              const newPriceElement = document.createElement("p");
              newPriceElement.className = "alioc-discounted-price";
              newPriceElement.textContent = `${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${originalPrice}`;

              displayProductPriceContainer.appendChild(newPriceElement);
            } else {
              // Apply discounts normally
              let discountedPrice;
              if (bundleData?.discount_type === "Fixed discount") {
                const discountValue = parseFloat(selectedBundleData?.discount_value || 0);
                discountedPrice = Math.max(originalPrice - discountValue, 0).toFixed(2);
              } else if (bundleData?.discount_type === "Percent discount") {
                const discountPercentage = parseFloat(selectedBundleData?.discount_value || 0);
                const discountFactor = Math.min(Math.max(discountPercentage, 0), 100) / 100;
                discountedPrice = (originalPrice * (1 - discountFactor)).toFixed(2);
              }

              if (discountedPriceElement) {
                discountedPriceElement.textContent = `${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${discountedPrice}`;
                discountedPriceElement.classList.add("highlight-discount");
              }

              if (Number(selectedBundleData?.discount_value) > 0) {
                if (!existingOriginalPriceElement) {
                  const newOriginalPriceElement = `
                          &nbsp; &nbsp;
                          <p class="alioc-product-price">${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${originalPrice.toFixed(2)}</p>`;
                  displayProductPriceContainer.insertAdjacentHTML("beforeend", newOriginalPriceElement);
                }
              }
            }

            if (selectWrapper) {
              const options = selectWrapper.querySelectorAll("option");
              options?.forEach((option) => {
                const variantOriginalPrice = parseFloat(option.getAttribute("data-variant-price") || "0");
                let variantDiscountedPrice;

                if (bundleData?.discount_type === "Fixed discount") {
                  const discountValue = parseFloat(selectedBundleData?.discount_value || 0);
                  variantDiscountedPrice = Math.max(variantOriginalPrice - discountValue, 0).toFixed(2);
                } else if (bundleData?.discount_type === "Percent discount") {
                  const discountPercentage = parseFloat(selectedBundleData?.discount_value || 0);
                  const discountFactor = Math.min(Math.max(discountPercentage, 0), 100) / 100;
                  variantDiscountedPrice = (variantOriginalPrice * (1 - discountFactor)).toFixed(2);
                }

                if (removeDiscounts) {
                  variantDiscountedPrice = variantOriginalPrice;
                }

                option.setAttribute("data-variant-price", variantOriginalPrice.toFixed(2));
                option.setAttribute("data-discounted-price", variantDiscountedPrice);
              });
            } else {
              const variantOriginalPrice = parseFloat(input.getAttribute("data-variant-price") || "0");
              let variantDiscountedPrice;

              if (bundleData?.discount_type === "Fixed discount") {
                const discountValue = parseFloat(selectedBundleData?.discount_value || 0);
                variantDiscountedPrice = Math.max(variantOriginalPrice - discountValue, 0).toFixed(2);
              } else if (bundleData?.discount_type === "Percent discount") {
                const discountPercentage = parseFloat(selectedBundleData?.discount_value || 0);
                const discountFactor = Math.min(Math.max(discountPercentage, 0), 100) / 100;
                variantDiscountedPrice = (variantOriginalPrice * (1 - discountFactor)).toFixed(2);
              }

              if (removeDiscounts) {
                variantDiscountedPrice = variantOriginalPrice;
              }

              input.setAttribute("data-variant-price", variantOriginalPrice.toFixed(2));
              input.setAttribute("data-discounted-price", variantDiscountedPrice);
            }
          });
        }
      }
    }
  }
}

function updateFrequencySelector(bundleConfig, frequencyData) {
  // Parse the bundle data
  const bundleData = JSON.parse(bundleConfig?.data);

  const frequencySelectorLabel = document.querySelector(".alioc-frequency-size-selector-label");
  const frequencySelector = document.querySelector(".alioc-frequency-selector");

  // Clear any existing buttons
  frequencySelectorLabel.textContent = bundleData?.customizedata?.selectFrequencyText || "Select frequency";
  frequencySelector.innerHTML = "";

  if (bundleConfig?.purchase_option === "One time + subscription" && bundleData?.default_purchase_option === "ONETIME") {
    bundleState.selectedFrequencyId = "ONETIME";
  } else {
    bundleState.selectedFrequencyId = frequencyData[0]?.sellingPlanId;
  }

  // Add "One-time purchase" option if the purchase_option allows it
  if (bundleConfig?.purchase_option === "One time + subscription") {
    const oneTimeButton = document.createElement("button");
    oneTimeButton.classList.add(
      "alioc-frequency-selector-btn",
      bundleData?.default_purchase_option === "ONETIME" ? "alioc-frequency-selector-btn-selected" : "alioc-frequency-selector-btn-outline", // Default selection for "One-time purchase"
    );
    oneTimeButton.id = "frequency-btn-one-time";
    oneTimeButton.innerText = bundleData?.customizedata?.oneTimePurchaseButtonText || "One-time purchase";
    oneTimeButton.setAttribute("data-selling-plan-id", "ONETIME");
    frequencySelector.appendChild(oneTimeButton);
  }

  // Map subscription frequencies if applicable
  if (bundleConfig?.purchase_option === "Subscription" || bundleConfig?.purchase_option === "One time + subscription") {
    frequencyData.forEach((plan, index) => {
      const button = document.createElement("button");
      button.classList.add(
        "alioc-frequency-selector-btn",
        bundleData?.default_purchase_option === "SUBSCRIPTION" && index === 0
          ? "alioc-frequency-selector-btn-selected"
          : "alioc-frequency-selector-btn-outline",
      );
      button.id = `frequency-btn-${plan.id}`;
      button.innerText = plan.selling_plan_label;

      // Add a data attribute for the sellingPlanId
      button.setAttribute("data-selling-plan-id", plan.sellingPlanId);

      // Append the button to the frequency selector
      frequencySelector.appendChild(button);
    });
  }
}

function chooseFrequencyButtonListeners(bundleData) {
  const frequencyButtons = document.querySelectorAll(".alioc-frequency-selector-btn");

  frequencyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      frequencyButtons.forEach((btn) => {
        if (btn === button) {
          // Add selected class to the clicked button
          btn.classList.add("alioc-frequency-selector-btn-selected");
          btn.classList.remove("alioc-frequency-selector-btn-outline");
        } else {
          // Remove selected class from other buttons
          btn.classList.remove("alioc-frequency-selector-btn-selected");
          btn.classList.add("alioc-frequency-selector-btn-outline");
        }
      });

      // Update the selected frequency in the state
      bundleState.selectedFrequencyId = button.getAttribute("data-selling-plan-id");

      handleDiscounts(bundleData);
      resetData();
    });
  });
}

function chooseBundleSizeButtonListeners(bundleData) {
  const bundleSizeButtons = document.querySelectorAll(".alioc-bundle-selector-btn");

  bundleSizeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      bundleSizeButtons.forEach((btn) => {
        if (btn === button) {
          const bundleId = button.getAttribute("data-bundle-id");
          const selectedBundleData = bundleData?.bundle_sizes?.find((item) => Number(item?.id) === Number(bundleId));
          const productWrapper = document.querySelectorAll(".alioc-bundle-product-wrapper");

          if (
            bundleData?.want_to_create_bundle_categories == "1" &&
            bundleData?.same_product_count_limit === "true" &&
            bundleData?.same_limit_on_all_box_sizes === "false" &&
            selectedBundleData?.same_limit_for_all_categories === "true"
          ) {
            productWrapper.forEach((item) => {
              item.setAttribute("max-product-limit", selectedBundleData?.max_qty_allowed);
            });
          }

          if (
            bundleData?.want_to_create_bundle_categories == "1" &&
            bundleData?.same_product_count_limit === "true" &&
            bundleData?.same_limit_on_all_box_sizes === "false" &&
            selectedBundleData?.same_limit_for_all_categories === "false"
          ) {
            selectedBundleData?.category_lists?.forEach((item) => {
              const category = document.querySelector(`.alioc-category-container-section-${item.title.replace(/\s+/g, "")}`);
              const productWrapper = category.querySelectorAll(".alioc-bundle-product-wrapper");
              productWrapper.forEach((product) => {
                product.setAttribute("max-product-limit", item?.max_qty_allowed);
              });
            });
          }

          if (
            bundleData?.want_to_create_bundle_categories == "0" &&
            bundleData?.same_product_count_limit === "true" &&
            bundleData?.same_limit_on_all_box_sizes === "false"
          ) {
            productWrapper.forEach((item) => {
              item.setAttribute("max-product-limit", selectedBundleData?.max_qty_allowed);
            });
          }

          // Add selected class to the clicked button
          btn.classList.add("alioc-bundle-selector-btn-selected");
          btn.classList.remove("alioc-bundle-selector-btn-outline");
        } else {
          // Remove selected class from other buttons
          btn.classList.remove("alioc-bundle-selector-btn-selected");
          btn.classList.add("alioc-bundle-selector-btn-outline");
        }
      });

      // Update the selected bundle in the state
      bundleState.selectedBundleId = button.getAttribute("data-bundle-id");
      bundleState.selectedBundleSize = button.getAttribute("max-product-size");

      checkTheSelectedQTYs(bundleConfig);
      handleDiscounts(bundleData);
      resetData();
    });
  });
}

function checkTheSelectedQTYs(bundleConfig) {
  const bundleData = JSON.parse(bundleConfig?.data);
  const selectedElement = document.createElement("div");
  const selectedProductsWrapper = document.querySelector(".alioc-selected-products");
  let totalSelectedQty = 0;

  const productCards = document.querySelectorAll(".alioc-bundle-product-wrapper");
  const categories = document.querySelectorAll(".alioc-category-container-section");

  productCards?.forEach((card) => {
    const selectWrapper = card.querySelector("select");
    const input = card.querySelector(".alioc-form-input");

    if (selectWrapper) {
      const options = selectWrapper.querySelectorAll("option");
      options?.forEach((option) => {
        const quantity = Number(option?.getAttribute("data-quantity"));

        if (quantity > 0) {
          totalSelectedQty += quantity;

          const cardHtml = productList(option);
          selectedElement.innerHTML += cardHtml;
        }
      });
    } else {
      const inputQuantity = Number(input?.value);

      if (Number(input.value) > 0) {
        totalSelectedQty += inputQuantity;

        const cardHtml = productList(input);
        selectedElement.innerHTML += cardHtml;
      }
    }
  });

  if (bundleData?.want_to_create_bundle_categories === "1" && bundleConfig?.bundle_size_type === "Range") {
    if (Number(bundleState?.selectedBundleMax) === 0 || Number(totalSelectedQty) < Number(bundleState?.selectedBundleMax)) {
      categories?.forEach((category) => {
        category.querySelectorAll(".alioc-btn-input-increase, .alioc-btn-add-product").forEach((increaseBtn) => {
          const card = increaseBtn.closest(".alioc-bundle-product-wrapper");
          const selectWrapper = card.querySelector("select");
          const input = card.querySelector(".alioc-form-input");
          const maxProductLimit = Number(card?.getAttribute("max-product-limit")); // Card's individual limit
          const categoryMinLimit = category.getAttribute("min-product-limit") || 0;
          const categoryMaxLimit =
            Number(category.getAttribute("max-product-limit")) === 0 ? bundleState?.selectedBundleMax : category.getAttribute("max-product-limit");

          let productQty = 0;

          if (selectWrapper) {
            const options = selectWrapper.querySelectorAll("option");
            options?.forEach((option) => {
              const quantity = Number(option?.getAttribute("data-quantity"));

              if (quantity > 0) {
                productQty += quantity;
              }
            });
          } else {
            const inputQuantity = Number(input?.value);

            if (Number(input.value) > 0) {
              productQty += inputQuantity;
            }
          }

          let canIncrease = true;
          if (maxProductLimit && productQty >= Number(maxProductLimit)) {
            canIncrease = false; // Disable if card's limit is reached
          }

          const categorySelectedQty = Array.from(category.querySelectorAll(".alioc-form-input")).reduce((total, input) => {
            return total + parseFloat(input.value);
          }, 0);

          if (categorySelectedQty >= categoryMaxLimit || totalSelectedQty >= Number(bundleState?.selectedBundleMax)) {
            canIncrease = false; // Disable if category's limit is reached or overall bundle size is exceeded
          }

          // if (canIncrease) {
          //   increaseBtn.disabled = false;
          //   increaseBtn.style.opacity = 1;
          // } else {
          //   increaseBtn.disabled = true;
          //   increaseBtn.style.opacity = 0.5;
          // }
        });
      });
    } else {
      categories?.forEach((category) => {
        category.querySelectorAll(".alioc-btn-input-increase, .alioc-btn-add-product").forEach((btn) => {
          btn.disabled = true;
          btn.style.opacity = 0.5;
        });
      });
    }
  }

  if (bundleData?.want_to_create_bundle_categories === "0" && bundleConfig?.bundle_size_type === "Range") {
    if (Number(bundleState?.selectedBundleMax) === 0 || Number(totalSelectedQty) < Number(bundleState?.selectedBundleMax)) {
      productCards?.forEach((card) => {
        card.querySelectorAll(".alioc-btn-input-increase, .alioc-btn-add-product").forEach((increaseBtn) => {
          const selectWrapper = card.querySelector("select");
          const input = card.querySelector(".alioc-form-input");
          const maxProductLimit = Number(card?.getAttribute("max-product-limit")); // Card's individual limit
          let productQty = 0;

          if (selectWrapper) {
            const options = selectWrapper.querySelectorAll("option");
            options?.forEach((option) => {
              const quantity = Number(option?.getAttribute("data-quantity"));

              if (quantity > 0) {
                productQty += quantity;
              }
            });
          } else {
            const inputQuantity = Number(input?.value);

            if (Number(input.value) > 0) {
              productQty += inputQuantity;
            }
          }

          let canIncrease = true;
          if (maxProductLimit && productQty >= Number(maxProductLimit)) {
            canIncrease = false; // Disable if card's limit is reached
          }

          if (Number(bundleState?.selectedBundleMax) > 0 && totalSelectedQty >= Number(bundleState?.selectedBundleMax)) {
            canIncrease = false; // Disable if category's limit is reached or overall bundle size is exceeded
          }

          if (canIncrease) {
            increaseBtn.disabled = false;
            increaseBtn.style.opacity = 1;
          } else {
            increaseBtn.disabled = true;
            increaseBtn.style.opacity = 0.5;
          }
        });
      });
    } else {
      productCards?.forEach((card) => {
        card.querySelectorAll(".alioc-btn-input-increase, .alioc-btn-add-product").forEach((btn) => {
          btn.disabled = true;
          btn.style.opacity = 0.5;
        });
      });
    }
  }

  if (bundleData?.want_to_create_bundle_categories === "1" && bundleConfig?.bundle_size_type === "Fixed") {
    if (Number(totalSelectedQty) < Number(bundleState?.selectedBundleSize)) {
      categories?.forEach((category) => {
        category.querySelectorAll(".alioc-btn-input-increase, .alioc-btn-add-product").forEach((increaseBtn) => {
          const card = increaseBtn.closest(".alioc-bundle-product-wrapper");
          const selectWrapper = card.querySelector("select");
          const input = card.querySelector(".alioc-form-input");
          const maxProductLimit = Number(card?.getAttribute("max-product-limit")); // Card's individual limit
          const categoryMinLimit = category.getAttribute("min-product-limit") || 0; // Category's minimum limit
          const categoryMaxLimit =
            Number(category.getAttribute("max-product-limit")) === 0 ? bundleState?.selectedBundleSize : category.getAttribute("max-product-limit"); // Category's maximum limit

          let productQty = 0;

          if (selectWrapper) {
            const options = selectWrapper.querySelectorAll("option");
            options?.forEach((option) => {
              const quantity = Number(option?.getAttribute("data-quantity"));

              if (quantity > 0) {
                productQty += quantity;
              }
            });
          } else {
            const inputQuantity = Number(input?.value);

            if (Number(input.value) > 0) {
              productQty += inputQuantity;
            }
          }

          let canIncrease = true;
          if (maxProductLimit && productQty >= Number(maxProductLimit)) {
            canIncrease = false; // Disable if card's limit is reached
          }

          const categorySelectedQty = Array.from(category.querySelectorAll(".alioc-form-input")).reduce((total, input) => {
            return total + parseFloat(input.value);
          }, 0);

          if (categorySelectedQty >= categoryMaxLimit || totalSelectedQty >= Number(bundleState?.selectedBundleSize)) {
            canIncrease = false; // Disable if category's limit is reached or overall bundle size is exceeded
          }

          if (canIncrease) {
            increaseBtn.disabled = false;
            increaseBtn.style.opacity = 1;
          } else {
            increaseBtn.disabled = true;
            increaseBtn.style.opacity = 0.5;
          }
        });
      });
    } else {
      categories?.forEach((category) => {
        category.querySelectorAll(".alioc-btn-input-increase, .alioc-btn-add-product").forEach((btn) => {
          btn.disabled = true;
          btn.style.opacity = 0.5;
        });
      });
    }
  }

  if (bundleData?.want_to_create_bundle_categories === "0" && bundleConfig?.bundle_size_type === "Fixed") {
    if (Number(totalSelectedQty) < Number(bundleState?.selectedBundleSize)) {
      productCards?.forEach((card) => {
        card.querySelectorAll(".alioc-btn-input-increase, .alioc-btn-add-product").forEach((increaseBtn) => {
          const card = increaseBtn.closest(".alioc-bundle-product-wrapper");
          const selectWrapper = card.querySelector("select");
          const input = card.querySelector(".alioc-form-input");
          const maxProductLimit = Number(card?.getAttribute("max-product-limit")); // Card's individual limit

          let productQty = 0;

          if (selectWrapper) {
            const options = selectWrapper.querySelectorAll("option");
            options?.forEach((option) => {
              const quantity = Number(option?.getAttribute("data-quantity"));

              if (quantity > 0) {
                productQty += quantity;
              }
            });
          } else {
            const inputQuantity = Number(input?.value);

            if (Number(input.value) > 0) {
              productQty += inputQuantity;
            }
          }

          let canIncrease = true;
          if (maxProductLimit && productQty >= Number(maxProductLimit)) {
            canIncrease = false; // Disable if card's limit is reached
          }

          if (totalSelectedQty >= Number(bundleState?.selectedBundleSize)) {
            canIncrease = false; // Disable if category's limit is reached or overall bundle size is exceeded
          }

          if (canIncrease) {
            increaseBtn.disabled = false;
            increaseBtn.style.opacity = 1;
          } else {
            increaseBtn.disabled = true;
            increaseBtn.style.opacity = 0.5;
          }
        });
      });
    } else {
      productCards?.forEach((card) => {
        card.querySelectorAll(".alioc-btn-input-increase, .alioc-btn-add-product").forEach((btn) => {
          btn.disabled = true;
          btn.style.opacity = 0.5;
        });
      });
    }
  }

  selectedProductsWrapper.innerHTML = selectedElement.innerHTML;
}

function handleAddProducts() {
  const productCards = document.querySelectorAll(".alioc-bundle-product-wrapper");
  const inputs = document.querySelectorAll(".alioc-form-input");
  const products = [];

  productCards?.forEach((card) => {
    const selectWrapper = card.querySelector("select");
    if (selectWrapper) {
      const options = selectWrapper.querySelectorAll("option");
      options?.forEach((option) => {
        if (Number(option?.getAttribute("data-quantity")) > 0) {
          products.push({
            id: option.value,
            quantity: Number(option?.getAttribute("data-quantity")),
          });
        }
      });
    } else {
      const input = card.querySelector(".alioc-form-input");
      if (Number(input.value) > 0) {
        products.push({
          id: input.getAttribute("data-variant-id"),
          quantity: Number(input.value),
        });
      }
    }
  });

  bundleState.products = products;
}

function handleAddToCartButton(bundleConfig) {
  let totalSelectedQty = 0;

  const productCards = document.querySelectorAll(".alioc-bundle-product-wrapper");
  const addToCartBtn = document.querySelector(".alioc-btn-add-to-cart");
  const progressBarContainer = document.querySelector(".alioc-bundle-progress-bar-container");
  const progressBarLine = document.querySelector(".alioc-progress-range-line.left");
  const progressRangeDot = document.querySelector(".dot-container .alioc-progress-range-dot");
  const progressRangeLabel = document.querySelector(".label-container .milestones .label");
  const displaySelectedProducts = document.querySelector(".alioc-display-selected-products");
  const selectedProductsToggle = displaySelectedProducts.querySelector(".selected-products-toggle");
  const showMoreLessText = selectedProductsToggle.querySelector(".alioc-show-more-less-text");

  const perItemProgressFixed = 100 / Number(bundleState?.selectedBundleSize);
  // const perItemProgressRange = 100 / Number(bundleState?.selectedBundleMax);

  productCards?.forEach((card) => {
    const selectWrapper = card.querySelector("select");
    if (selectWrapper) {
      const options = selectWrapper.querySelectorAll("option");
      options?.forEach((option) => {
        if (Number(option?.getAttribute("data-quantity")) > 0) {
          totalSelectedQty += parseFloat(option?.getAttribute("data-quantity"));
        }
      });
    } else {
      const input = card.querySelector(".alioc-form-input");
      if (Number(input.value) > 0) {
        totalSelectedQty += parseFloat(input.value);
      }
    }
  });

  const updateProgress = (progressWidth) => {
    progressBarLine.style.width = `${progressWidth}%`;
    if (progressRangeDot) {
      progressRangeDot.classList.toggle("active-dots", progressWidth >= 100);
    }
    if (progressRangeLabel) {
      progressRangeLabel.textContent = totalSelectedQty;
      progressRangeLabel.classList.toggle("active-label", progressWidth >= 100);
    }
  };

  const toggleAddToCartButton = (enable) => {
    addToCartBtn.disabled = !enable;
    addToCartBtn.querySelectorAll("p").forEach((p) => {
      p.classList.toggle("alioc-bundle-total-label-disabled", !enable);
      p.classList.toggle("alioc-bundle-total-label", enable);
    });
  };

  if (bundleConfig?.bundle_size_type === "Range") {
    const minQty = Number(bundleState?.selectedBundleMin);
    const maxQty = Number(bundleState?.selectedBundleMax);

    // const progressWidth = perItemProgressRange * totalSelectedQty;

    if (maxQty === 0) {
      // Unlimited products scenario
      progressBarContainer.style.display = totalSelectedQty >= minQty ? "block" : "none";
      selectedProductsToggle.style.display = totalSelectedQty > 0 ? "block" : "none";
      selectedProductsToggle.innerHTML =
        totalSelectedQty > 0
          ? `
            <div class="alioc-show-more-less-text alioc-bundle-add-min-item-text">
                Minimum order of ${minQty} packs needed&nbsp;
                <svg width="14" height="10" viewBox="0 0 10 8">
                  <path d="M2.08578644,7.29289322 C1.69526215,7.68341751 1.69526215,8.31658249 2.08578644,8.70710678 C2.47631073,9.09763107 3.10947571,9.09763107 3.5,8.70710678 L8.20710678,4 L3.5,-0.707106781 C3.10947571,-1.09763107 2.47631073,-1.09763107 2.08578644,-0.707106781 C1.69526215,-0.316582489 1.69526215,0.316582489 2.08578644,0.707106781 L5.37867966,4 L2.08578644,7.29289322 Z" transform="translate(5.000000, 4.000000) rotate(-90.000000) translate(-5.000000, -4.000000) "></path>
                </svg>
            </div>
        `
          : "";
      toggleAddToCartButton(totalSelectedQty >= minQty);
      updateProgress(100);
    } else {
      const progressWidth = (100 / maxQty) * totalSelectedQty;

      progressBarContainer.style.display = totalSelectedQty >= minQty ? "block" : "none";
      selectedProductsToggle.style.display = totalSelectedQty > 0 ? "block" : "none";
      selectedProductsToggle.innerHTML =
        totalSelectedQty > 0
          ? `
            <div class="alioc-show-more-less-text alioc-bundle-add-min-item-text">
                Minimum order of ${minQty} packs needed&nbsp;
                <svg width="14" height="10" viewBox="0 0 10 8">
                  <path d="M2.08578644,7.29289322 C1.69526215,7.68341751 1.69526215,8.31658249 2.08578644,8.70710678 C2.47631073,9.09763107 3.10947571,9.09763107 3.5,8.70710678 L8.20710678,4 L3.5,-0.707106781 C3.10947571,-1.09763107 2.47631073,-1.09763107 2.08578644,-0.707106781 C1.69526215,-0.316582489 1.69526215,0.316582489 2.08578644,0.707106781 L5.37867966,4 L2.08578644,7.29289322 Z" transform="translate(5.000000, 4.000000) rotate(-90.000000) translate(-5.000000, -4.000000) "></path>
                </svg>
            </div>
        `
          : "";
      toggleAddToCartButton(totalSelectedQty >= minQty);
      updateProgress(progressWidth);
    }
  } else if (bundleConfig?.bundle_size_type === "Fixed") {
    const fixedQty = Number(bundleState?.selectedBundleSize);
    const progressWidth = perItemProgressFixed * totalSelectedQty;

    progressBarContainer.style.display = totalSelectedQty > 0 ? "block" : "none";
    selectedProductsToggle.style.display = totalSelectedQty > 0 ? "block" : "none";
    selectedProductsToggle.innerHTML =
      totalSelectedQty > 0
        ? `
            <div class="alioc-show-more-less-text alioc-bundle-add-min-item-text">
                Minimum order of ${fixedQty} packs needed&nbsp;
                <svg width="14" height="10" viewBox="0 0 10 8">
                  <path d="M2.08578644,7.29289322 C1.69526215,7.68341751 1.69526215,8.31658249 2.08578644,8.70710678 C2.47631073,9.09763107 3.10947571,9.09763107 3.5,8.70710678 L8.20710678,4 L3.5,-0.707106781 C3.10947571,-1.09763107 2.47631073,-1.09763107 2.08578644,-0.707106781 C1.69526215,-0.316582489 1.69526215,0.316582489 2.08578644,0.707106781 L5.37867966,4 L2.08578644,7.29289322 Z" transform="translate(5.000000, 4.000000) rotate(-90.000000) translate(-5.000000, -4.000000) "></path>
                </svg>
            </div>
        `
        : "";
    updateProgress(progressWidth);
    toggleAddToCartButton(totalSelectedQty >= fixedQty);
  }
}

function resetData() {
  // Select all relevant elements
  const productCards = document.querySelectorAll(".alioc-bundle-product-wrapper");
  const addButton = document.querySelectorAll(".alioc-add-product-btn");
  const quantityWrapper = document.querySelectorAll(".alioc-card-footer-quantity-wrapper");
  const categories = document.querySelectorAll(".alioc-category-container-section");
  const addToCartBtn = document.querySelector(".alioc-btn-add-to-cart");
  const progressBarContainer = document.querySelector(".alioc-bundle-progress-bar-container");
  const progressBarLine = document.querySelector(".alioc-progress-range-line.left");
  const progressRangeDot = document.querySelector(".dot-container .alioc-progress-range-dot");
  const progressRangeLabel = document.querySelector(".label-container .milestones .label");
  const bundleTotalLabel = document.querySelectorAll(".bundle_total_label");
  const displaySelectedProduct = document.querySelector(".alioc-display-selected-products");
  const selectedProductsToggle = displaySelectedProduct.querySelector(".selected-products-toggle");
  const selectedProducts = displaySelectedProduct.querySelector(".alioc-selected-products");

  // Reset product card quantities
  productCards?.forEach((card) => {
    const selectWrapper = card.querySelector("select");
    if (selectWrapper) {
      const options = selectWrapper.querySelectorAll("option");
      options?.forEach((option) => {
        if (Number(option?.getAttribute("data-quantity")) > 0) {
          option?.setAttribute("data-quantity", "0");
        }
      });
    } else {
      const input = card.querySelector(".alioc-form-input");
      if (Number(input.value) > 0) {
        input.value = "0";
      }
    }
  });

  // Show "Add Product" buttons and hide quantity wrappers
  addButton?.forEach((item) => item.classList.remove("hidden"));
  quantityWrapper?.forEach((item) => item.classList.add("hidden"));

  // Enable buttons on product cards
  productCards?.forEach((card) => {
    card.querySelectorAll(".alioc-btn-input-increase, .alioc-btn-add-product").forEach((btn) => {
      btn.disabled = false;
      btn.style.opacity = 1;
    });
  });

  // Disable "Add to Cart" button
  addToCartBtn.disabled = true;

  // Update bundle total label styles
  bundleTotalLabel.forEach((p) => {
    p.classList.add("alioc-bundle-total-label-disabled");
    p.classList.remove("alioc-bundle-total-label");
  });

  // Reset progress bar
  progressBarContainer.style.display = "none";
  progressBarLine.style.width = "0%";

  // Reset bundle state and selected products display
  bundleState.products = [];
  displaySelectedProduct.classList.remove("is_open");
  selectedProductsToggle.style.display = "none";
  selectedProductsToggle.innerHTML = "";
  selectedProducts.innerHTML = "";

  // Handle pricing
  handlePricing(bundleData);
}

function navigateAfterAdd(bundleConfig) {
  if (bundleConfig?.cart_redirection === "cart") {
    window.location.href = "/cart";
  } else if (bundleConfig?.cart_redirection === "checkout") {
    window.location.href = "/checkout";
  } else if (bundleConfig?.cart_redirection === "custom_url") {
    window.location.href = bundleConfig?.redirection_url;
  }
}

function handlePricing(bundleData) {
  let totalPrice = 0;
  let totalDiscountedPrice = 0;
  let totalSelectedQty = 0;

  const productCards = document.querySelectorAll(".alioc-bundle-product-wrapper");
  const displaySavedTotalWrapper = document.querySelector(".alioc-display-saved-total");
  const bundleTotalLabel = displaySavedTotalWrapper.querySelector(".bundle_total_label");
  const bundleTotalSaveLabel = displaySavedTotalWrapper.querySelector(".bundle_total_save_label");

  productCards?.forEach((card) => {
    const selectWrapper = card.querySelector("select");

    if (selectWrapper) {
      const options = selectWrapper.querySelectorAll("option");

      options?.forEach((option) => {
        const quantity = Number(option?.getAttribute("data-quantity")) || 0;
        if (quantity > 0) {
          const originalPrice = parseFloat(option?.getAttribute("data-variant-price")) || 0;
          const discountedPrice = parseFloat(option?.getAttribute("data-discounted-price")) || 0;

          totalPrice += originalPrice * quantity;
          totalDiscountedPrice += discountedPrice * quantity ;
          totalSelectedQty += quantity;
        }
      });
    } else {
      const input = card.querySelector(".alioc-form-input");
      const quantity = Number(input?.value) || 0;

      if (quantity > 0) {
        const originalPrice = parseFloat(input?.getAttribute("data-variant-price")) || 0;
        const discountedPrice = parseFloat(input?.getAttribute("data-discounted-price")) || 0;

        totalPrice += originalPrice * quantity;
        totalDiscountedPrice += discountedPrice * quantity;
        totalSelectedQty += quantity;
      }
    }
  });

  if (
    bundleData?.bundle_size_type === "Range" &&
    bundleData?.discount_type === "Fixed discount" &&
    bundleData?.discount_eligibility === "Based on item count"
  ) {
    // Sort the discount rates in descending order by "min" value to prioritize the highest discount
    const sortedRangeDiscountRates = [...bundleData?.range_discount_rates].sort((a, b) => b.min - a.min);

    // Find the first applicable discount rate
    const rangeDiscount = sortedRangeDiscountRates?.find((rate) => totalSelectedQty >= parseInt(rate.min));

    if (rangeDiscount) {
      const discountValue = parseFloat(rangeDiscount.discount_value || 0);
      totalDiscountedPrice = Math.max(totalPrice - discountValue, 0);
      const totalSavings = totalPrice - totalDiscountedPrice;
      bundleState.discountId = rangeDiscount?.id;

      if (totalDiscountedPrice > 0) {
        bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalDiscountedPrice.toFixed(2)}`;
        bundleTotalSaveLabel.style.display = "flex";
        bundleTotalSaveLabel.textContent = `(SAVED ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalSavings.toFixed(2)})`;
      }
    } else {
      bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalPrice.toFixed(2)}`;
      bundleTotalSaveLabel.style.display = "none";
    }
  }

  if (
    bundleData?.bundle_size_type === "Range" &&
    bundleData?.discount_type === "Fixed discount" &&
    bundleData?.discount_eligibility === "Based on purchase amount"
  ) {
    const sortedRangeDiscountRates = [...bundleData?.range_discount_rates].sort((a, b) => b.min - a.min);

    const rangeDiscount = sortedRangeDiscountRates.find(
      (rate) => totalPrice >= parseFloat(rate.min), // Check based on the total price
    );

    if (rangeDiscount) {
      const discountValue = parseFloat(rangeDiscount.discount_value || 0);
      totalDiscountedPrice = Math.max(totalPrice - discountValue, 0); // Apply the discount to the total
      const totalSavings = totalPrice - totalDiscountedPrice; // Recalculate total savings
      bundleState.discountId = rangeDiscount?.id;

      if (totalDiscountedPrice > 0) {
        bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalDiscountedPrice.toFixed(2)}`;
        bundleTotalSaveLabel.style.display = "flex";
        bundleTotalSaveLabel.textContent = `(SAVED ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalSavings.toFixed(2)})`;
      }
    } else {
      bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalPrice.toFixed(2)}`;
      bundleTotalSaveLabel.style.display = "none";
    }

    if (totalDiscountedPrice === 0) {
      bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalPrice.toFixed(2)}`;
    }
  }

  if (
    bundleData?.bundle_size_type === "Range" &&
    bundleData?.discount_type === "Percent discount" &&
    bundleData?.discount_eligibility === "Based on item count"
  ) {
    const sortedRangeDiscountRates = [...bundleData?.range_discount_rates].sort((a, b) => b.min - a.min);

    const rangeDiscount = sortedRangeDiscountRates?.find((rate) => totalSelectedQty >= parseInt(rate.min));

    if (rangeDiscount) {
      const discountPercentage = parseFloat(rangeDiscount.discount_value || 0);

      const discountAmount = (totalPrice * discountPercentage) / 100;
      totalDiscountedPrice = Math.max(totalPrice - discountAmount, 0);
      const totalSavings = totalPrice - totalDiscountedPrice;
      bundleState.discountId = rangeDiscount?.id;

      if (totalDiscountedPrice > 0) {
        bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalDiscountedPrice.toFixed(2)}`;
        bundleTotalSaveLabel.style.display = "flex";
        bundleTotalSaveLabel.textContent = `(SAVED ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalSavings.toFixed(2)})`;
      }
    } else {
      bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalPrice.toFixed(2)}`;
      bundleTotalSaveLabel.style.display = "none";
    }

    if (totalDiscountedPrice === 0) {
      bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalPrice.toFixed(2)}`;
    }
  }

  if (
    bundleData?.bundle_size_type === "Range" &&
    bundleData?.discount_type === "Percent discount" &&
    bundleData?.discount_eligibility === "Based on purchase amount"
  ) {
    const sortedRangeDiscountRates = [...bundleData?.range_discount_rates].sort((a, b) => b.min - a.min);

    const rangeDiscount = sortedRangeDiscountRates?.find((rate) => totalPrice >= parseInt(rate.min));

    if (rangeDiscount) {
      const discountPercentage = parseFloat(rangeDiscount.discount_value || 0);

      const discountAmount = (totalPrice * discountPercentage) / 100;
      totalDiscountedPrice = Math.max(totalPrice - discountAmount, 0);
      const totalSavings = totalPrice - totalDiscountedPrice;
      bundleState.discountId = rangeDiscount?.id;

      if (totalDiscountedPrice > 0) {
        bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalDiscountedPrice.toFixed(2)}`;
        bundleTotalSaveLabel.style.display = "flex";
        bundleTotalSaveLabel.textContent = `(SAVED ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalSavings.toFixed(2)})`;
      }
    } else {
      bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalPrice.toFixed(2)}`;
      bundleTotalSaveLabel.style.display = "none";
    }

    if (totalDiscountedPrice === 0) {
      bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalPrice.toFixed(2)}`;
    }
  }

  if (bundleData?.bundle_size_type === "Fixed") {
    if (Number(totalPrice) > Number(totalDiscountedPrice)) {
      const totalSavings = totalPrice - totalDiscountedPrice;
      bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalDiscountedPrice?.toFixed(2)}`;
      bundleTotalSaveLabel.style.display = "flex";
      bundleTotalSaveLabel.textContent = `(SAVED ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalSavings.toFixed(2)})`;
    } else {
      bundleTotalLabel.textContent = `Total: ${window?.SUBSCRIPTION_BUNDLE?.subscriptionBundle?.currency_symbol || "$"}${totalPrice.toFixed(2)}`;
      bundleTotalSaveLabel.style.display = "none";
    }
  }

}

function productList(element) {
  const name = element.getAttribute("data-title");
  const image = element.getAttribute("data-image");
  const id = element.getAttribute("data-input-id");

  const cardHtml = `
      <div class="alioc-bundle-footer-product-container">
        <div class="alioc-bundle-footer-product-card-wrapper">
          <div class="alioc-card alioc-selected-product-card">
            <div class="alioc-card-remove-icon" data-id="${id}">
                <svg version="1.1" id="Layer_1" x="0px" y="0px" width="6px" height="6px" viewBox="0 0 121.31 122.876" enable-background="new 0 0 121.31 122.876">
                  <g><path fill-rule="evenodd" clip-rule="evenodd" d="M90.914,5.296c6.927-7.034,18.188-7.065,25.154-0.068 c6.961,6.995,6.991,18.369,0.068,25.397L85.743,61.452l30.425,30.855c6.866,6.978,6.773,18.28-0.208,25.247 c-6.983,6.964-18.21,6.946-25.074-0.031L60.669,86.881L30.395,117.58c-6.927,7.034-18.188,7.065-25.154,0.068 c-6.961-6.995-6.992-18.369-0.068-25.397l30.393-30.827L5.142,30.568c-6.867-6.978-6.773-18.28,0.208-25.247 c6.983-6.963,18.21-6.946,25.074,0.031l30.217,30.643L90.914,5.296L90.914,5.296z"></path></g>
                </svg>
            </div>
            <div class="alioc-card-header-selected-product">
              <div class="alioc-card-header-selected-product-inner">
                <div class="alioc-image-product-sm undefined">
                  <img src="${image}" class="alioc-img-fit undefined">
                </div>
              </div>
            </div>
            <div class="alioc-card-body-title-wrapper">
              <p class="alioc-text-p3  m-0 alioc-bundle-line-height-0-8 alioc-selected-products-title">
                ${name}
              </p>
            </div>
          </div>
        </div>
      </div>
    `;

  return cardHtml;
}

function showLoadingSpinner() {
  const btnTextContainer = addToCartButton.querySelector(".alioc-bundle-cart-btn-text-container");
  const svg = addToCartButton.querySelector(".alioc-spinner-default ");

  addToCartButton.setAttribute("disabled", "true"); // Disable the button while loading
  btnTextContainer.style.display = "none"; // Hide the "Add to cart" text
  svg.style.display = "flex";
}

function hideLoadingSpinner() {
  const btnTextContainer = addToCartButton.querySelector(".alioc-bundle-cart-btn-text-container");
  const svg = addToCartButton.querySelector(".alioc-spinner-default ");
  if (svg) {
    svg.style.display = "none";
  }
  btnTextContainer.style.display = "flex"; // Show the "Add to cart" text again
  addToCartButton.removeAttribute("disabled"); // Re-enable the button
}

addToCartButton.addEventListener("click", () => {
  // Show the loading spinner and hide the text
  showLoadingSpinner();

  const formData = {
    items: bundleState.products.map((product) => ({
      id: product.id, // Variant ID
      quantity: product.quantity, // Quantity for each product
      selling_plan: bundleState.selectedFrequencyId === "ONETIME" ? "" : bundleState.selectedFrequencyId.split("/").pop(),
      properties: {
        _bundle_product: `${window.SUBSCRIPTION_BUNDLE.subscriptionBundleProduct.handle}_${
          window.SUBSCRIPTION_BUNDLE.subscriptionBundleProduct.id
        }_${Date.now()}`,
      },
    })),
  };

  let appliedDiscount = null;

  if (bundleConfig?.bundle_discounts && bundleConfig?.bundle_discounts?.length > 0) {
    if (bundleConfig?.bundle_size_type === "Fixed") {
      appliedDiscount = bundleConfig.bundle_discounts?.find((discount) => Number(discount?.bundle_size_id) === Number(bundleState?.selectedBundleId));
    } else if (bundleConfig?.bundle_size_type === "Range") {
      appliedDiscount = bundleConfig.bundle_discounts.find((discount) => Number(discount?.bundle_size_id) === Number(bundleState?.discountId));
    }
  }

  const applyDiscountCode = async (discountCode) => {
    try {
      const response = await fetch(`/discount/${discountCode}`, {
        method: "GET",
      });
      if (!response.ok) {
        throw new Error("Failed to apply discount code.");
      }
      const data = await response.json();
      console.log("Discount applied successfully:", data);
    } catch (error) {
      console.error("Error applying discount code:", error);
    }
  };

  const clearCartAndAddItems = () => {
    fetch(window.Shopify.routes.root + "cart/clear.js", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to clear the cart");
        }

        return fetch(window.Shopify.routes.root + "cart/add.js", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        });
      })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to add items to the cart");
        }
        return response.json();
      })
      .then((data) => {
        hideLoadingSpinner();
        if (appliedDiscount && appliedDiscount.status === "ACTIVE") {
          return applyDiscountCode(appliedDiscount.discount_code);
        }
      })
      .then((data) => {
        navigateAfterAdd(bundleConfig);
      })
      .catch((error) => {
        console.error("Error:", error);
        hideLoadingSpinner();
      });
  };

  if (bundleConfig?.cart_redirection === "checkout") {
    clearCartAndAddItems();
  } else {
    fetch(window.Shopify.routes.root + "cart/add.js", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to add items to the cart");
        }
        return response.json();
      })
      .then(() => {
        hideLoadingSpinner();
        if (appliedDiscount && appliedDiscount?.status === "ACTIVE") {
          return applyDiscountCode(appliedDiscount.discount_code);
        }
      })
      .then(() => {
        navigateAfterAdd(bundleConfig);
      })
      .catch((error) => {
        console.error("Error:", error);
        hideLoadingSpinner();
      });
  }
});
