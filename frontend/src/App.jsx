import { useEffect, useState } from "react";
import api from "./services/api";

function App() {
  const [status, setStatus] = useState("Checking connection...");
  const [error, setError] = useState("");

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await api.get("/health/");

        setStatus(response.data.message);
      } catch (err) {
        setError(
          "Unable to connect to the backend. Check that Django is running."
        );
      }
    };

    checkBackend();
  }, []);

  return (
    <main>
      <h1>The Grand Boulevard</h1>

      <p>Development Environment</p>

      {error ? (
        <p>{error}</p>
      ) : (
        <p>{status}</p>
      )}
    </main>
  );
}

export default App;