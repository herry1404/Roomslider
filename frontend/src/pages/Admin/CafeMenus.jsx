import { useState } from "react";
import { ExternalLink, MapPin, Pencil, Plus, Trash2, Utensils, X } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import cafes from "../../data/cafes";
import "../../styles/admin/theme.css";
import "../../styles/admin/cafe-menus.css";

export default function CafeMenus() {
  const [editor, setEditor] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadFallbackMenu = async () => {
    const response = await fetch("/c/htlcafe/index.html");
    if (!response.ok) throw new Error("Could not load the current menu.");
    const html = await response.text();
    const document = new DOMParser().parseFromString(html, "text/html");
    const categories = [...document.querySelectorAll(".cat")].map((section, categoryIndex) => {
      const title = section.querySelector("h2")?.textContent.trim() || "";
      const hint = section.querySelector(".hint")?.textContent.trim() || "";
      const emoji = section.querySelector(".em")?.textContent.trim() || "";
      const items = [...section.querySelectorAll(".it")].map((row) => {
        const name = row.querySelector(".n")?.textContent.trim() || "";
        const priceElement = row.querySelector(".p");
        const sizeLabels = [...(priceElement?.querySelectorAll(".size") || [])];
        const item = { name, price: "", halfPrice: "", fullPrice: "", smallPrice: "", largePrice: "" };
        if (sizeLabels.length === 2) {
          const first = sizeLabels[0].textContent.trim().toLower();
          const firstValue = sizeLabels[0].nextSibling?.textContent.replace("/", "").trim() || "";
          const secondValue = sizeLabels[1].nextSibling?.textContent.replace("/", "").trim() || "";
          if (first === "half") {
            item.halfPrice = firstValue;
            item.fullPrice = secondValue;
          } else if (first === "small") {
            item.smallPrice = firstValue;
            item.largePrice = secondValue;
          }
        } else if (priceElement) {
          item.price = priceElement.textContent.trim();
        }
        return item;
      });
      return {
        id: section.id || `category-${categoryIndex + 1}`,
        title,
        emoji,
        hint,
        items,
      };
    });
    return { slug: "htlcafe", name: "HTL CAFE", tagline: "Hum Tum aur Lamhe", categories };
  };

  const openEditor = async (cafe) => {
    if (cafe.id !== "htl-cafe") return;
    try {
      const { data } = await api.get("/cafe-menus/htlcafe");
      setEditor(data.menu);
    } catch (error) {
      if (error.response?.status === 404) {
        setEditor(await loadFallbackMenu());
      } else {
        toast.error(error.response?.data?.message || "Could not open the menu editor.");
      }
    }
  };

  const updateCategory = (categoryIndex, patch) => {
    setEditor((current) => ({
      ...current,
      categories: current.categories.map((category, index) => index === categoryIndex ? { ...category, ...patch } : category),
    }));
  };

  const updateItem = (categoryIndex, itemIndex, patch) => {
    setEditor((current) => ({
      ...current,
      categories: current.categories.map((category, index) => index === categoryIndex ? {
        ...category,
        items: category.items.map((item, currentItemIndex) => currentItemIndex === itemIndex ? { ...item, ...patch } : item),
      } : category),
    }));
  };

  const addItem = (categoryIndex) => {
    updateCategory(categoryIndex, {
      items: [
        ...editor.categories[categoryIndex].items,
        { name: "", price: "", halfPrice: "", fullPrice: "", smallPrice: "", largePrice: "" },
      ],
    });
  };

  const removeItem = (categoryIndex, itemIndex) => {
    updateCategory(categoryIndex, {
      items: editor.categories[categoryIndex].items.filter((_, index) => index !== itemIndex),
    });
  };

  const saveMenu = async () => {
    try {
      setSaving(true);
      await api.put("/cafe-menus/htlcafe", {
        name: editor.name,
        tagline: editor.tagline,
        categories: editor.categories,
      });
      toast.success("HTL CAFE menu saved.");
      setEditor(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save the menu.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="admin-page cafe-menus-page">
      <header className="admin-page-header">
        <div>
          <span className="cafe-menus-eyebrow"><Utensils size={15} /> CAFE DIRECTORY</span>
          <h1>Cafe Menus</h1>
          <p>All public cafe menus and their locations in one place.</p>
          <Link className="admin-btn" to="/admin/analytics/menus">Direct menu analytics</Link>
        </div>
      </header>

      <section className="admin-analytics-card cafe-menus-table-card" aria-label="Cafe menus">
        <div className="cafe-menus-table-wrap">
          <table className="cafe-menus-table">
            <thead>
              <tr>
                <th scope="col">Cafe</th>
                <th scope="col">Location</th>
                <th scope="col">Address</th>
                <th scope="col">Menu</th>
                <th scope="col">Analytics</th>
                <th scope="col">Edit</th>
              </tr>
            </thead>
            <tbody>
              {cafes.map((cafe) => (
                <tr key={cafe.id}>
                  <td data-label="Cafe"><strong>{cafe.name}</strong></td>
                  <td data-label="Location"><span className="cafe-menus-location"><MapPin size={14} />{cafe.area}</span></td>
                  <td data-label="Address">{cafe.address}</td>
                  <td data-label="Menu">
                    <a href={cafe.menuUrl} target="_blank" rel="noopener noreferrer">
                      Open menu <ExternalLink size={14} />
                    </a>
                  </td>
                  <td data-label="Analytics"><Link to={`/admin/analytics/cafe/${encodeURIComponent(cafe.id)}`}>View analytics</Link></td>
                  <td data-label="Edit">
                    {cafe.id === "htl-cafe" ? (
                      <button type="button" className="cafe-menus-edit" onClick={() => openEditor(cafe)}>
                        <Pencil size={14} /> Edit menu
                      </button>
                    ) : (
                      <span className="cafe-menus-muted">Static menu</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {editor && (
        <div className="cafe-menu-editor-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setEditor(null);
        }}>
          <section className="cafe-menu-editor" role="dialog" aria-modal="true" aria-labelledby="cafe-menu-editor-title">
            <header className="cafe-menu-editor-header">
              <div>
                <span>INTERNAL MENU EDITOR</span>
                <h2 id="cafe-menu-editor-title">Edit HTL CAFE Menu</h2>
              </div>
              <button type="button" className="cafe-menu-editor-close" onClick={() => setEditor(null)} aria-label="Close menu editor">
                <X size={20} />
              </button>
            </header>
            <div className="cafe-menu-editor-meta">
              <label>Cafe name<input value={editor.name} onChange={(event) => setEditor({ ...editor, name: event.target.value })} /></label>
              <label>Tagline<input value={editor.tagline} onChange={(event) => setEditor({ ...editor, tagline: event.target.value })} /></label>
            </div>
            <div className="cafe-menu-editor-categories">
              {editor.categories.map((category, categoryIndex) => (
                <section className="cafe-menu-editor-category" key={category.id || categoryIndex}>
                  <div className="cafe-menu-editor-category-head">
                    <label>Category title<input value={category.title} onChange={(event) => updateCategory(categoryIndex, { title: event.target.value })} /></label>
                    <label>
                      Price type
                      <select value={category.hint === "Half / Full" || category.hint === "Small / Large" ? category.hint : ""} onChange={(event) => updateCategory(categoryIndex, { hint: event.target.value })}>
                        <option value="">Single price</option>
                        <option value="Half / Full">Half / Full</option>
                        <option value="Small / Large">Small / Large</option>
                      </select>
                    </label>
                  </div>
                  <div className="cafe-menu-editor-items">
                    {category.items.map((item, itemIndex) => (
                      <div className={`cafe-menu-editor-item${category.hint === "Half / Full" || category.hint === "Small / Large" ? "" : " cafe-menu-editor-item--single"}`} key={`${category.id}-${itemIndex}`}>
                        <input className="cafe-menu-item-name" aria-label="Item name" value={item.name} onChange={(event) => updateItem(categoryIndex, itemIndex, { name: event.target.value })} />
                        {category.hint === "Half / Full" ? (
                          <>
                            <label>Half<input aria-label={`${item.name} half price`} value={item.halfPrice || ""} placeholder="-" onChange={(event) => updateItem(categoryIndex, itemIndex, { halfPrice: event.target.value })} /></label>
                            <label>Full<input aria-label={`${item.name} full price`} value={item.fullPrice || ""} onChange={(event) => updateItem(categoryIndex, itemIndex, { fullPrice: event.target.value })} /></label>
                          </>
                        ) : category.hint === "Small / Large" ? (
                          <>
                            <label>Small<input aria-label={`${item.name} small price`} value={item.smallPrice || ""} onChange={(event) => updateItem(categoryIndex, itemIndex, { smallPrice: event.target.value })} /></label>
                            <label>Large<input aria-label={`${item.name} large price`} value={item.largePrice || ""} onChange={(event) => updateItem(categoryIndex, itemIndex, { largePrice: event.target.value })} /></label>
                          </>
                        ) : (
                          <label>Price<input aria-label={`${item.name} price`} value={item.price || ""} placeholder="₹49" onChange={(event) => updateItem(categoryIndex, itemIndex, { price: event.target.value })} /></label>
                        )}
                        <button type="button" className="cafe-menu-remove-item" onClick={() => removeItem(categoryIndex, itemIndex)} aria-label={`Remove ${item.name || "item"}`}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button type="button" className="cafe-menu-add-item" onClick={() => addItem(categoryIndex)}>
                    <Plus size={15} /> Add item
                  </button>
                </section>
              ))}
            </div>
            <footer className="cafe-menu-editor-footer">
              <button type="button" className="admin-btn cafe-menu-cancel" onClick={() => setEditor(null)}>Cancel</button>
              <button type="button" className="admin-btn" disabled={saving} onClick={saveMenu}>{saving ? "Saving..." : "Save menu"}</button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}
