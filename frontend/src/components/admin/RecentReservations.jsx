
export default function RecentReservations({ reservations = [] }) {
  return (
    <section className="dashboard-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-eyebrow">LATEST BOOKINGS</span>
          <h2>Recent reservations</h2>
        </div>
      </div>

      {reservations.length === 0 ? (
        <p className="dashboard-empty">
          No reservations have been recorded yet.
        </p>
      ) : (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Reservation date</th>
                <th>Guests</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {reservations.map((reservation) => (
                <tr key={reservation.id}>
                  <td>{reservation.customer}</td>
                  <td>
                    {new Date(
                      `${reservation.date}T00:00:00`
                    ).toLocaleDateString("en-GB")}
                  </td>
                  <td>{reservation.guest_count}</td>
                  <td>
                    <span className="order-status">
                      {reservation.status.replaceAll("_", " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
    
  );
}
