const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const db = new sqlite3.Database("./orcican.db");

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

db.run(`
CREATE TABLE IF NOT EXISTS apps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    developer TEXT UNIQUE,
    name TEXT,
    category TEXT,
    description TEXT,
    html TEXT,
    likes INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    created DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.get("/api/apps", (req, res) => {
    db.all("SELECT * FROM apps ORDER BY created DESC", (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
});

app.post("/api/apps", (req, res) => {

    const {
        developer,
        name,
        category,
        description,
        html
    } = req.body;

    db.run(
        `INSERT INTO apps
        (developer,name,category,description,html)
        VALUES (?,?,?,?,?)`,
        [developer, name, category, description, html],
        function(err){

            if(err)
                return res.status(400).json({
                    error:"Developer name already exists."
                });

            res.json({
                success:true,
                id:this.lastID
            });

        });

});

const PORT = process.env.PORT || 3000;

app.listen(PORT,()=>{
    console.log("Orcican running on port",PORT);
});
