
import { useEffect, useState } from "react";
import { enquiryService } from "../../services/enquiryService";
import '../../styles/admin-enquiries.css';

const statuses = [
  "submitted",
  "reviewing",
  "awaiting_customer",
  "quoted",
  "accepted",
  "declined",
  "closed",
];

export default function AdminEnquiriesPage({ type }) {
  const isCatering = type === "catering";

  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    status: "",
    customer_response: "",
    quoted_amount: "",
    quoted_currency: "NGN",
    admin_notes: "",
  });

  const loadItems = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {};

      if (filter) params.status = filter;
      if (search.trim()) params.search = search.trim();

      const response = isCatering
        ? await enquiryService.getAdminCateringEnquiries(params)
        : await enquiryService.getAdminPrivateEventEnquiries(params);

      setItems(response.data.results ?? response.data);
    } catch {
      setError("Unable to load enquiries.");
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
  const loadItems = async () => {
  };
  loadItems();
}, [type, filter]);

  const selectEnquiry = (item) => {
    setSelected(item);

    setForm({
      status: item.status,
      customer_response: item.customer_response || "",
      quoted_amount: item.quoted_amount || "",
      quoted_currency: item.quoted_currency || "NGN",
      admin_notes: item.admin_notes || "",
    });
  };

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };  

  const saveChanges = async (event) => {
    event.preventDefault();

    if (!selected) return;

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        quoted_amount: form.quoted_amount || null,
      };

      if (isCatering) {
        await enquiryService.updateAdminCateringEnquiry(
          selected.id,
          payload
        );
      } else {
        await enquiryService.updateAdminPrivateEventEnquiry(
          selected.id,
          payload
        );
      }

      setSelected(null);
      await loadItems();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update this enquiry. Check the status transition and fields."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="admin-enquiries-page">
      <header className="admin-enquiries-header">
        <div>
          <span className="eyebrow">THE GRAND BOULEVARD / ADMIN</span>
          <h1>
            {isCatering
              ? "Catering enquiries"
              : "Private-event enquiries"}
          </h1>
          <p>Review incoming requests and manage customer follow-up.</p>
        </div>
      </header>

      <div className="admin-enquiry-toolbar">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            loadItems();
          }}
        >
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, phone or event..."
          />

          <button type="submit">Search</button>
        </form>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((value) => (
            <option value={value} key={value}>
              {value.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="admin-enquiry-error">{error}</p>}

      {loading ? (
        <p>Loading enquiries...</p>
      ) : items.length === 0 ? (
        <p>No enquiries found.</p>
      ) : (
        <div className="admin-enquiry-table-wrap">
          <table className="admin-enquiry-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Event</th>
                <th>Date</th>
                <th>Guests</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>#{item.id}</td>
                  <td>
                    {item.contact_name}
                    <small>{item.contact_email}</small>
                  </td>
                  <td>{item.event_type}</td>
                  <td>{item.event_date}</td>
                  <td>{item.guest_count}</td>
                  <td>{item.status.replaceAll("_", " ")}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => selectEnquiry(item)}
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="admin-enquiry-editor">
          <div className="admin-enquiry-editor-heading">
            <div>
              <span className="eyebrow">
                ENQUIRY #{selected.id}
              </span>
              <h2>{selected.contact_name}</h2>
              <p>
                {selected.contact_email} · {selected.contact_phone}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>

          <div className="admin-enquiry-details">
            <p><strong>Event:</strong> {selected.event_type}</p>
            <p><strong>Date:</strong> {selected.event_date}</p>
            <p><strong>Guests:</strong> {selected.guest_count}</p>
            <p>
              <strong>Venue:</strong>{" "}
              {selected.venue_address || selected.venue_preference}
            </p>
            <p>
              <strong>Customer details:</strong>{" "}
              {selected.additional_details || "None"}
            </p>

            {isCatering ? (
              <>
                <p>
                  <strong>Service style:</strong>{" "}
                  {selected.service_style}
                </p>
                <p>
                  <strong>Menu preferences:</strong>{" "}
                  {selected.menu_preferences || "None"}
                </p>
                <p>
                  <strong>Dietary requirements:</strong>{" "}
                  {selected.dietary_requirements || "None"}
                </p>
              </>
            ) : (
              <>
                <p>
                  <strong>Event purpose:</strong>{" "}
                  {selected.event_purpose || "None"}
                </p>
                <p>
                  <strong>Setup preferences:</strong>{" "}
                  {selected.setup_preferences || "None"}
                </p>
                <p>
                  <strong>Special requirements:</strong>{" "}
                  {selected.special_requirements || "None"}
                </p>
              </>
            )}
          </div>

          <form onSubmit={saveChanges}>
            <label>
              Enquiry status
              <select
                name="status"
                value={form.status}
                onChange={updateField}
              >
                {statuses.map((value) => (
                  <option value={value} key={value}>
                    {value.replaceAll("_", " ")}
                  </option>
                ))}
                {selected.status === "cancelled" && (
                  <option value="cancelled">Cancelled</option>
                )}
              </select>
            </label>

            <label>
              Customer-facing response
              <textarea
                name="customer_response"
                value={form.customer_response}
                onChange={updateField}
                rows="4"
              />
            </label>

            <div className="admin-enquiry-quote">
              <label>
                Quotation amount
                <input
                  type="number"
                  name="quoted_amount"
                  value={form.quoted_amount}
                  onChange={updateField}
                  min="0"
                  step="0.01"
                />
              </label>

              <label>
                Quotation currency
                <select
                  name="quoted_currency"
                  value={form.quoted_currency}
                  onChange={updateField}
                >
                  <option value="NGN">NGN</option>
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                  <option value="EUR">EUR</option>
                </select>
              </label>
            </div>

            <label>
              Internal administrator notes
              <textarea
                name="admin_notes"
                value={form.admin_notes}
                onChange={updateField}
                rows="4"
              />
            </label>

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
