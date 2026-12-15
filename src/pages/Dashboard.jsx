
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Dashboard() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Load user items when dashboard opens
  useEffect(() => {
    loadItems();
  }, []);

  async function loadItems() {
    setLoading(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        navigate("/login");
        return;
      }

      const { data, error } = await supabase
        .from("item")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Fetch error:", error.message);
        alert("Unable to load items: " + error.message);
        return;
      }

      setItems(data || []);

    } catch (error) {
      console.error("Loading error:", error);
      alert("Something went wrong while loading items.");
    } finally {
      setLoading(false);
    }
  }

  // DELETE ITEM FUNCTION
  async function deleteItem(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);

      // Verify logged-in user
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        alert("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      // Delete selected item from Supabase
      const { data, error } = await supabase
        .from("item")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id)
        .select("id");

      if (error) {
        console.error("Supabase delete error:", error);
        alert("Delete failed: " + error.message);
        return;
      }

      // Check whether a row was actually deleted
      if (!data || data.length === 0) {
        alert(
          "Item was not deleted. Check your Supabase DELETE policy and user_id."
        );
        return;
      }

      // Remove item from React dashboard
      setItems((previousItems) =>
        previousItems.filter((item) => item.id !== id)
      );

      alert("Item deleted successfully!");

    } catch (error) {
      console.error("Unexpected delete error:", error);
      alert("Something went wrong: " + error.message);

    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <Navbar />

      <div
        style={{
          minHeight: "80vh",
          background: "#f5f7fb",
          padding: "40px",
        }}
      >
        {/* Dashboard Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "30px",
          }}
        >
          <h1>📦 My Items</h1>

          <button
            onClick={() => navigate("/add")}
            style={{
              background: "#2563eb",
              color: "white",
              border: "none",
              padding: "12px 20px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            + Add Item
          </button>
        </div>

        {/* Loading */}
        {loading ? (
          <h2>Loading...</h2>
        ) : items.length === 0 ? (
          <h2>No Items Added Yet.</h2>
        ) : (

          /* Item Cards */
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fill, minmax(320px, 1fr))",
              gap: "25px",
            }}
          >
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  background: "#fff",
                  borderRadius: "15px",
                  overflow: "hidden",
                  boxShadow: "0 5px 15px rgba(0,0,0,.08)",
                }}
              >
                {/* Item Image */}
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    style={{
                      width: "100%",
                      height: "220px",
                      objectFit: "cover",
                    }}
                  />
                )}

                <div style={{ padding: "20px" }}>

                  {/* Item Name */}
                  <h2
                    style={{
                      marginBottom: "12px",
                      color: "#2563eb",
                    }}
                  >
                    {item.name}
                  </h2>

                  <p>
                    <strong>Quantity:</strong> {item.quantity}
                  </p>

                  <p>
                    <strong>Storage:</strong>{" "}
                    {[item.storage_type, item.storage_name]
                      .filter(Boolean)
                      .join(" - ") || "N/A"}
                  </p>

                  <p>
                    <strong>Location:</strong>{" "}
                    {[item.building, item.floor, item.room]
                      .filter(Boolean)
                      .join(", ") || "N/A"}
                  </p>

                  <p>
                    <strong>Added:</strong>{" "}
                    {item.created_at
                      ? new Date(
                          item.created_at
                        ).toLocaleDateString()
                      : "N/A"}
                  </p>

                  {/* Edit and Delete Buttons */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: "20px",
                    }}
                  >

                    {/* Edit */}
                    <button
                      onClick={() =>
                        navigate(`/edit/${item.id}`)
                      }
                      disabled={deletingId === item.id}
                      style={{
                        background: "#16a34a",
                        color: "white",
                        border: "none",
                        padding: "10px 18px",
                        borderRadius: "8px",
                        cursor: "pointer",
                      }}
                    >
                      Edit
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => deleteItem(item.id)}
                      disabled={deletingId === item.id}
                      style={{
                        background: "#dc2626",
                        color: "white",
                        border: "none",
                        padding: "10px 18px",
                        borderRadius: "8px",
                        cursor: deletingId === item.id
                          ? "not-allowed"
                          : "pointer",
                        opacity: deletingId === item.id
                          ? 0.6
                          : 1,
                      }}
                    >
                      {deletingId === item.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>

                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Dashboard;
