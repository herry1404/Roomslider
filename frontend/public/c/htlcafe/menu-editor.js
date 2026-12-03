(function () {
  var body = document.body;
  var slug = body.dataset.cafe === "htl-cafe" ? "htlcafe" : "";
  if (!slug) return;

  var apiBase = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:5000/api"
    : "https://roomslider-api.onrender.com/api";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function formatPrice(value) {
    var text = String(value == null ? "" : value).trim();
    if (!text || text === "-") return "-";
    if (/^₹/.test(text)) return text.indexOf("/-") >= 0 ? text : text + "/-";
    if (/^[\d,]+(?:\.\d+)?$/.test(text)) return "₹" + text + "/-";
    return escapeHtml(text);
  }

  function priceHtml(item) {
    if (item.halfPrice || item.fullPrice) {
      return '<span class="size">Half</span>' + formatPrice(item.halfPrice) + '<span class="slash">/</span><span class="size">Full</span>' + formatPrice(item.fullPrice);
    }
    if (item.smallPrice || item.largePrice) {
      return '<span class="size">Small</span>' + formatPrice(item.smallPrice) + '<span class="slash">/</span><span class="size">Large</span>' + formatPrice(item.largePrice);
    }
    return formatPrice(item.price);
  }

  fetch(apiBase + "/cafe-menus/" + encodeURIComponent(slug), {
    headers: { Accept: "application/json" },
  })
    .then(function (response) {
      if (!response.ok) throw new Error("Using published menu");
      return response.json();
    })
    .then(function (data) {
      var menu = data.menu;
      if (!menu || !Array.isArray(menu.categories)) return;

      var h1 = document.querySelector(".hero h1");
      var tl = document.querySelector(".hero .tl");
      var sub = document.querySelector(".hero .sub");
      var footerName = document.querySelector("footer .nm");
      if (h1) h1.textContent = menu.name || "HTL CAFE";
      if (tl) tl.textContent = menu.tagline || "";
      if (sub) sub.textContent = menu.tagline || "";
      if (footerName) footerName.textContent = (menu.name || "HTL CAFE") + " · Indrapuri";

      var grid = document.getElementById("grid");
      var chips = document.getElementById("chips");
      if (grid) {
        grid.innerHTML = menu.categories.map(function (category) {
          var items = (category.items || []).map(function (item) {
            return '<li class="it" data-n="' + escapeHtml(item.name.toLowerCase()) + '"><span class="n">' + escapeHtml(item.name) + '</span><span class="d"></span><span class="p">' + priceHtml(item) + '</span></li>';
          }).join("");
          var hint = category.hint ? '<div class="hint">' + escapeHtml(category.hint) + "</div>" : "";
          return '<section class="cat" id="' + escapeHtml(category.id) + '" data-t="' + escapeHtml(category.title.toLowerCase()) + '"><header><span class="em" aria-hidden="true">' + escapeHtml(category.emoji || "🍽️") + '</span><div><h2>' + escapeHtml(category.title) + "</h2>" + hint + "</div></header><ul>" + items + "</ul></section>";
        }).join("");
      }

      if (chips) {
        chips.innerHTML = menu.categories.map(function (category) {
          return '<a class="chip" href="#' + escapeHtml(category.id) + '" data-id="' + escapeHtml(category.id) + '">' + escapeHtml(category.title) + "</a>";
        }).join("");
      }

      if (typeof window.bindMenuSearch === "function") window.bindMenuSearch();
      if (typeof window.bindCafeMenuCart === "function") window.bindCafeMenuCart();
    })
    .catch(function () {});
})();
