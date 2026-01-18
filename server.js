const express = require("express");
const fetch = require("node-fetch");
const bodyParser = require("body-parser");

const CLIENT_ID = "1462445076428095689";
const CLIENT_SECRET = "PdQ2As5Dc7rRFNSysoK85rxSCDSBhpJH";
const REDIRECT_URI = "https://aditshiv.github.io/stateview-supervisor-app/#/callback";

const app = express();
app.use(bodyParser.json());

app.post("/auth/discord", async (req, res) => {
  const code = req.body.code;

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

    // Fetch user info
    const userResponse = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const userData = await userResponse.json();

    res.json(userData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Discord OAuth failed" });
  }
});

app.listen(3001, () => console.log("Backend running on http://localhost:3001"));
