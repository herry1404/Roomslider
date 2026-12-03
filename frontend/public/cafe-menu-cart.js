(function () {
  var cart = new Map();
  var widget = document.createElement("aside");
  widget.className = "order-cart";
  widget.hidden = true;
  widget.innerHTML = '<button class="cart-toggle" type="button" aria-expanded="false" aria-controls="menu-cart-panel"></button><section class="cart-panel" id="menu-cart-panel" aria-label="Selected menu items" hidden><header><h2>Your total</h2><button class="cart-clear" type="button">Clear</button></header><ul class="cart-items"></ul><p class="cart-total"></p></section>';
  document.body.appendChild(widget);

  var toggle = widget.querySelector(".cart-toggle");
  var panel = widget.querySelector(".cart-panel");
  var list = widget.querySelector(".cart-items");
  var totalLabel = widget.querySelector(".cart-total");
  var itemRows = [];

  function formatPrice(price) {
    return "₹" + price.toLocaleString("en-IN");
  }

  function updateCart() {
    var entries = Array.from(cart.values());
    var itemCount = entries.reduce(function (sum, item) { return sum + item.quantity; }, 0);
    var total = entries.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);

    widget.hidden = itemCount === 0;
    toggle.textContent = "🛒 " + itemCount + " · " + formatPrice(total);
    toggle.setAttribute("aria-label", itemCount + (itemCount === 1 ? " item" : " items") + ", total " + formatPrice(total));
    list.replaceChildren();

    entries.forEach(function (item) {
      var row = document.createElement("li");
      row.className = "cart-item";

      var label = document.createElement("span");
      label.className = "cart-item-label";
      label.textContent = item.name + (item.size ? " (" + item.size + ")" : "") + " × " + item.quantity;

      var controls = document.createElement("div");
      controls.className = "cart-item-controls";

      var price = document.createElement("strong");
      price.textContent = formatPrice(item.price * item.quantity);

      var decrease = document.createElement("button");
      decrease.type = "button";
      decrease.textContent = "−";
      decrease.setAttribute("aria-label", "Remove one " + item.name);
      decrease.addEventListener("click", function () {
        if (item.quantity === 1) cart.delete(item.key);
        else item.quantity -= 1;
        updateCart();
      });

      var increase = document.createElement("button");
      increase.type = "button";
      increase.textContent = "+";
      increase.setAttribute("aria-label", "Add one " + item.name);
      increase.addEventListener("click", function () {
        item.quantity += 1;
        updateCart();
      });

      controls.append(price, decrease, increase);
      row.append(label, controls);
      list.appendChild(row);
    });

    totalLabel.textContent = "Total: " + formatPrice(total);
    itemRows.forEach(renderItemControls);
  }

  function changeItem(entry, amount) {
    var choice = entry.choice;
    var key = entry.name + "\u0000" + choice.size;
    var item = cart.get(key);
    if (item && amount < 0 && item.quantity === 1) cart.delete(key);
    else if (item) item.quantity += amount;
    else if (amount > 0) cart.set(key, {
      key: key,
      name: entry.name,
      size: choice.size,
      price: choice.price,
      quantity: amount
    });
    updateCart();
  }

  function renderItemControls(entry) {
    var choice = entry.choice;
    var item = cart.get(entry.name + "\u0000" + choice.size);
    entry.actions.replaceChildren();

    if (!item) {
      var add = document.createElement("button");
      add.type = "button";
      add.textContent = "Add";
      add.setAttribute("aria-label", "Add " + entry.name + (choice.size ? " " + choice.size : "") + " for " + formatPrice(choice.price));
      add.addEventListener("click", function () { changeItem(entry, 1); });
      entry.actions.appendChild(add);
      return;
    }

    var stepper = document.createElement("span");
    stepper.className = "quantity-stepper";

    var decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", "Remove one " + entry.name);
    decrease.addEventListener("click", function () { changeItem(entry, -1); });

    var quantity = document.createElement("span");
    quantity.textContent = String(item.quantity);
    quantity.setAttribute("aria-live", "polite");

    var increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", "Add one " + entry.name);
    increase.addEventListener("click", function () { changeItem(entry, 1); });

    stepper.append(decrease, quantity, increase);
    entry.actions.appendChild(stepper);
  }

  window.bindCafeMenuCart = function () {
    itemRows = [];
    document.querySelectorAll(".cat .it").forEach(function (row) {
      var nameElement = row.querySelector(".n");
      var priceElement = row.querySelector(".p");
      if (!nameElement || !priceElement) return;

      var amount = priceElement.textContent.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
      if (!amount) return;
      var name = nameElement.textContent.trim();
      var controls = document.createElement("span");
      controls.className = "item-controls";
      var actions = document.createElement("span");
      actions.className = "item-actions";
      controls.appendChild(actions);
      var entry = { name: name, choice: { price: Number(amount[0]), size: "" }, actions: actions };
      itemRows.push(entry);
      renderItemControls(entry);
      row.appendChild(controls);
    });
  };
  window.bindCafeMenuCart();

  toggle.addEventListener("click", function () {
    panel.hidden = !panel.hidden;
    toggle.setAttribute("aria-expanded", String(!panel.hidden));
  });

  widget.querySelector(".cart-clear").addEventListener("click", function () {
    cart.clear();
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    updateCart();
  });
})();
