const pool = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const register = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            branch,
            year
        } = req.body;

        // 1. Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        // 2. Check whether email already exists
        const existingUser = await pool.query(
            `
            SELECT id
            FROM users
            WHERE email = $1
            `,
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // 3. Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // 4. Store user in PostgreSQL
        const result = await pool.query(
            `
            INSERT INTO users
                (name, email, password_hash, branch, year)
            VALUES
                ($1, $2, $3, $4, $5)
            RETURNING
                id,
                name,
                email,
                role,
                bio,
                branch,
                year,
                created_at
            `,
            [
                name,
                email,
                passwordHash,
                branch || null,
                year || null
            ]
        );

        // 5. Send response
        res.status(201).json({
            success: true,
            message: "Registration successful",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};
// login verification
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // 2. Find user
        const result = await pool.query(
            `
            SELECT
                id,
                name,
                email,
                password_hash,
                role,
                bio,
                branch,
                year
            FROM users
            WHERE email = $1
            `,
            [email]
        );

        // 3. User doesn't exist
        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        // 4. Compare password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // 5. Create JWT
        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        // 6. Send response
        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            data: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                bio: user.bio,
                branch: user.branch,
                year: user.year
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};
module.exports = {
    register,
    login
};