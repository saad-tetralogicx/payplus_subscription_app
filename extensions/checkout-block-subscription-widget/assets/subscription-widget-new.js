function renderSellingPlansTiles(variantId, sellingPlanId) {
  const sellingPlanWidget = document.getElementById("aioc_subscription_widget");
  sellingPlanWidget.innerHTML = ""; // Clear previous plans

  // Find the variant
  const variant = window.SUBSCRIPTION_CONFIG.productData.variants.find((v) => Number(v.id) === Number(variantId));
  const oneTimePurchase = window.SUBSCRIPTION_CONFIG.oneTimePurchase.find((v) => Number(v.id) === Number(variantId));

  if (!variant || !variant.selling_plan_allocations?.length) return;

  const basePrice = variant.price / 100;
  const oneTimePurchaseEnabled = oneTimePurchase ? oneTimePurchase.one_time === 0 : false;

  // Check if any selling plan is selected; default to 'one-time' only if none are selected
  const isOneTimeSelected = !sellingPlanId || sellingPlanId === "one-time";

  // Build the selling plan HTML dynamically
  const planHTML = `
    <div class="selling-plans-wrapper">
      <div class="selling-plans selling-plans-grid-style">
        ${
          oneTimePurchaseEnabled
            ? `
          <div class="selling_plans-tiles plan-box ${isOneTimeSelected ? `selected` : ``}" selling-plan-id="one-time" onclick="updateURL('one-time')">
            <div class="radio-button-text-wrapper">
              <label for="selling_plan_one_time" class="radio-label radio-label-text">
                <input
                  class="radio-label-input selling-plan-radio-label"
                  id="selling_plan_one_time"
                  name="selling_plan"
                  ${isOneTimeSelected ? `checked` : ``}
                  value=""
                  onclick="updateURL('one-time')"
                >
                <span class="radio-label-text">One-Time Purchase</span>
              </label>
              <div class="subscription-discount-label-container">
                <div class="tile-option-price">
                  <span class="final-price">$${basePrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>`
            : ``
        }

        ${variant.selling_plan_allocations
          .map((planAllocation) => {
            const sellingPlan = window.SUBSCRIPTION_CONFIG.productData.selling_plan_groups
              .flatMap((group) => group.selling_plans)
              .find((plan) => plan.id === planAllocation.selling_plan_id);

            if (!sellingPlan) return "";

            const { discount, discountType } = calculatePlanDiscount(sellingPlan);

            return `
                <div 
                  class="selling_plans-tiles plan-box ${sellingPlan.id === sellingPlanId ? `selected` : ``}" 
                  selling-plan-id="${sellingPlan.id}" 
                  onclick="updateURL('${sellingPlan.id}')"
                >
                  <div class="radio-button-text-wrapper">
                    <label for="selling_plan_${sellingPlan.id}" class="radio-label radio-label-text">
                      <input
                        class="radio-label-input selling-plan-radio-label"
                        id="selling_plan_${sellingPlan.id}"
                        data-selling-plan-name="${sellingPlan.name}"
                        type="radio"
                        name="selling_plan"
                        value="${sellingPlan.id}"
                        ${sellingPlan.id == sellingPlanId ? `checked` : ``}
                        onclick="updateURL('${sellingPlan.id}')"
                      >
                      <span class="radio-label-text">${sellingPlan.name}</span>
                    </label>
                    <div class="subscription-discount-label-container">
                      ${
                        planAllocation?.compare_at_price > planAllocation?.price
                          ? `
                      <div class="tile-option-price">
                        <span class="final-price">$${(planAllocation?.price / 100).toFixed(2)}</span>
                        <span class="original-price">$${(planAllocation?.compare_at_price / 100).toFixed(2)}</span>
                      </div>
                      `
                          : `<span class="final-price">$${(planAllocation?.price / 100).toFixed(2)}</span>`
                      }                      
                      
                        ${
                          discount > 0
                            ? `
                          <span class="tile-save-badge">
                            ${
                              discountType === "percentage"
                                ? `Save ${discount}%`
                                : discountType === "fixed_amount"
                                ? `Save $${discount.toFixed(2)}`
                                : discountType === "price"
                                ? `Save ${(
                                    ((planAllocation?.compare_at_price - planAllocation?.price) / planAllocation?.compare_at_price) *
                                    100
                                  ).toFixed(2)}%`
                                : ""
                            }
                          </span>
                        `
                            : ""
                        }
                    </div>
                  </div>
                </div>`;
          })
          .join("")}
      </div>
    </div>
  `;

  // Append the selling plan HTML to the widget
  sellingPlanWidget.innerHTML = planHTML;

  // Trigger tile click handling
  triggerTilesClick();
}

function renderSellingPlanwithDropdowns(variantId, sellingPlanId) {
  const widgetContainer = document.getElementById("aioc_subscription_widget");
  widgetContainer.innerHTML = ""; // Clear existing content

  if (!window.SUBSCRIPTION_CONFIG || !window.SUBSCRIPTION_CONFIG.productData || !window.SUBSCRIPTION_CONFIG.productData.variants) {
    console.error("Subscription configuration or product data is missing.");
    return;
  }

  const variant = window.SUBSCRIPTION_CONFIG.productData.variants.find((v) => Number(v.id) === Number(variantId));
  const oneTimePurchase = (window.SUBSCRIPTION_CONFIG.oneTimePurchase || []).find((v) => Number(v.id) === Number(variantId));

  if (!variant || !variant.selling_plan_allocations?.length) return;

  const sellingPlanAllocations = variant.selling_plan_allocations.map((allocation) => allocation.selling_plan_id);
  const originalPrice = variant.price / 100;
  const oneTimePurchaseEnabled = oneTimePurchase ? oneTimePurchase.one_time === 0 : false;

  const groupHTML = (window.SUBSCRIPTION_CONFIG.productData.selling_plan_groups || [])
    .map((group) => {
      if (!group.selling_plans || group.selling_plans.length === 0) {
        console.warn(`Group ${group.id} has no selling plans.`);
        return "";
      }

      const filteredSellingPlans = group.selling_plans.filter((plan) => sellingPlanAllocations.includes(plan.id));
      if (filteredSellingPlans.length === 0) return "";

      const { totalPercentageDiscount, totalFixedDiscount, discountMessage } = calculateGroupDiscount(filteredSellingPlans);

      const planOptionsHTML = filteredSellingPlans
        ?.map((plan) => {
          const { discount, discountType } = calculatePlanDiscount(plan);
          return `<option 
                    value="${plan.id}" 
                    data-discount="${discount}"
                    data-discount-type="${discountType}" 
                    ${plan.id == sellingPlanId ? "selected" : ""}>
            ${plan.name} ${
            discountType === "percentage" && discount > 0
              ? `(${discount}% off)`
              : discountType === "fixed_amount" && discount > 0
              ? `(${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${discount.toFixed(2)} off)`
              : ""
          }
          </option>`;
        })
        .join("");

      return `
        <div class="radio-container radio-buy-once-container plan-box ${
          filteredSellingPlans?.some((plan) => plan.id === sellingPlanId) ? "selected" : ""
        }" id="radio-container-${group.id}">
          <div class="radio-button-text-wrapper-radio">
            <div style="display: flex; flex-wrap:wrap;">
              <label class="radio-label radio-label-text" for="selling_plan_${group.id}">
                <input
                  id="selling_plan_${group.id}"
                  class="radio-label-input selling-plan-radio-label"
                  type="radio"
                  name="selling_plan"
                  value="${group.id}"
                  ${filteredSellingPlans?.some((plan) => plan.id === sellingPlanId) ? "checked" : ""}
                  first-plan-id="${filteredSellingPlans[0].id}"
                  variantId="${variantId}"
                  onchange="handleSellingPlanChangeDropdown('${group.id}', this)"
                >
                ${group.name}
              </label>
              ${
                totalPercentageDiscount > 0 || totalFixedDiscount > 0
                  ? `
                <div class="purchase-option-discount-badge" id="discount-badge-${group.id}">
                ${discountMessage}
              </div>`
                  : ""
              }
              
            </div>
            <div class="subscription-price-label-wrapper">
              <div class="subscription-price-label-container">
                <div class="subscription-label-price" id="price-label-${group.id}">
                  ${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${originalPrice.toFixed(2)}
                </div>
                ${
                  totalPercentageDiscount > 0 || totalFixedDiscount > 0
                    ? `
                    <p id="original-price-${group.id}">
                      ${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${originalPrice.toFixed(2)}
                    </p>`
                    : ""
                }
              </div>
            </div>
          </div>
          <div class="selling-plan-select-container">
            <div class="select-wrapper">
              <p>Frequency</p>
              <select 
                id="selling-plan-dropdown-${group.id}" 
                variantId="${variantId}" 
                onchange="updateDiscountAndPriceFromDropdown('${group.id}', this); updateURL(this.value)"
              >
                ${planOptionsHTML}
              </select>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  widgetContainer.innerHTML += `
    <div class="selling-plans-dropdown">
      ${
        oneTimePurchaseEnabled
          ? `
          <div class="radio-container radio-buy-once-container plan-box ${!sellingPlanId ? `selected` : ``}" id="radio-container-oneTimePurchase">
            <div class="radio-button-text-wrapper-radio">
              <div style="display: flex; flex-wrap:wrap;">
                <label class="radio-label radio-label-text" for="selling_plan_one_time_purchase">
                  <input
                    id="selling_plan_one_time_purchase"
                    class="radio-label-input selling-plan-radio-label"
                    type="radio"
                    name="selling_plan"
                    ${!sellingPlanId ? `checked` : ``}
                    value=""
                    onchange="highlightSelection('oneTimePurchase')"
                    onclick="updateURL('one-time')"
                  >
                  One Time Purchase
                </label>
              </div>
              <div class="subscription-price-label-wrapper">
                <div class="subscription-price-label-container">
                  <div class="subscription-label-price" id="price-label-one-time-purchase">
                    ${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${originalPrice.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>`
          : ""
      }
      ${groupHTML}
    </div>
  `;

  // Select the first option in all groups and update the price
  const allDropdowns = document.querySelectorAll('[id^="selling-plan-dropdown-"]');
  allDropdowns.forEach((dropdown) => {
    const firstOption = dropdown.querySelector("option");
    if (firstOption) {
      firstOption.selected = true; // Make sure the first option is selected
      const groupId = dropdown.id.split("-")[3]; // Extract group ID from dropdown ID
      updateDiscountAndPriceFromDropdown(groupId, dropdown); // Update price based on the first selected option
    }
  });
}

function handleSellingPlanChangeDropdown(groupId, selectedRadio) {
  // Highlight the selected selling plan
  highlightSelection(groupId);

  // Retrieve the selling plan ID from the selected radio button
  const sellingPlanId = selectedRadio?.getAttribute("first-plan-id");
  const variantId = selectedRadio?.getAttribute("variantId");

  if (!sellingPlanId) {
    console.error("Error: Selling plan ID not found on the selected radio button.");
    return;
  }

  const variant = window.SUBSCRIPTION_CONFIG.productData.variants.find((v) => Number(v.id) === Number(variantId));

  if (variant) {
    const selectedSellingPlanAllocations = variant?.selling_plan_allocations?.find(
      (allocation) => Number(allocation.selling_plan_id) === Number(sellingPlanId),
    );

    // Get the price element and original price element
    const priceElement = document.getElementById(`price-label-${groupId}`);
    const originalPriceElement = document.getElementById(`original-price-${groupId}`);

    if (!priceElement) {
      console.error("Error: Price element or original price is invalid");
      return;
    }

    if (selectedSellingPlanAllocations?.compare_at_price > selectedSellingPlanAllocations?.price) {
      // Get the price and original price elements

      priceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.price / 100).toFixed(2)}`;

      if (originalPriceElement) {
        originalPriceElement.style.display = "block";
        originalPriceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.compare_at_price / 100).toFixed(2)}`;
      }
    } else {
      if (originalPriceElement) {
        originalPriceElement.style.display = "none";
      }
      priceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.price / 100).toFixed(2)}`;
    }
  }

  // const selectedOption = document.querySelector(`option[value="${sellingPlanId}"]`);

  // // Ensure the selected option exists and has a valid discount
  // const discount = Number(selectedOption.getAttribute("data-discount")) || 0;
  // const discountType = selectedOption.getAttribute("data-discount-type");

  // // Get the price element and original price element
  // const priceElement = document.getElementById(`price-label-${groupId}`);
  // const originalPriceElement = document.getElementById(`original-price-${groupId}`);

  // // Validate the presence of the price element and the original price
  // if (!priceElement || isNaN(originalPrice)) {
  //   console.error("Error: Price element or original price is invalid");
  //   return;
  // }

  // Calculate the discount amount and final price based on discount type
  // let discountAmount = 0;
  // let finalPrice = originalPrice;

  // if (discountType === "percentage") {
  //   discountAmount = (originalPrice * discount) / 100;
  //   finalPrice = originalPrice - discountAmount;
  // } else if (discountType === "fixed_amount") {
  //   discountAmount = discount; // Fixed amount is already in dollars
  //   finalPrice = originalPrice - discountAmount;
  // } else if (discountType === "price") {
  //   discountAmount = discount; // Fixed amount is already in dollars
  //   finalPrice = originalPrice - discountAmount;
  // } else {
  //   console.error("Error: Unknown discount type.");
  // }

  // // Update the price label with the discounted price
  // if (!isNaN(finalPrice)) {
  //   priceElement.innerHTML = `$${finalPrice.toFixed(2)}`;
  // } else {
  //   priceElement.innerHTML = "Error"; // Handle calculation failure
  // }

  // // Display the original price
  // if (originalPriceElement) {
  //   originalPriceElement.style.display = "block";
  //   originalPriceElement.innerHTML = `$${originalPrice.toFixed(2)}`;
  // }

  // Assign the selected selling plan ID
  assignSellingPlan(sellingPlanId);

  updateURL(sellingPlanId);
}

function renderSellingPlanwithRadioButtons(variantId, sellingPlanId) {
  const widgetContainer = document.getElementById("aioc_subscription_widget");
  widgetContainer.innerHTML = ""; // Clear any existing content

  if (!window.SUBSCRIPTION_CONFIG || !window.SUBSCRIPTION_CONFIG.productData) {
    console.error("SUBSCRIPTION_CONFIG or product data is missing.");
    return;
  }

  // Find the selected variant
  const variant = window.SUBSCRIPTION_CONFIG.productData.variants.find((v) => Number(v.id) === Number(variantId));
  const oneTimePurchase = (window.SUBSCRIPTION_CONFIG.oneTimePurchase || []).find((v) => Number(v.id) === Number(variantId));

  if (!variant || !variant.selling_plan_allocations?.length) return;

  const sellingPlanAllocations = variant.selling_plan_allocations.map((allocation) => allocation.selling_plan_id);
  const originalPrice = variant.price / 100;
  const oneTimePurchaseEnabled = oneTimePurchase ? oneTimePurchase.one_time === 0 : false;

  // Build HTML for selling plan groups
  const groupHTML = (window.SUBSCRIPTION_CONFIG.productData.selling_plan_groups || [])
    .map((group) => {
      if (!group.selling_plans || group.selling_plans.length === 0) {
        console.warn(`Group ${group.id} has no selling plans.`);
        return ""; // Skip this group
      }

      const filteredSellingPlans = group.selling_plans.filter((plan) => sellingPlanAllocations.includes(plan.id));
      if (filteredSellingPlans.length === 0) return "";

      const { totalPercentageDiscount, totalFixedDiscount, discountMessage } = calculateGroupDiscount(filteredSellingPlans);

      return `
        <div class="radio-container radio-buy-once-container plan-box ${
          filteredSellingPlans?.some((plan) => plan.id === sellingPlanId) ? "selected" : ""
        }" id="radio-container-${group.id}">
          <div class="radio-button-text-wrapper-radio">
            <div style="display: flex; flex-wrap:wrap;">
              <label class="radio-label radio-label-text" for="selling_plan_${group.id}">
                <input
                  id="selling_plan_${group.id}"
                  class="radio-label-input selling-plan-radio-label"
                  type="radio"
                  name="selling_plan"
                  value="${group.id}"
                  ${filteredSellingPlans?.some((plan) => plan.id === sellingPlanId) ? "checked" : ""}
                  first-plan-id="${filteredSellingPlans[0].id}"
                  variantId="${variantId}"
                  onchange="handleSellingPlanChange('${group.id}', this)"
                >
                ${group.name}
              </label>
              ${
                totalPercentageDiscount > 0 || totalFixedDiscount > 0
                  ? `
              <div class="purchase-option-discount-badge" id="discount-badge-${group.id}">
                ${discountMessage}
              </div>`
                  : ""
              }
            </div>
            <div class="subscription-price-label-wrapper">
              <div class="subscription-price-label-container">
                <div class="subscription-label-price" id="price-label-${group.id}">
                  ${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${originalPrice.toFixed(2)}
                </div>
                ${
                  totalPercentageDiscount > 0 || totalFixedDiscount > 0
                    ? `
                <p id="original-price-${group.id}">
                  ${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${originalPrice.toFixed(2)}
                </p>`
                    : ""
                }
              </div>
            </div>
          </div>
          <div class="selling-plan-select-container">
            <div class="select-wrapper">
              <div class="frequency-options">
                ${filteredSellingPlans
                  ?.map((plan, index) => {
                    const { discount, discountType } = calculatePlanDiscount(plan);
                    const idSuffix = `frequency-${group.id}-${index}`;

                    return `
                      <label class="frequency-option frequency-label ${index === 0 ? "frequency-selected" : ""}" for="${idSuffix}">
                        <input
                          id="${idSuffix}"
                          name="frequency-${group.id}"
                          class="radio-label-input select-radio-label frequency-select-input"
                          type="radio"
                          value="${plan.id}"
                          data-discount="${discountType === "price" ? originalPrice - discount : discount}"
                          data-discount-type="${discountType}"
                          ${plan.id == sellingPlanId ? "checked" : ""}
                          variantId="${variantId}"
                          onchange="updateDiscountAndPrice('${group.id}', this); updateURL('${plan.id}')" 
                        >
                        ${plan.name} ${
                      discountType === "percentage" && discount > 0
                        ? `(${discount}% off)`
                        : discountType === "fixed_amount" && discount > 0
                        ? `(${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${discount.toFixed(2)} off)`
                        : ""
                    }
                      </label>
                    `;
                  })
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  widgetContainer.innerHTML += `<div class="selling-plans-dropdown">
    ${
      oneTimePurchaseEnabled
        ? `
          <div class="radio-container radio-buy-once-container plan-box ${!sellingPlanId ? `selected` : ``}" id="radio-container-oneTimePurchase">
            <div class="radio-button-text-wrapper-radio">
              <div style="display: flex; flex-wrap:wrap;">
                <label class="radio-label radio-label-text" for="selling_plan_one_time_purchase">
                  <input
                    id="selling_plan_one_time_purchase"
                    class="radio-label-input selling-plan-radio-label"
                    type="radio"
                    name="selling_plan"
                    ${!sellingPlanId ? `checked` : ``}
                    value=""
                    onchange="highlightSelection('oneTimePurchase')"
                    onclick="updateURL('one-time')"
                  >
                  One Time Purchase
                </label>
              </div>
              <div class="subscription-price-label-wrapper">
                <div class="subscription-price-label-container">
                  <div class="subscription-label-price" id="price-label-one-time-purchase">
                    ${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${originalPrice.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>`
        : ""
    }
    ${groupHTML}
  </div>`;

  // Select the first frequency option in each group programmatically
  const firstFrequencyOptions = document.querySelectorAll(".frequency-select-input");
  firstFrequencyOptions.forEach((option) => {
    if (option.checked) {
      option.dispatchEvent(new Event("change")); // Trigger the change event to update price and discount
    }
  });
}

function handleSellingPlanChange(groupId, selectedRadio) {
  // Highlight the selected selling plan
  highlightSelection(groupId);

  // Retrieve the selling plan ID from the selected radio button
  const sellingPlanId = selectedRadio?.getAttribute("first-plan-id");
  const variantId = selectedRadio?.getAttribute("variantId");

  if (!sellingPlanId) {
    console.error("Error: Selling plan ID not found on the selected radio button.");
    return;
  }

  // Find the associated input element
  const inputElement = document.querySelector(`input[value="${sellingPlanId}"]`);
  if (!inputElement) {
    console.error("Error: Associated input element not found for selling plan ID.");
    return;
  }

  const variant = window.SUBSCRIPTION_CONFIG.productData.variants.find((v) => Number(v.id) === Number(variantId));

  if (variant) {
    const selectedSellingPlanAllocations = variant?.selling_plan_allocations?.find(
      (allocation) => Number(allocation.selling_plan_id) === Number(sellingPlanId),
    );

    const priceElement = document.getElementById(`price-label-${groupId}`);
    const originalPriceElement = document.getElementById(`original-price-${groupId}`);

    if (!priceElement) {
      console.error("Error: Price element or original price is invalid");
      return;
    }

    if (selectedSellingPlanAllocations?.compare_at_price > selectedSellingPlanAllocations?.price) {
      // Get the price and original price elements

      priceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.price / 100).toFixed(2)}`;

      if (originalPriceElement) {
        originalPriceElement.style.display = "block";
        originalPriceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.compare_at_price / 100).toFixed(2)}`;
      }
    } else {
      if (originalPriceElement) {
        originalPriceElement.style.display = "none";
      }
      priceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.price / 100).toFixed(2)}`;
    }
  }

  // Get the discount percentage from the input element
  // const discount = Number(inputElement.getAttribute("data-discount")) || 0;
  // const discountType = inputElement.getAttribute("data-discount-type");

  // Ensure we have valid price and original price elements

  // Calculate the discount amount and final price
  // const discountAmount = (originalPrice * discount) / 100;
  // const finalPrice = originalPrice - discountAmount;

  // let discountAmount = 0;
  // let finalPrice = originalPrice;

  // if (discountType === "percentage") {
  //   discountAmount = (originalPrice * discount) / 100;
  //   finalPrice = originalPrice - discountAmount;
  // } else if (discountType === "fixed_amount") {
  //   discountAmount = discount; // Fixed amount is already in dollars
  //   finalPrice = originalPrice - discountAmount;
  // } else if (discountType === "price") {
  //   discountAmount = discount; // Fixed amount is already in dollars
  //   finalPrice = originalPrice - discountAmount;
  // } else {
  //   console.error("Error: Unknown discount type.");
  // }

  // // Update the price label with the final price
  // if (!isNaN(finalPrice)) {
  //   priceElement.innerHTML = `$${finalPrice.toFixed(2)}`;
  // } else {
  //   priceElement.innerHTML = "Error"; // In case of calculation failure
  // }

  // Show the original price

  assignSellingPlan(sellingPlanId);

  updateURL(sellingPlanId);

  inputElement.checked = true;
}

function updateURL(sellingPlanId) {
  const url = new URL(window.location.href);
  const variantId = url.searchParams.get("variant");

  // Retain the selling_plan in the URL without removing it
  // if (sellingPlanId) {
  //   url.searchParams.set("selling_plan", sellingPlanId);
  // }

  if (sellingPlanId !== "one-time") {
    url.searchParams.set("selling_plan", sellingPlanId);
  } else {
    url.searchParams.delete("selling_plan");
    assignSellingPlan("");
  }

  // Retain the variantId in the URL if it's present
  if (variantId) {
    url.searchParams.set("variant", variantId);
  }

  // Update the browser's URL without reloading the page
  window.history.pushState({}, "", url);
}

// function calculateGroupDiscount(group) {
//   let totalDiscount = 0;
//   let maxDiscount = 0;
//   let allDiscountsSame = true;

//   group.selling_plans.forEach((plan) => {
//     plan.price_adjustments.forEach((adjustment) => {
//       if (adjustment.value_type === "percentage") {
//         totalDiscount += adjustment.value;
//         if (maxDiscount !== 0 && maxDiscount !== adjustment.value) {
//           allDiscountsSame = false;
//         }
//         maxDiscount = Math.max(maxDiscount, adjustment.value);
//       }
//     });
//   });

//   const discountMessage = allDiscountsSame ? `Save ${totalDiscount}%` : `Save up to ${maxDiscount}%`;

//   return { totalDiscount, maxDiscount, discountMessage };
// }

function calculateGroupDiscount(filteredSellingPlans) {
  let totalPercentageDiscount = 0;
  let maxPercentageDiscount = 0;
  let totalFixedDiscount = 0;
  let maxFixedDiscount = 0;
  let allDiscountsSame = true;

  filteredSellingPlans?.forEach((plan) => {
    if (plan.price_adjustments[0]?.value_type === "percentage") {
      totalPercentageDiscount += plan.price_adjustments[0]?.value;
      if (maxPercentageDiscount !== 0 && maxPercentageDiscount !== plan.price_adjustments[0]?.value) {
        allDiscountsSame = false;
      }
      maxPercentageDiscount = Math.max(maxPercentageDiscount, plan.price_adjustments[0]?.value);
    } else if (plan.price_adjustments[0]?.value_type === "fixed_amount") {
      totalFixedDiscount = plan.price_adjustments[0]?.value;
      if (maxFixedDiscount !== 0 && maxFixedDiscount !== plan.price_adjustments[0]?.value) {
        allDiscountsSame = false;
      }
      maxFixedDiscount = Math.max(maxFixedDiscount, plan.price_adjustments[0]?.value);
    }
  });

  // filteredSellingPlans?.forEach((plan) => {
  //   plan.price_adjustments.forEach((adjustment) => {
  //     if (adjustment.value_type === "percentage") {
  //       totalPercentageDiscount += adjustment.value;
  //       if (maxPercentageDiscount !== 0 && maxPercentageDiscount !== adjustment.value) {
  //         allDiscountsSame = false;
  //       }
  //       maxPercentageDiscount = Math.max(maxPercentageDiscount, adjustment.value);
  //     } else if (adjustment.value_type === "fixed_amount") {
  //       totalFixedDiscount = adjustment.value;
  //       if (maxFixedDiscount !== 0 && maxFixedDiscount !== adjustment.value) {
  //         allDiscountsSame = false;
  //       }
  //       maxFixedDiscount = Math.max(maxFixedDiscount, adjustment.value);
  //     }
  //   });
  // });

  let discountMessage = "";
  if (totalPercentageDiscount > 0) {
    discountMessage = allDiscountsSame ? `Save ${totalPercentageDiscount}%` : `Save up to ${maxPercentageDiscount}%`;
  } else if (totalFixedDiscount > 0) {
    discountMessage = allDiscountsSame ? `Save ${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(totalFixedDiscount / 100).toFixed(2)}` : `Save up to ${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(maxFixedDiscount / 100).toFixed(2)}`;
  }

  return {
    totalPercentageDiscount: totalPercentageDiscount,
    totalFixedDiscount: totalFixedDiscount,
    maxDiscount: Math.max(maxPercentageDiscount, maxFixedDiscount),
    discountMessage,
  };
}

function calculatePlanDiscount(plan) {
  let discount = 0;
  let discountType = "";

  if (plan.price_adjustments[0]?.value_type === "percentage") {
    discount = plan.price_adjustments[0]?.value;
    discountType = "percentage";
  } else if (plan.price_adjustments[0]?.value_type === "fixed_amount") {
    discount = plan.price_adjustments[0]?.value / 100; // Subtract fixed amount (converted from cents to dollars)
    discountType = "fixed_amount";
  } else if (plan.price_adjustments[0]?.value_type === "price") {
    discount = plan.price_adjustments[0]?.value / 100; // Subtract fixed amount (converted from cents to dollars)
    discountType = "price";
  }

  // plan.price_adjustments.forEach((adjustment) => {
  //   if (adjustment.value_type === "percentage") {
  //     discount = adjustment.value;
  //     discountType = "percentage";
  //   } else if (adjustment.value_type === "fixed_amount") {
  //     discount = adjustment.value / 100; // Subtract fixed amount (converted from cents to dollars)
  //     discountType = "fixed_amount";
  //   } else if (adjustment.value_type === "price") {
  //     discount = adjustment.value / 100; // Subtract fixed amount (converted from cents to dollars)
  //     discountType = "price";
  //   }
  // });

  return {
    discount: discount,
    discountType,
  };
}

// function calculatePlanDiscount(plan) {
//   let discount = 0;
//   plan.price_adjustments.forEach((adjustment) => {
//     if (adjustment.value_type === "percentage") {
//       discount = adjustment.value;
//     }
//   });
//   return discount;
// }

// Function to update the price and discount when a new option is selected from the dropdown
function updateDiscountAndPriceFromDropdown(groupId, selectElement) {
  // Get the selected plan ID from the dropdown
  const selectedPlanId = selectElement.value;
  const variantId = selectElement.getAttribute("variantId");

  if (!selectedPlanId) {
    console.error("Error: Selling plan ID not found on the selected radio button.");
    return;
  }

  const variant = window.SUBSCRIPTION_CONFIG.productData.variants.find((v) => Number(v.id) === Number(variantId));

  if (variant) {
    const selectedSellingPlanAllocations = variant?.selling_plan_allocations?.find(
      (allocation) => Number(allocation.selling_plan_id) === Number(selectedPlanId),
    );

    // Get the price element and original price element
    const priceElement = document.getElementById(`price-label-${groupId}`);
    const originalPriceElement = document.getElementById(`original-price-${groupId}`);

    if (!priceElement) {
      console.error("Error: Price element or original price is invalid");
      return;
    }

    if (selectedSellingPlanAllocations?.compare_at_price > selectedSellingPlanAllocations?.price) {
      // Get the price and original price elements

      priceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.price / 100).toFixed(2)}`;

      if (originalPriceElement) {
        originalPriceElement.style.display = "block";
        originalPriceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.compare_at_price / 100).toFixed(2)}`;
      }
    } else {
      if (originalPriceElement) {
        originalPriceElement.style.display = "none";
      }
      priceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.price / 100).toFixed(2)}`;
    }
  }

  // // Get the selected option element using the selected plan ID
  // const selectedOption = selectElement.querySelector(`option[value="${selectedPlanId}"]`);

  // // Ensure the selected option exists and has a valid discount
  // const discount = Number(selectedOption.getAttribute("data-discount")) || 0;
  // const discountType = selectedOption.getAttribute("data-discount-type");

  // // Get the price element and original price element
  // const priceElement = document.getElementById(`price-label-${groupId}`);
  // const originalPriceElement = document.getElementById(`original-price-${groupId}`);

  // // Validate the presence of the price element and the original price
  // if (!priceElement || isNaN(originalPrice)) {
  //   console.error("Error: Price element or original price is invalid");
  //   return;
  // }

  // // Calculate the discount amount and final price based on discount type
  // let discountAmount = 0;
  // let finalPrice = originalPrice;

  // if (discountType === "percentage") {
  //   discountAmount = (originalPrice * discount) / 100;
  //   finalPrice = originalPrice - discountAmount;
  // } else if (discountType === "fixed_amount") {
  //   discountAmount = discount; // Fixed amount is already in dollars
  //   finalPrice = originalPrice - discountAmount;
  // } else if (discountType === "price") {
  //   discountAmount = discount; // Fixed amount is already in dollars
  //   finalPrice = originalPrice - discountAmount;
  // } else {
  //   console.error("Error: Unknown discount type.");
  // }

  // // Update the price label with the discounted price
  // if (!isNaN(finalPrice)) {
  //   priceElement.innerHTML = `$${finalPrice}`;
  // } else {
  //   priceElement.innerHTML = "Error"; // Handle calculation failure
  // }

  // // Display the original price
  // if (originalPriceElement) {
  //   originalPriceElement.style.display = "block";
  //   originalPriceElement.innerHTML = `$${originalPrice.toFixed(2)}`;
  // }

  // Assign the selected selling plan ID
  assignSellingPlan(selectedPlanId);
}

function updateDiscountAndPrice(groupId, selectedRadio) {
  const selectedPlanId = selectedRadio.value;
  const variantId = selectedRadio.getAttribute("variantId");

  const variant = window.SUBSCRIPTION_CONFIG.productData.variants.find((v) => Number(v.id) === Number(variantId));

  if (variant) {
    const selectedSellingPlanAllocations = variant?.selling_plan_allocations?.find(
      (allocation) => Number(allocation.selling_plan_id) === Number(selectedPlanId),
    );

    // Get the price and original price elements
    const priceElement = document.getElementById(`price-label-${groupId}`);
    const originalPriceElement = document.getElementById(`original-price-${groupId}`);

    if (!priceElement) {
      console.error("Error: Price element or original price is invalid");
      return;
    }

    if (selectedSellingPlanAllocations?.compare_at_price > selectedSellingPlanAllocations?.price) {
      priceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.price / 100).toFixed(2)}`;

      if (originalPriceElement) {
        originalPriceElement.style.display = "block";
        originalPriceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.compare_at_price / 100).toFixed(2)}`;
      }
    } else {
      if (originalPriceElement) {
        originalPriceElement.style.display = "none";
      }
      priceElement.innerHTML = `${window.SUBSCRIPTION_CONFIG.currencySymbolInApp || "$"}${(selectedSellingPlanAllocations?.price / 100).toFixed(2)}`;
    }
  }

  // Get the discount from the selected option
  // const discount = Number(selectedRadio.getAttribute("data-discount")) || 0;
  // const discountType = selectedRadio.getAttribute("data-discount-type");

  // Get the price and original price elements
  // const priceElement = document.getElementById(`price-label-${groupId}`);
  // const originalPriceElement = document.getElementById(`original-price-${groupId}`);

  // Ensure we have valid price and original price elements
  // if (!priceElement || isNaN(originalPrice)) {
  //   console.error("Error: Price element or original price is invalid");
  //   return;
  // }

  // Calculate the discount amount and final price
  // const discountAmount = (originalPrice * discount) / 100;
  // const finalPrice = originalPrice - discountAmount;

  // let discountAmount = 0;
  // let finalPrice = originalPrice;

  // if (discountType === "percentage") {
  //   discountAmount = (originalPrice * discount) / 100;
  //   finalPrice = originalPrice - discountAmount;
  // } else if (discountType === "fixed_amount") {
  //   discountAmount = discount; // Fixed amount is already in dollars
  //   finalPrice = originalPrice - discountAmount;
  // } else if (discountType === "price") {
  //   discountAmount = discount; // Fixed amount is already in dollars
  //   finalPrice = originalPrice - discountAmount;
  // } else {
  //   console.error("Error: Unknown discount type.");
  // }

  // // Update the price label with the final price
  // if (!isNaN(finalPrice)) {
  //   priceElement.innerHTML = `$${finalPrice.toFixed(2)}`;
  // } else {
  //   priceElement.innerHTML = "Error"; // In case of calculation failure
  // }

  // // Show the original price
  // if (originalPriceElement) {
  //   originalPriceElement.style.display = "block";
  //   originalPriceElement.innerHTML = `$${originalPrice.toFixed(2)}`;
  // }

  // Optionally call a function to set the selected plan's ID (e.g., for checkout or other purposes)
  assignSellingPlan(selectedPlanId); // Make sure this function is defined elsewhere
}

function assignSellingPlan(sellingPlanValue) {
  // Find the input field for selling_plan and set the value to the selected plan
  const sellingPlanInput = document.querySelector('[name="selling_plan"]');
  if (sellingPlanInput) {
    sellingPlanInput.value = sellingPlanValue;
  }
}

function assignSellingPlan(sellingPlanValue) {
  const forms = document.querySelectorAll('form[action="/cart/add"]');
  forms.forEach((form) => {
    // Find the input field in the form with name="selling_plan"
    const sellingPlanInput = form.querySelector('[name="selling_plan"]');
    if (sellingPlanInput) {
      // Set the value of the input field to the selected radio button value
      sellingPlanInput.value = sellingPlanValue;
    }
  });
}

function convertToSlug(text) {
  return text
    .toLowerCase() // Convert to lowercase
    .trim() // Remove leading/trailing whitespace
    .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric characters with hyphens
    .replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens
}

function variantChange(variantId, sellingPlanId) {
  const subscriptionWidget = document.getElementById("aioc_subscription_widget");

  if (!subscriptionWidget) return;

  var widget_type = subscriptionWidget.getAttribute("data-subscription-mode");

  const variant = window.SUBSCRIPTION_CONFIG.productData.variants.find((v) => Number(v.id) === Number(variantId));

  const data = JSON.parse(window.SUBSCRIPTION_CONFIG.subscriptionWidget.data);
  const formDataSubscribeSave = data?.formDataSubscribeSave;

  if (widget_type == "tiles") {
    renderSellingPlansTiles(variantId, sellingPlanId);
  }

  if (widget_type == "dropdown") {
    renderSellingPlanwithDropdowns(variantId, sellingPlanId);
  }

  if (widget_type == "radio") {
    renderSellingPlanwithRadioButtons(variantId, sellingPlanId);
  }

  let additionalHTML = "";

  if (formDataSubscribeSave.subscribeAndSaveType === "Tooltip" && variant.selling_plan_allocations?.length) {
    additionalHTML = `
    <div class="subscription-container">
      <p class="subscription-details">
        <svg xmlns="http://www.w3.org/2000/svg" fill="#000000" width="16px" height="16px" viewBox="0 0 24 24" id="Layer_1" data-name="Layer 1">
          <path d="M23,11a1,1,0,0,0-1,1,10.034,10.034,0,1,1-2.9-7.021A.862.862,0,0,1,19,5H16a1,1,0,0,0,0,2h3a3,3,0,0,0,3-3V1a1,1,0,0,0-2,0V3.065A11.994,11.994,0,1,0,24,12,1,1,0,0,0,23,11Z M12,6a1,1,0,0,0-1,1v5a1,1,0,0,0,.293.707l3,3a1,1,0,0,0,1.414-1.414L13,11.586V7A1,1,0,0,0,12,6Z"/>
        </svg>
        Subscription details
      </p>
      <div class="info-box">
      ${
        formDataSubscribeSave.subscriptionBenefits && formDataSubscribeSave.benefits.length > 0
          ? `<div class="subscription-benefits">
                <h5>Subscription Benefits</h5>
                <ul class="subscription-benefits-list">
                  ${formDataSubscribeSave.benefits
                    .map(
                      (benefit) =>
                        `<li class="subscription-benefits-list-bullet">
                      <span class="subscription-benefits-list-bullet-text">${benefit.text}</span>
                    </li>`,
                    )
                    .join("")}
                </ul>
              </div>`
          : ""
      }

      ${
        // Subscription Policy
        formDataSubscribeSave.showSubscriptionPolicy
          ? `<div class="subscription-policy">
            <h5>Subscription Policy</h5>
            <p>${formDataSubscribeSave.subscriptionPolicy}</p>
          </div>`
          : ""
      }
      </div>
    </div>
  `;

    subscriptionWidget.insertAdjacentHTML("beforeend", additionalHTML);
  }

  if (formDataSubscribeSave.subscribeAndSaveType === "Plain text" && variant.selling_plan_allocations?.length) {
    additionalHTML = `
    ${
      formDataSubscribeSave.subscriptionBenefits && formDataSubscribeSave.benefits.length > 0
        ? `<div class="subscription-benefits-wrapper">
            <div class="subscription-benefits-container admin-preview">
              <div class="subscription-benefits">
                <h5>Subscription Benefits</h5>
                <ul class="subscription-benefits-list">
                  ${formDataSubscribeSave.benefits
                    .map(
                      (benefit) =>
                        `<li class="subscription-benefits-list-bullet">
                          <span class="subscription-benefits-list-bullet-text">${benefit.text}</span>
                        </li>`,
                    )
                    .join("")}
                </ul>
              </div>
            </div>
          </div>`
        : ""
    }
    ${
      // Subscription Policy Wrapper
      formDataSubscribeSave.showSubscriptionPolicy
        ? `<div class="subscription-policy-wrapper">
            <div class="subscription-policy-container admin-preview">
              <div class="subscription-policy">
                <div class="subscription-policy-text-header">Subscribe to Save</div>
                <div class="subscription-policy-text-main">
                  ${formDataSubscribeSave.subscriptionPolicy}
                </div>
              </div>
            </div>
          </div>`
        : ""
    }`;

    subscriptionWidget.insertAdjacentHTML("beforeend", additionalHTML);
  }

  if (window.SUBSCRIPTION_CONFIG.presetBundleProductData) {
    const presetBundleProductData = JSON.parse(window.SUBSCRIPTION_CONFIG.presetBundleProductData.bundle_data?.data);
    const presetBundleProducts = presetBundleProductData?.parent_product?.variants?.find(
      (v) => Number(v.shopify_variant_id) === Number(variantId),
    )?.items;
    const cartAddForms = document.querySelectorAll('form[action="/cart/add"]');

    let bundleProducts = "";

    if (presetBundleProducts?.length > 0) {
      bundleProducts = `
      <div class="preset-bundle-products-container">
        <h5>Bundle Includes</h5>
        <ul class="preset-bundle-products">
          ${presetBundleProducts
            .map((product) => {
              const updatedTitle = product?.title?.replace(" - Default Title", "");
              return `
              <li class="preset-bundle-product">
                <a href="/products/${convertToSlug(updatedTitle)}" target="_blank">  
                  <p>${product?.quantity} x ${updatedTitle}</p>
                </a>
              </li>
            `;
            })
            .join("")}
        </ul>
      </div>
    `;

      subscriptionWidget.insertAdjacentHTML("beforeend", bundleProducts);

      cartAddForms.forEach((form) => {
        const bundleProductsData = presetBundleProducts?.map((product) => product.title.replace(" - Default Title", ""));
        const serializedData = JSON.stringify(bundleProductsData);

        const bundleIncludes = presetBundleProducts
          .map((product) => {
            const quantity = product.quantity || 1; // Default quantity is 1 if not specified
            const title = product.title.replace(" - Default Title", ""); // Remove unnecessary text
            return `${quantity} x ${title}`; // Format: "1 x Product Title"
          })
          .join("\n, ");

        let propertiesInput = form.querySelector('input[name="properties[Bundle Includes]"]');
        if (!propertiesInput) {
          propertiesInput = document.createElement("input");
          propertiesInput.type = "hidden";
          propertiesInput.name = "properties[Bundle Includes]";
          form.appendChild(propertiesInput);
        }

        propertiesInput.value = bundleIncludes;
      });
    }
  }
}

function triggerTilesClick() {
  document.querySelectorAll(".selling_plans-tiles").forEach((tile) => {
    tile.addEventListener("click", () => {
      // Mark the radio button inside the tile as selected
      const radioButton = tile.querySelector('input[type="radio"]');
      if (radioButton) {
        radioButton.checked = true;
        const sellingPlanValue = radioButton.value;
        assignSellingPlan(sellingPlanValue);
      } else {
        assignSellingPlan(null);
      }

      // Add selected class to the clicked tile and remove it from others
      document.querySelectorAll(".selling_plans-tiles").forEach((otherTile) => {
        otherTile.classList.remove("selected");
      });
      tile.classList.add("selected");
    });
  });
}

function highlightSelection(groupId) {
  document.querySelectorAll(".radio-container").forEach((container) => {
    container.classList.remove("selected");
  });
  document.getElementById(`radio-container-${groupId}`).classList.add("selected");
}

function getQueryParameter(name) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(name);
}

// Initialize with the first variant
document.addEventListener("DOMContentLoaded", () => {
  const moduleStatuses = JSON.parse(window.SUBSCRIPTION_CONFIG.moduleStatuses);
  if (moduleStatuses?.session?.subscription === 1) {
    const subscriptionWidget = document.getElementById("aioc_subscription_widget");

    if (!subscriptionWidget) return;

    const data = JSON.parse(window.SUBSCRIPTION_CONFIG.subscriptionWidget.data);
    const formDataGeneral = data?.formDataGeneral;
    const formDataFontColors = data?.formDataFontColors;

    const chooseLayout =
      formDataGeneral?.chooseLayout === "Extendable Radio Buttons" ? "radio" : formDataGeneral?.chooseLayout === "Tiles" ? "tiles" : "dropdown";

    if (chooseLayout) {
      subscriptionWidget.setAttribute("data-subscription-mode", chooseLayout);
    }

    const newVariables = {
      "--widget-primary-text-color": `#${formDataFontColors.primaryTextColor}`,
      "--widget-primary-text-size": `${formDataFontColors.primaryTextSize}px`,
      "--widget-secondary-text-color": `#${formDataFontColors.secondaryTextColor}`,
      "--widget-secondary-text-size": `${formDataFontColors.secondaryTextSize}px`,
      "--widget-radio-button-color": `#${formDataFontColors.radioButtonColor}`,
      "--widget-radio-button-stroke-color": `#${formDataFontColors.radioButtonStrokeColor}`,
      "--widget-selected-option-bg-color": `#${formDataFontColors.selectedOptionBackgroundColor}`,
      "--widget-selected-option-border-color": `#${formDataFontColors.selectedOptionBorderColor}`,
      "--widget-selected-option-stroke-color": `#${formDataFontColors.selectedOptionStroke}`,
      "--widget-unselected-option-bg-color": `#${formDataFontColors.unselectedOptionBackgroundColor}`,
      "--widget-dropdown-bg-color": `#${formDataFontColors.dropdownBackgroundColor}`,
      "--widget-discount-badge-bg-color": `#${formDataFontColors.badgeBackgroundColor}`,
      "--widget-discount-badge-text-color": `#${formDataFontColors.badgeTextColor}`,
      "--widget-discount-badge-border-radius": `${formDataFontColors.badgeBorderRadius}px`,
      "--widget-original-price-color": `#${formDataFontColors.originalPriceColor}`,
      "--widget-discounted-price-color": `#${formDataFontColors.discountedPriceColor}`,
      "--widget-details-box-bg-color": `#${formDataFontColors.detailsBoxBackgroundColor}`,
      "--widget-details-box-text-color": `#${formDataFontColors.detailsBoxTextColor}`,
      "--widget-details-tooltip-color": `#${formDataFontColors.subscriptionDetailsTooltipColor}`,
      "--widget-details-tooltip-size": `${formDataFontColors.subscriptionDetailsTooltipSize}px`,
    };

    Object.keys(newVariables).forEach((variable) => {
      document.documentElement.style.setProperty(variable, newVariables[variable]);
    });

    const initialVariantId = window.SUBSCRIPTION_CONFIG.initialVariantId;
    var initSellingPlan = getQueryParameter("selling_plan");
    if (initSellingPlan) {
      initSellingPlan = Number(initSellingPlan);
    } else {
      initSellingPlan = null;
    }

    if (initialVariantId) {
      variantChange(initialVariantId, initSellingPlan);
    }

    triggerTilesClick();

    // Function to handle changes of the variant change
    const selectors = ['select[name="id"]', 'input[name="id"]'];
    const handleVariantChange = (e) => {
      const newVariantId = parseInt(e.target.value);
      if (!isNaN(newVariantId)) {
        variantChange(newVariantId, initSellingPlan);
      }
    };
    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((element) => {
        element.addEventListener("change", handleVariantChange);
      });
    });

    // If the input does not exist, prepend the hidden input field
    const cartAddForms = document.querySelectorAll('form[action="/cart/add"]');
    cartAddForms.forEach((cartAddForm) => {
      const sellingPlanInput = cartAddForm.querySelector('[name="selling_plan"]');
      if (!sellingPlanInput) {
        const hiddenInput = document.createElement("input");
        hiddenInput.type = "hidden";
        hiddenInput.name = "selling_plan";
        hiddenInput.class = "product-variant-selling-plan";
        hiddenInput.value = initSellingPlan;
        cartAddForm.prepend(hiddenInput);
      }
    });
  }
});
