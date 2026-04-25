import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config();

const db = new pg.Client({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_port,
    ssl: {
        rejectUnauthorized: false
    }
})

db.connect()
    .then(() => console.log("connected with postgres"))
    .catch((err) => console.log("error connecting with postgres", err))

export default db;
