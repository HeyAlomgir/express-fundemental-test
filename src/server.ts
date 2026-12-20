import express, { type Request, type Response } from "express";
import { Pool } from "pg";
const app: express.Application = express();
const PORT = 5000;
const cors = require("cors");
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.text());

const pool = new Pool({
    connectionString: "postgresql://neondb_owner:npg_utlpNd4LKJi0@ep-aged-wave-bisgiewm.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=false&channel_binding=require"
})


const initDB = async () => {
    try {
        await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(255),
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        age INT,
        is_Active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        );
        `);
        console.log("Database initialized successfully");
    } catch (err) {
        console.log(err);
    }


}

initDB();

app.get("/", (req: express.Request, res: express.Response) => {
    // res.send("Hello World");
    res.status(200).json({
        success: true,
        message: "Hello world This is root route",
        author: "Alomgir Hossain",
    });
})



// POST API ADD users

app.post("/api/v1/users", async (req: Request, res: Response) => {
    try {
        const { name, email, password, age } = req.body;
        const result = await pool.query(`
            INSERT INTO users(name,email,password,age)
            VALUES($1,$2,$3,$4) RETURNING *
        `, [name, email, password, age]);

        res.status(201).json({
            success: true,
            message: "User created successfully!!",
            data: result.rows[0]
        })




    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error,
        })
    }

})



// GET All USEER

app.get("/api/v1/users", async (req: Request, res: Response) => {
    try {

        const result = await pool.query(`
                SELECT  * FROM users
            `);
        res.status(200).json({
            success: true,
            message: "User retrive successflly!!",
            data: result.rows
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error,
        })
    }
})


// GET BY SINGLE USER

app.get("/api/v1/users/:id", async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const result = await pool.query(`
            SELECT * FROM users WHERE id =$1
        `, [id]);

        res.status(200).json({
            success: true,
            message: "User retrieved successfully!!!",
            data: result.rows[0]
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error
        })
    }


})


// UPDATED USERS

app.put("/api/v1/users/:id", async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, email, password, age, is_Active } = req.body;

        const result = await pool.query(`
            UPDATE users
            SET
                name = COALESCE($1, name),
                email = COALESCE($2, email),
                password = COALESCE($3, password),
                age = COALESCE($4, age),
                is_active = COALESCE($5, is_active),
                updated_at = NOW()

            WHERE id = $6  RETURNING *
        `, [name, email,  password,age, is_Active,id]);

        res.status(200).json({
            success:true,
            message:"user updated successfully!!",
            data:result.rows[0]
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error,
        })
    }
})


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})