import bcrypt from "bcryptjs";
import { pool } from "../../db";
import type { IUser } from "./user.interface";

const createUserIntoDB = async (payload: IUser) => {
  const { name, email, password, age } = payload;

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    INSERT INTO users (name,email,password,age) VALUES ($1,$2,$3,$4) RETURNING *
    `,
    [name, email, hashPassword, age],
  );
  // console.log(result);
  delete result.rows[0].password; // to hide password

  return result;
};
const getAllUsersFromDB = async () => {
  const result = await pool.query(`
        SELECT  * from users
        `);

  return result;
};
const getSingeUserFromDB = async (id: string) => {
  const result = await pool.query(
    `
        SELECT * from users WHERE id=$1
        `,
    [id],
  );
  return result;
};
const updateUserIntoDB = async (payload: any, id: string) => {
  const { name, password, age, is_Active } = payload;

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
  return result;
};
const deleteUserFromDB = async (id: string) => {
  const result = await pool.query(
    `
        DELETE FROM users WHERE id=$1
        `,
    [id],
  );
  return result;
};

export const userService = {
  createUserIntoDB,
  getAllUsersFromDB,
  getSingeUserFromDB,
  updateUserIntoDB,
  deleteUserFromDB,
};
