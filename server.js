const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();

app.use(express.json()); // to read JSON body

// CORS setup (for frontend connection)
const cors = require("cors");
app.use(cors());

// File path for storing posts
const filePath = path.join(__dirname, "data", "posts.json");

// ------------------ ROUTES ------------------

// 1️⃣ Create Post (POST)
app.post("/api/posts", (req, res) => {
  const { content, author, tags } = req.body;

  // Validation
  if (!content || !author) {
    return res.status(400).json({ error: "Content and author are required" });
  }
  if (content.length < 1 || content.length > 280) {
    return res.status(400).json({ error: "Content must be 1-280 characters" });
  }
  if (tags && (!Array.isArray(tags) || tags.length > 5)) {
    return res.status(400).json({ error: "Tags must be an array with max 5" });
  }

  // New post object
  const newPost = {
    postId: Date.now(),
    content,
    author,
    tags: tags || [],
    createdAt: new Date().toISOString(),
    likes: 0,
    status: "published",
  };

  // Read existing posts
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) return res.status(500).json({ error: "Error reading posts" });

    let posts = [];
    try {
      posts = JSON.parse(data);
    } catch {
      return res.status(500).json({ error: "Invalid posts data" });
    }

    // Add new post
    posts.push(newPost);

    // Save back to file
    fs.writeFile(filePath, JSON.stringify(posts, null, 2), (err) => {
      if (err) return res.status(500).json({ error: "Error saving post" });

      res.status(201).json({ message: "Post created", post: newPost });
    });
  });
});

// 2️⃣ Get All Posts (GET)
app.get("/api/posts", (req, res) => {
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) return res.status(500).json({ error: "Error reading posts file" });

    let posts = [];
    try {
      posts = JSON.parse(data);
    } catch {
      return res.status(500).json({ error: "Corrupted posts data" });
    }

    // Sort newest first
    posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(posts);
  });
});

// ------------------ START SERVER ------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
