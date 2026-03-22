const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static("public"));

/* ========== MONGODB ATLAS CONNECTION (Working Format) ========== */
mongoose.connect(
  "mongodb://Ruchithra7063:ruchithra777@ac-z3happr-shard-00-00.duvtoxy.mongodb.net:27017,ac-z3happr-shard-00-01.duvtoxy.mongodb.net:27017,ac-z3happr-shard-00-02.duvtoxy.mongodb.net:27017/hirehubDB?ssl=true&replicaSet=atlas-vub3vw-shard-0&authSource=admin&appName=JobPortalProjectCluster"
)
.then(() => console.log("✅ MongoDB Atlas Connected Successfully!"))
.catch((err) => console.log("❌ MongoDB Error:", err.message));

/* ========== MODELS ========== */

const User = mongoose.model("User", new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true },
  password:  { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}));

const Application = mongoose.model("Application", new mongoose.Schema({
  email:     { type: String, required: true, lowercase: true },
  jobTitle:  { type: String, required: true },
  company:   { type: String, required: true },
  location:  { type: String, required: true },
  appliedAt: { type: Date, default: Date.now }
}));

const SavedJob = mongoose.model("SavedJob", new mongoose.Schema({
  email:    { type: String, required: true, lowercase: true },
  jobTitle: { type: String, required: true },
  company:  { type: String, required: true },
  location: { type: String, required: true },
  savedAt:  { type: Date, default: Date.now }
}));

/* ========== AUTH ROUTES ========== */

// Register
app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists)
      return res.status(409).json({ message: "User already exists" });

    await new User({ name, email, password }).save();
    res.json({ message: "Registered Successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Login
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "All fields are required" });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)
      return res.status(404).json({ message: "User not found" });
    if (user.password !== password)
      return res.status(401).json({ message: "Wrong password" });

    res.json({ message: "Login Successful", user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ========== JOBS ROUTE ========== */

app.get("/jobs", (req, res) => {
  const companies = ["TCS", "Infosys", "Wipro", "HCL", "Accenture"];
  const roles = [
    "Frontend Developer", "Backend Developer", "Full Stack Developer",
    "Data Analyst", "DevOps Engineer", "React Developer",
    "Node.js Developer", "Python Developer"
  ];
  const locations = ["Hyderabad", "Bangalore", "Chennai", "Pune", "Mumbai", "Delhi"];

  const jobs = [];
  for (let i = 0; i < 30; i++) {
    jobs.push({
      title:    roles[Math.floor(Math.random() * roles.length)],
      company:  companies[Math.floor(Math.random() * companies.length)],
      location: locations[Math.floor(Math.random() * locations.length)],
      link:     "https://www.naukri.com"
    });
  }
  res.json(jobs);
});

/* ========== APPLY ROUTE ========== */

app.post("/apply", async (req, res) => {
  try {
    const { email, jobTitle, title, company, location } = req.body;
    const resolvedTitle = jobTitle || title;

    if (!email || !resolvedTitle || !company || !location)
      return res.status(400).json({ message: "Missing fields" });

    const exists = await Application.findOne({
      email: email.toLowerCase(), jobTitle: resolvedTitle, company
    });
    if (exists)
      return res.status(409).json({ message: "Already applied" });

    await new Application({ email, jobTitle: resolvedTitle, company, location }).save();
    res.json({ message: "Applied Successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ========== SAVE / UNSAVE ROUTES ========== */

app.post("/save", async (req, res) => {
  try {
    const { email, jobTitle, title, company, location } = req.body;
    const resolvedTitle = jobTitle || title;

    if (!email || !resolvedTitle || !company || !location)
      return res.status(400).json({ message: "Missing fields" });

    const exists = await SavedJob.findOne({
      email: email.toLowerCase(), jobTitle: resolvedTitle, company
    });
    if (exists)
      return res.status(409).json({ message: "Already saved" });

    await new SavedJob({ email, jobTitle: resolvedTitle, company, location }).save();
    res.json({ message: "Saved Successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/unsave", async (req, res) => {
  try {
    const { email, jobTitle, title, company } = req.body;
    const resolvedTitle = jobTitle || title;

    await SavedJob.deleteOne({
      email: email.toLowerCase(), jobTitle: resolvedTitle, company
    });
    res.json({ message: "Unsaved Successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ========== GET ROUTES ========== */

app.get("/saved/:email", async (req, res) => {
  try {
    const data = await SavedJob.find({ email: req.params.email.toLowerCase() }).sort({ savedAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/my-applications/:email", async (req, res) => {
  try {
    const data = await Application.find({ email: req.params.email.toLowerCase() }).sort({ appliedAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ========== START SERVER ========== */
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 HireHub Server running at http://localhost:${PORT}`);
});