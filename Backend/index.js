const express = require("express");
const connectDB = require("./Config/dbConnection");
const app = express();
const cors = require('cors');
const PORT = process.env.PORT || 3000;


app.use(cors())
app.use(express.json());
app.use(express.urlencoded({extended : true }));

app.get("/health", (req, res) => {
    res.status(200).json({ message: "Server is running" });
});

app.use("/api/notes", require("./routes/notes.routes"));

app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ message: "An unexpected server error occurred" });
});

function startServer() {
    connectDB()
      .then(() => {
        app.listen(PORT, () => {
          console.log(`Server is running on port ${PORT}`);
        });
      })
      .catch((error) => {
        console.error("Database connection failed:", error.message);
        process.exit(1);
      });
}

startServer();
