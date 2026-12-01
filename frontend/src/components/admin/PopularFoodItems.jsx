
export default function PopularFoodItems({ items = [] }) {
  return (
    <section className="dashboard-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-eyebrow">MENU PERFORMANCE</span>
          <h2>Popular food items</h2>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="dashboard-empty">
          No completed orders in this period.
        </p>
      ) : (
        <div className="popular-food-list">
          {items.map((item, index) => (
            <article
              className="popular-food-row"
              key={item.food_item_id}
            >
              <span className="popular-food-rank">
                {index + 1}
              </span>

              <div className="popular-food-info">
                <strong>{item.food_item__name}</strong>
                <span>
                  {Number(item.units_sold).toLocaleString(
                    "en-GB"
                  )}{" "}
                  units sold
                </span>
              </div>

              <strong className="popular-food-revenue">
                {Number(item.revenue).toLocaleString("en-GB")}
              </strong>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
