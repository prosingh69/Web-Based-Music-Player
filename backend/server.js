console.log("SERVER FILE RUNNING");
const express = require("express");
const cors = require("cors");
const path = require("path");

require("./db"); // DB connection
const Song = require("./song");

const app = express();
app.use(cors());

// serve songs folder
app.use("/songs", express.static(path.join(__dirname, "../songse")));

// API to get songs
app.get("/api/songs", async (req, res) => {
  try {
    console.log("📡 API called");

    const songs = await Song.find();

    const formatted = songs.map(song => ({
      ...song._doc,
      url: `http://localhost:3000/songs/${song.file}`
    }));

    res.json(formatted);
  } catch (error) {
    console.error("❌ API error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// start server
app.listen(3000, () => {
  console.log("🚀 Server running at http://localhost:3000");
});

app.get("/api/search", async (req, res) => {
  const query = req.query.q;

  if (!query) return res.json([]);

  const songs = await Song.find({
    $or: [
      { name: { $regex: query, $options: "i" } },
      { artist: { $regex: query, $options: "i" } }
    ]
  });

  const result = songs.map(song => ({
    ...song._doc,
    url: `http://localhost:3000/songs/${song.file}`
  }));

  res.json(result);
});