import express, {
  type Application,
  type Request,
  type Response,
} from "express";

import { Pool } from "pg";
import config from "./config";

const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true })); // for using url extended data

const pool = new Pool({
  connectionString: config.connection_string,
});

// console.log(pool);

const initDB = async () => {
  try {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(255),
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        age INT,
        is_Active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        );
        `);
    console.log("Database connected!!");
  } catch (error) {
    console.log(error);
  }
};

initDB();

/*
# Postgres — your database connection
DATABASE_URL="postgresql://neondb_owner:npg_EoP4neq8kxhb@ep-little-leaf-biaon140.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
DATABASE_URL_POOLED="postgresql://neondb_owner:npg_EoP4neq8kxhb@ep-little-leaf-biaon140-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
*/
app.get("/", (req: Request, res: Response) => {
  //   res.send("This is a root route");
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "PH",
  });
});

app.post("/api/v1/users", async (req: Request, res: Response) => {
  try {
    const { name, email, password, age } = req.body;

    const result = await pool.query(
      `
    INSERT INTO users (name,email,password,age) VALUES ($1,$2,$3,$4) RETURNING *
    `,
      [name, email, password, age],
    );
    console.log(result);
    res.status(201).json({
      success: true,
      message: "User created !!",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      data: error,
    });
  }
});

app.get("/api/v1/users", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
        SELECT  * from users
        `);
    res.status(200).json({
      success: true,
      message: "User info retrived !!",
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      data: error,
    });
  }
});

//get single
app.get("/api/v1/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `
        SELECT * from users WHERE id=$1
        `,
      [id],
    );
    console.log(result);
    res.status(200).json({
      success: true,
      message: "User info retrived !!",
      data: result.rows[0], // for single
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      data: error,
    });
  }
});

//update single
app.put("/api/v1/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, password, age, is_Active } = req.body;

    const result = await pool.query(
      `
        UPDATE users 
        SET 
        name = COALESCE($1,name),
        password = COALESCE($2,password),
        age = COALESCE($3,age),
        is_Active = COALESCE($4,is_Active),
        updated_at =NOW()
        WHERE id=$5 RETURNING *
        `,
      [name ?? null, password ?? null, age ?? null, is_Active ?? null, id],
    );
    console.log(result);
    res.status(200).json({
      success: true,
      message: "User info updated !!",
      data: result.rows[0], // for single
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      data: error,
    });
  }
});

//delete single
app.delete("/api/v1/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `
        DELETE FROM users WHERE id=$1
        `,
      [id],
    );
    console.log(result);
    //? important
    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "User not found !!",
      });
    }

    res.status(200).json({
      success: true,
      message: "User deleted !!",
      //   data: result.rows[0], // for single
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      data: error,
    });
  }
});

app.listen(config.port, () => {
  console.log(`Express server is running on ${config.port}`);
});
