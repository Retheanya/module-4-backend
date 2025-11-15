const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const User = require("./model/User");
const Task = require("./model/Task");

const app = express();
app.use(cors());
app.use(express.json());

mongoose
  .connect("mongodb://127.0.0.1:27017/module-5", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("DB connected"))
  .catch((err) => console.log(err.message));

app.post("/register", async (req, res) => {
  try {
    const { eid, username, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      eid,
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();
    res.status(201).json({ message: "User registered successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid email" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(400).json({ message: "Invalid password" });

    res.json({
      message: "Login successful",
      eid: user.eid,
      username: user.username,
      email: user.email,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/tasks", async (req, res) => {
  try {
    const { eid, title, userEmail } = req.body;

    const task = new Task({
      eid,
      title,
      userEmail,
    });

    await task.save();
    res.status(201).json(task);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/view/:userEmail", async (req, res) => {
  try {
    const tasks = await Task.find({ userEmail: req.params.userEmail });
    res.json(tasks);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put("/update/:eid", async (req, res) => {
  try {
    const { title, userEmail } = req.body;

    const task = await Task.findOneAndUpdate(
      { eid: req.params.eid, userEmail },
      { title },
      { new: true }
    );

    res.json(task);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


app.delete("/delete/:eid/:userEmail", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      eid: req.params.eid,
      userEmail: req.params.userEmail,
    });

    res.json(task);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


app.listen(4000, () => console.log("Server running on port 4000"));
