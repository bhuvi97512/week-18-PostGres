import { Client } from "pg";
import express from "express";


const app = express();
app.use(express.json());

const pgClient = new Client("postgresql://neondb_owner:npg_s8gtdiS0ZnDk@ep-polished-shape-beqx2xrb-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require");

pgClient.connect();

// const pgClient = new Client({
//     user: "neondb_owner",
//     password: "weWg5ki2xiyB",
//     port: 5432,
//     host: "ep-polished-shape-beqx2xrb-pooler.c-9.us-east-2.aws.neon.tech",
//     database: "neondb",
  //  ssl: true
// })

// async function main() {
//     await pgClient.connect();
//     const response = await pgClient.query("UPDATE users SET username = 'Bhuvi' WHERE id = 2 ");
//     console.log(response.rows);

// }
// main();

app.post("/signup",  async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
    const email = req.body.email;

    const pincode = req.body.pincode;
    const street = req.body.street;
    const country = req.body.country;
    const city = req.body.city;
    try {
    
    // const insertQuery = `INSERT INTO users (username, email, password) VALUES ('${username}', '${email}', '${password}');`

    // To solve the SQL INJECTION 
        const insertQuery = `INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id;`
        const addressInsertQuery = `INSERT INTO addresses (city, street, country, pincode, user_id) VALUES ($1, $2, $3, $4, $5);`
        
        await pgClient.query("BEGIN;");

        const response = await pgClient.query(insertQuery, [username, email, password]);
        const userId = response.rows[0].id;

        // await new Promise(x => setTimeout (x,10000));
        
        const addressQueryResponse = await pgClient.query(addressInsertQuery,[city, street, country, pincode, userId]);
        
        pgClient.query("COMMIT;");
        

        
        res.json({
            message: "You have signed up"
        })

    } catch (e) {
        console.log(e);
        res.json({
            message: "Error while signing up"
        })
    }
})

// bad approch sending 2 separate queries 
app.get("/metadata", async (req, res) => {
    const id = req.query.id;

    const query1 = `SELECT username,email,id FROM users WHERE id=$1`;
    const response1 =  await pgClient.query(query1, [id]);

    const query2 = `SELECT * FROM addresses WHERE user_id=$1`;
    const response2 = await pgClient.query(query2, [id]);

    res.json({
        user: response1.rows[0],
        address: response2.rows
    })
})

//Good approach sending Single query using JOINS  it is expensive ( n x m)

app.get("/better-metadata",  async (req, res ) => {
    const id = req.query.id;
    const query = `SELECT users.id, users.username, users.email, addresses.city, addresses.country, addresses.street, addresses.pincode 
    FROM users LEFT JOIN addresses ON users.id = addresses.user_id
    WHERE users.id = $1;`

    const response = await pgClient.query(query, [id]);
    res.json({
        response: response.rows
    })
})

app.listen(3000);


/*
//SQL INJECTION

INSERT INTO users (username, email, password) VALUES ('Mayankk1132123332', 'mayankk32233@gmail.com', 'hello123' );   
DELETE  FROM users;  
INSERT INTO users (username, password, email) VALUES ('12341234', '123123', '123123');
*/