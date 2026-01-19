const express = require("express");
const fetch = require("node-fetch");
const bodyParser = require("body-parser");
const cors = require("cors");

const CLIENT_ID = "1462445076428095689";
const CLIENT_SECRET = "PdQ2As5Dc7rRFNSysoK85rxSCDSBhpJH"; // keep secret safe
const REDIRECT_URI = "https://aditshiv.github.io/stateview-supervisor-app/#/callback";

const app = express();
app.use(bodyParser.json());
app.use(cors()); // ✅ allow frontend (GitHub Pages) to call backend

app.post("/auth/discord", async (req, res) => {
  const code = req.body.code;
  if (!code) {
    return res.status(400).json({ error: "Missing code" });
  }

  try {
    // Exchange code for token
    const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: REDIRECT_URI,
        scope: "identify",
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenData.access_token) {
      console.error("Token exchange failed:", tokenData);
      return res.status(400).json({ error: "Failed to get access token", details: tokenData });
    }

    // Fetch user info
    const userResponse = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const userData = await userResponse.json();

    if (userData.id) {
      res.json(userData);
    } else {
      console.error("User fetch failed:", userData);
      res.status(400).json({ error: "Failed to fetch user", details: userData });
    }
  } catch (err) {
    console.error("OAuth error:", err);
    res.status(500).json({ error: "Discord OAuth failed" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
