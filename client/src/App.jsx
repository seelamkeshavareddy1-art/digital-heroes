import { useEffect, useState } from "react";
import "./App.css";

const API = "https://digital-heroes-rj7x.onrender.com";

function App() {
  const [page, setPage] = useState("home");
  const [draws, setDraws] = useState([]);
  const [token, setToken] = useState(
    localStorage.getItem("dh_token") || ""
  );
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const [loginMessage, setLoginMessage] = useState("");
  const [selectedNumbers, setSelectedNumbers] = useState([]);

  useEffect(() => {
    fetch(`${API}/api/draws`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setDraws(data.draws || []);
      })
      .catch(console.error);
  }, []);

  const navigate = (name) => {
    setPage(name);
    window.scrollTo(0, 0);
  };

  const login = async (e) => {
    e.preventDefault();
    setLoginMessage("Logging in...");

    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setLoginMessage(data.message || "Login failed");
        return;
      }

      localStorage.setItem("dh_token", data.token);
      setToken(data.token);
      setLoginMessage("Login successful!");
      navigate("draws");
    } catch {
      setLoginMessage("Server connection failed");
    }
  };

  const enterDraw = async (drawId) => {
    if (!token) {
      navigate("login");
      return;
    }

    if (selectedNumbers.length !== 6) {
      alert("Please select exactly 6 numbers.");
      return;
    }

    try {
      const res = await fetch(
        `${API}/api/draws/${drawId}/enter`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            selectedNumbers,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.message || "Could not enter draw");
        return;
      }

      alert("Successfully entered the draw!");
      setSelectedNumbers([]);
    } catch {
      alert("Server connection failed");
    }
  };

  const toggleNumber = (number) => {
    setSelectedNumbers((current) => {
      if (current.includes(number)) {
        return current.filter((n) => n !== number);
      }

      if (current.length >= 6) {
        return current;
      }

      return [...current, number];
    });
  };

  return (
    <div className="site">

      {/* NAVBAR */}
      <header className="navbar">
        <button className="brand" onClick={() => navigate("home")}>
          <span className="brand-mark">DH</span>
          <span>
            <strong>Digital Heroes</strong>
            <small>Make a difference</small>
          </span>
        </button>

        <nav>
          <button onClick={() => navigate("home")}>Home</button>
          <button onClick={() => navigate("draws")}>Draws</button>
          <button onClick={() => navigate("impact")}>Impact</button>

          {token ? (
            <button
              className="nav-primary"
              onClick={() => navigate("draws")}
            >
              My Draw
            </button>
          ) : (
            <>
              <button onClick={() => navigate("login")}>
                Login
              </button>
              <button
                className="nav-primary"
                onClick={() => navigate("login")}
              >
                Join Now
              </button>
            </>
          )}
        </nav>
      </header>

      {/* HOME */}
      {page === "home" && (
        <main>
          <section className="hero">
            <div className="hero-left">
              <div className="tag">LOTTERY WITH A PURPOSE</div>

              <h1>
                Play with purpose.
                <br />
                <span>Change lives.</span>
              </h1>

              <p>
                Digital Heroes turns every entry into an
                opportunity to support meaningful,
                community-focused initiatives.
              </p>

              <div className="actions">
                <button
                  className="primary"
                  onClick={() => navigate("login")}
                >
                  Become a Hero →
                </button>

                <button
                  className="secondary"
                  onClick={() => navigate("draws")}
                >
                  Explore Draws
                </button>
              </div>

              <div className="checks">
                <span>✓ Community focused</span>
                <span>✓ Simple & transparent</span>
                <span>✓ Play with purpose</span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="circle big"></div>
              <div className="circle medium"></div>
              <div className="target">🎯</div>
              <div className="floating-card card-one">
                <b>₹50K</b>
                <small>Prize Pool</small>
              </div>
              <div className="floating-card card-two">
                <b>6</b>
                <small>Numbers</small>
              </div>
            </div>
          </section>

          <section className="home-section">
            <div className="section-title">
              <span>WHY DIGITAL HEROES</span>
              <h2>More than just a draw.</h2>
              <p>
                Your participation helps create positive
                change while giving you a chance to win.
              </p>
            </div>

            <div className="feature-grid">
              <div className="feature">
                <div className="icon">🎯</div>
                <h3>Play with purpose</h3>
                <p>
                  Every entry contributes to
                  community-focused initiatives.
                </p>
              </div>

              <div className="feature">
                <div className="icon">🔐</div>
                <h3>Simple & transparent</h3>
                <p>
                  Clear draws, clear numbers and a
                  straightforward experience.
                </p>
              </div>

              <div className="feature">
                <div className="icon">🤝</div>
                <h3>Community first</h3>
                <p>
                  Be part of a community that wants to
                  make a meaningful difference.
                </p>
              </div>
            </div>
          </section>

          <section className="purple-cta">
            <div>
              <span>READY TO MAKE AN IMPACT?</span>
              <h2>Become a Digital Hero.</h2>
              <p>
                Join the community and play with a purpose.
              </p>
            </div>

            <button
              className="white-button"
              onClick={() => navigate("login")}
            >
              Join Now →
            </button>
          </section>
        </main>
      )}

      {/* DRAWS */}
      {page === "draws" && (
        <main className="page">
          <div className="page-header">
            <span>LIVE DRAWS</span>
            <h1>Choose your numbers.</h1>
            <p>
              Select 6 numbers and enter the current draw.
            </p>
          </div>

          {draws.length === 0 ? (
            <div className="empty">
              No draws available right now.
            </div>
          ) : (
            draws.map((draw) => (
              <div className="draw-box" key={draw.id}>
                <div className="draw-header">
                  <div>
                    <span>DRAW MONTH</span>
                    <h2>{draw.draw_month}</h2>
                  </div>

                  <strong className="status">
                    {draw.draw_status}
                  </strong>
                </div>

                <div className="prize">
                  <small>PRIZE POOL</small>
                  <b>
                    ₹
                    {Number(
                      draw.total_prize_pool
                    ).toLocaleString("en-IN")}
                  </b>
                </div>

                <h3>Select 6 numbers</h3>

                <div className="number-grid">
                  {Array.from(
                    { length: 31 },
                    (_, i) => i + 1
                  ).map((number) => (
                    <button
                      key={number}
                      className={
                        selectedNumbers.includes(number)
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

                <div className="selection">
                  <span>
                    Selected:{" "}
                    <b>{selectedNumbers.length}/6</b>
                  </span>

                  <button
                    className="primary"
                    onClick={() =>
                      enterDraw(draw.id)
                    }
                  >
                    Enter Draw →
                  </button>
                </div>
              </div>
            ))
          )}
        </main>
      )}

      {/* IMPACT */}
      {page === "impact" && (
        <main className="page">
          <div className="page-header">
            <span>OUR PURPOSE</span>
            <h1>Every entry can make a difference.</h1>
            <p>
              Digital Heroes is built around community,
              transparency and positive impact.
            </p>
          </div>

          <div className="impact-grid">
            <div className="impact-card">
              <b>01</b>
              <h2>Community</h2>
              <p>
                Supporting initiatives that create
                meaningful opportunities for communities.
              </p>
            </div>

            <div className="impact-card">
              <b>02</b>
              <h2>Transparency</h2>
              <p>
                Clear draw information and a simple
                participation experience.
              </p>
            </div>

            <div className="impact-card">
              <b>03</b>
              <h2>Purpose</h2>
              <p>
                Turning participation into something
                bigger than just winning.
              </p>
            </div>
          </div>
        </main>
      )}

      {/* LOGIN */}
      {page === "login" && (
        <main className="auth-page">
          <div className="auth-card">
            <div className="auth-logo">DH</div>

            <span className="tag">DIGITAL HEROES</span>

            <h1>Welcome back.</h1>

            <p>
              Login to enter draws and manage your
              participation.
            </p>

            <form onSubmit={login}>
              <label>Email</label>
              <input
                type="email"
                value={loginData.email}
                onChange={(e) =>
                  setLoginData({
                    ...loginData,
                    email: e.target.value,
                  })
                }
                placeholder="you@example.com"
                required
              />

              <label>Password</label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) =>
                  setLoginData({
                    ...loginData,
                    password: e.target.value,
                  })
                }
                placeholder="••••••••"
                required
              />

              <button className="primary full">
                Login →
              </button>
            </form>

            {loginMessage && (
              <div className="message">
                {loginMessage}
              </div>
            )}
          </div>
        </main>
      )}

      {/* FOOTER */}
      <footer>
        <div>
          <strong>DH Digital Heroes</strong>
          <p>Make a difference. Play with purpose.</p>
        </div>

        <div className="footer-links">
          <button onClick={() => navigate("home")}>
            Home
          </button>
          <button onClick={() => navigate("draws")}>
            Draws
          </button>
          <button onClick={() => navigate("impact")}>
            Impact
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
