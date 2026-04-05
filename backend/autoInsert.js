require("./db");
const Song = require("./song");
const fs = require("fs");
const path = require("path");

async function autoInsertSongs() {
  try {
    console.log("🔄 Reading songs folder...");

    const songsFolder = path.join(__dirname, "../songse");
    const files = fs.readdirSync(songsFolder);

    const mp3Files = files.filter(file => file.endsWith(".mp3"));

    console.log(`🎵 Found ${mp3Files.length} songs`);

    await Song.deleteMany();

    const songsData = mp3Files.map(file => {
      const cleanName = file.replace(".mp3", "").toLowerCase();

      let parts = cleanName.split(" - ");

      // 🎯 CATEGORY LOGIC
      let categories = ["sad", "general", "chill", "romantic"];
      let category = categories[Math.floor(Math.random() * categories.length)];

      if (
        cleanName.includes("sad") ||
        cleanName.includes("alone") ||
        cleanName.includes("broken")
      ) {
        category = "sad";
      } else if (
        cleanName.includes("love") ||
        cleanName.includes("romantic")
      ) {
        category = "romantic";
      } else if (
        cleanName.includes("chill") ||
        cleanName.includes("lofi")
      ) {
        category = "chill";
      } else if (
        cleanName.includes("party") ||
        cleanName.includes("dance") ||
        cleanName.includes("dj")
      ) {
        category = "energy";
      }

      return {
        name: parts[0] || cleanName,
        artist: parts[1] || "Unknown",
        category: category,
        file: file
      };
    });

    await Song.insertMany(songsData);

    console.log("✅ All songs inserted with categories!");
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    process.exit();
  }
}

autoInsertSongs();