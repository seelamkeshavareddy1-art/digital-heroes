import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [screen, setScreen] = useState("home");

  const [draw, setDraw] = useState(null);
  const [selected, setSelected] = useState([]);

  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [email, setEmail] = useState("testuser5@gmail.com");
  const [password, setPassword] = useState("Test@123456");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [enterLoading, setEnterLoading] = useState(false);

  // =========================
  // LOAD DRAW
  // =========================

  useEffect(() => {
    loadDraw();
  }, []);

  async function loadDraw() {
    try {
      setLoading(true);

      const response = await fetch(`${API}/draws`);
      const data = await response.json();

      if (data.success && data.draws?.length > 0) {
        setDraw(data.draws[0]);
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // LOGIN
  // =========================

  async function login() {
    if (!email || !password) {
      setMessage("Please enter email and password.");
      return;
    }

    try {
      setLoginLoading(true);
      setMessage("");

      const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Login failed.");
        return;
      }

      localStorage.setItem("token", data.token);
      setToken(data.token);

      setMessage("");

      // GO DIRECTLY TO DRAW SCREEN
      setScreen("draw");
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server.");
    } finally {
      setLoginLoading(false);
    }
  }

  // =========================
  // SELECT NUMBER
  // =========================

  function toggleNumber(number) {
    setMessage("");

    if (selected.includes(number)) {
      setSelected(
        selected.filter((item) => item !== number)
      );
      return;
    }

    if (selected.length >= 6) {
      setMessage("You can select only 6 numbers.");
      return;
    }

    setSelected([...selected, number]);
  }

  // =========================
  // ENTER DRAW
  // =========================

  async function enterDraw() {
    if (!token) {
      setScreen("login");
      setMessage("Please login first.");
      return;
    }

    if (selected.length !== 6) {
      setMessage("Please select exactly 6 numbers.");
      return;
    }

    if (!draw) {
      setMessage("No draw available.");
      return;
    }

    try {
      setEnterLoading(true);
      setMessage("");

      const response = await fetch(
        `${API}/draws/${draw.id}/enter`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            selectedNumbers: selected,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Unable to enter draw.");
        return;
      }

      setSelected([]);
      setScreen("success");
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server.");
    } finally {
      setEnterLoading(false);
    }
  }

  // =========================
  // HOME SCREEN
  // =========================

  function HomeScreen() {
    return (
      <div className="screen home-screen">
        <div className="top-logo">
          <div className="logo-box">DH</div>

          <div>
            <div className="logo-title">
              Digital Heroes
            </div>

            <div className="logo-subtitle">
              Make a difference
            </div>
          </div>
        </div>

        <div className="home-content">
          <div className="eyebrow">
            LOTTERY WITH A PURPOSE
          </div>

          <h1>
            Play with purpose.
            <br />
            <span>Change lives.</span>
          </h1>

          <p>
            Join Digital Heroes and turn every entry into
            an opportunity to make a positive difference.
          </p>

          <button
            className="main-button"
            onClick={() => {
              setMessage("");
              setScreen("login");
            }}
          >
            Become a Hero
          </button>

          <button
            className="outline-button"
            onClick={() => {
              setMessage("");
              setScreen(
                token ? "draw" : "login"
              );
            }}
          >
            Explore Draws →
          </button>
        </div>

        <div className="purpose-card">
          <div className="purpose-icon">🎯</div>

          <h2>Your chance to make an impact</h2>

          <p>
            Every entry supports community-focused
            initiatives.
          </p>
        </div>

        <div className="home-footer">
          <span>₹50K</span>
          <small>Current Prize Pool</small>
        </div>
      </div>
    );
  }

  // =========================
  // LOGIN SCREEN
  // =========================

  function LoginScreen() {
    return (
      <div className="screen auth-screen">
        <button
          className="back-button"
          onClick={() => setScreen("home")}
        >
          ← Back
        </button>

        <div className="auth-container">
          <div className="auth-logo">
            <div className="logo-box">DH</div>
          </div>

          <div className="eyebrow">
            WELCOME BACK
          </div>

          <h1>Login to Digital Heroes</h1>

          <p className="auth-description">
            Login to choose your lucky numbers and enter
            the current draw.
          </p>

          <div className="form-card">
            <label>Email</label>

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="Email address"
            />

            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              placeholder="Password"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  login();
                }
              }}
            />

            <button
              className="main-button full"
              onClick={login}
              disabled={loginLoading}
            >
              {loginLoading
                ? "Logging in..."
                : "Login"}
            </button>

            {message && (
              <div className="error-message">
                {message}
              </div>
            )}
          </div>

          <button
            className="text-button"
            onClick={() => setScreen("home")}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  // =========================
  // DRAW SCREEN
  // =========================

  function DrawScreen() {
    return (
      <div className="screen draw-screen">
        <div className="draw-header">
          <button
            className="back-button"
            onClick={() => setScreen("home")}
          >
            ← Home
          </button>

          <div className="draw-logo">
            <div className="logo-box">DH</div>
            <strong>Digital Heroes</strong>
          </div>
        </div>

        <div className="draw-content">
          <div className="eyebrow">
            CURRENT DRAW
          </div>

          <h1>Pick your lucky numbers</h1>

          <p>
            Select exactly 6 numbers to enter the draw.
          </p>

          {loading ? (
            <div className="loading-card">
              Loading draw...
            </div>
          ) : !draw ? (
            <div className="loading-card">
              No draw available.
            </div>
          ) : (
            <>
              <div className="draw-details">
                <div>
                  <span>DRAW MONTH</span>
                  <strong>{draw.draw_month}</strong>
                </div>

                <div>
                  <span>PRIZE POOL</span>
                  <strong>
                    ₹
                    {Number(
                      draw.total_prize_pool
                    ).toLocaleString()}
                  </strong>
                </div>

                <div>
                  <span>STATUS</span>
                  <strong className="pending">
                    {draw.draw_status}
                  </strong>
                </div>
              </div>

              <div className="numbers-card">
                <div className="number-grid">
                  {Array.from(
                    { length: 31 },
                    (_, i) => i + 1
                  ).map((number) => (
                    <button
                      key={number}
                      className={
                        selected.includes(number)
                          ? "number selected"
                          : "number"
                      }
                      onClick={() =>
                        toggleNumber(number)
                      }
                    >
                      {number}
                    </button>
                  ))}
                </div>

                <div className="draw-bottom">
                  <span>
                    {selected.length}/6 selected
                  </span>

                  <button
                    className="main-button"
                    disabled={
                      selected.length !== 6 ||
                      enterLoading
                    }
                    onClick={enterDraw}
                  >
                    {enterLoading
                      ? "Submitting..."
                      : "Enter Draw"}
                  </button>
                </div>

                {message && (
                  <div className="error-message">
                    {message}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // =========================
  // SUCCESS SCREEN
  // =========================

  function SuccessScreen() {
    return (
      <div className="screen success-screen">
        <div className="success-card">
          <div className="success-icon">✓</div>

          <div className="eyebrow">
            ENTRY CONFIRMED
          </div>

          <h1>You're in! 🎉</h1>

          <p>
            Your Digital Heroes draw entry has been
            successfully submitted.
          </p>

          <button
            className="main-button full"
            onClick={() => setScreen("home")}
          >
            Back to Home
          </button>

          <button
            className="outline-button full"
            onClick={() => setScreen("draw")}
          >
            View Draw
          </button>
        </div>
      </div>
    );
  }

  // =========================
  // SCREEN SWITCH
  // =========================

  if (screen === "home") {
    return <HomeScreen />;
  }

  if (screen === "login") {
    return <LoginScreen />;
  }

  if (screen === "draw") {
    return <DrawScreen />;
  }

  if (screen === "success") {
    return <SuccessScreen />;
  }

  return <HomeScreen />;
}

export default App;