import { useState } from "react";

import { formatAmount } from "../utils/shoppingList";

// Danh sách đi chợ gộp từ thực đơn tuần; tick vào món đã mua (chỉ lưu trên trang này)
function ShoppingList({ items }) {
  const [bought, setBought] = useState({});
  const [copyMessage, setCopyMessage] = useState("");

  function toggle(key) {
    setBought((previous) => ({ ...previous, [key]: !previous[key] }));
  }

  async function handleCopy() {
    const text = items
      .map((item) => `- ${item.name}: ${formatAmount(item)}`)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage("Đã sao chép danh sách.");
    } catch {
      setCopyMessage("Không sao chép được, hãy bôi đen và copy thủ công.");
    }
  }

  const remaining = items.filter((item) => !bought[item.key]).length;

  return (
    <section className="shopping-list" aria-labelledby="shopping-title">
      <div className="shopping-header">
        <h2 id="shopping-title">Danh sách đi chợ</h2>

        {items.length > 0 && (
          <button type="button" onClick={handleCopy}>
            Sao chép
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p>Chọn món cho thực đơn để tạo danh sách đi chợ.</p>
      ) : (
        <>
          <p>
            Còn {remaining} / {items.length} nguyên liệu cần mua.
          </p>

          <ul>
            {items.map((item) => (
              <li key={item.key} className={bought[item.key] ? "bought" : ""}>
                <label>
                  <input
                    type="checkbox"
                    checked={Boolean(bought[item.key])}
                    onChange={() => toggle(item.key)}
                  />

                  <span className="shopping-name">{item.name}</span>

                  <span className="shopping-amount">{formatAmount(item)}</span>
                </label>

                <small>Dùng cho: {item.recipes.join(", ")}</small>
              </li>
            ))}
          </ul>
        </>
      )}

      {copyMessage && (
        <p className="form-message" role="status">
          {copyMessage}
        </p>
      )}
    </section>
  );
}

export default ShoppingList;
