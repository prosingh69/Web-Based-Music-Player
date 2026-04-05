const mongoose = require("mongoose");

console.log("🔄 Connecting to MongoDB...");

mongoose.connect("mongodb://sonuprajapati_db_user:raagvibe26apsiet@ac-kbjsqhd-shard-00-00.ktchfqr.mongodb.net:27017,ac-kbjsqhd-shard-00-01.ktchfqr.mongodb.net:27017,ac-kbjsqhd-shard-00-02.ktchfqr.mongodb.net:27017/?ssl=true&replicaSet=atlas-scdttr-shard-0&authSource=admin&appName=Raagvibe-cluster")
.then(() => {
  console.log("✅ MongoDB connected successfully");
})
.catch((err) => {
  console.log("❌ Connection error:", err);
});