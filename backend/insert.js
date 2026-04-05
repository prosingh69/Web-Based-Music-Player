require("./db");
const Song = require("./song");

async function insertSongs() {
  try {
    console.log("🔄 Inserting songs...");

    await Song.deleteMany(); // optional: clears old data

    await Song.insertMany([
      {
        name: "Kesariya",
        artist: "Arijit Singh",
        category: "romantic",
        file: "Kesariya.mp3"
      },
      {
        name: "Tum Hi Ho",
        artist: "Arijit Singh",
        category: "sad",
        file: "Tum Hi Ho.mp3"
      }
    ]);

    console.log("✅ Songs inserted successfully");
  } catch (error) {
    console.error("❌ Error inserting songs:", error);
  } finally {
    process.exit(); // 🔥 VERY IMPORTANT (forces exit after async)
  }
}

insertSongs();