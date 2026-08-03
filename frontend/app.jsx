import { useState } from "react";
import "./app.css";

function App() {
  const [food, setFood] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyzeFood() {
    if (!food.trim() || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/analyze-food`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            food: food.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function saveToToday() {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/food-entry`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          food: result.foods
            .map((item) => item.name)
            .join(", "),
          quantity: result.foods.length,
          calories: result.totalCalories,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error);
    }

    alert("Added to today!");

  } catch (error) {
    console.error(error);
    alert("Couldn't save your meal.");
  }
}

  function useExample(text) {
    setFood(text);
    setResult(null);
    setError("");
  }

  return (
    <div className="app">

      {/* Background atmosphere */}
      <div className="glow glow-one" />
      <div className="glow glow-two" />

      {/* Navigation */}
      <nav className="nav">
        <div className="brand">
          cal<span>AI</span>
        </div>

        <div className="nav-pill">
          <span className="live-dot" />
          AI nutrition
        </div>
      </nav>


      {/* Main */}
      <main className="main">

        <div className="eyebrow">
          YOUR FOOD, UNDERSTOOD
        </div>

        <h1>
          Know what
          <br />
          you eat.
        </h1>

        <p className="subtitle">
          Tell calAI what you ate.
          <br />
          We'll estimate the calories.
        </p>


        {/* Input */}
        <div
          className={`input-container ${
            loading ? "loading" : ""
          }`}
        >
          <textarea
            value={food}
            onChange={(e) => setFood(e.target.value)}
            placeholder="What did you eat?"
            disabled={loading}
          />

          <div className="input-actions">

            <span className="shortcut">
              ⌘ Enter
            </span>

            <button
              className="submit"
              onClick={analyzeFood}
              disabled={!food.trim() || loading}
            >
              {loading ? (
                <span className="spinner" />
              ) : (
                "↑"
              )}
            </button>

          </div>
        </div>


        {/* Examples */}
        {!result && !loading && (
          <div className="examples">

            <span className="examples-label">
              Try
            </span>

            <button
              onClick={() =>
                useExample(
                  "2 eggs, 2 rotis, dal and a banana"
                )
              }
            >
              eggs + roti + dal
            </button>

            <button
              onClick={() =>
                useExample(
                  "chicken biryani and a Coke"
                )
              }
            >
              chicken biryani
            </button>

          </div>
        )}


        {/* Error */}
        {error && (
          <div className="error">
            {error}
          </div>
        )}


        {/* Result */}
        {result && (
          <div className="result">

            <div className="result-heading">

              <div>
                <div className="result-eyebrow">
                  ESTIMATED TOTAL
                </div>

                <div className="calories">
                  {result.totalCalories}
                </div>

                <div className="calorie-label">
                  calories
                </div>
              </div>

              <div className="ai-icon">
                ✦
              </div>

            </div>


            <div className="line" />


            <div className="foods">

              {result.foods.map((item, index) => (
                <div
                  className="food"
                  key={index}
                >

                  <div className="food-info">

                    <span className="food-name">
                      {item.name}
                    </span>

                    <span className="food-quantity">
                      × {item.quantity}
                    </span>

                  </div>

                  <span className="food-calories">
                    {item.calories}
                  </span>

                </div>
              ))}

            </div>


            <button
              className="another"
              onClick={saveToToday}
            >
              Add to today
              <span>→</span>
            </button>

          </div>
        )}

      </main>


      {/* Footer */}
      <footer>
        <span>calAI</span>
        <span>Estimates, not measurements.</span>
      </footer>

    </div>
  );
}

export default App;