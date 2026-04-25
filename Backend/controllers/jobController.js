import db from "../config/db.js";

// CREATE
export const createJob = async (req, res) => {
    try {
        const { company, role, status, applyDate, notes, jobLink } = req.body;

        if (!company || !role || !status || !applyDate) {
            return res.status(400).send("Required fields missing");
        }

        const job = await db.query(
            `INSERT INTO jobs (company, role, status, applied_date, notes, job_link)
             VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
            [company, role, status, applyDate, notes, jobLink]
        );

        // If coming from browser (EJS form)
        if (req.headers.accept && req.headers.accept.includes("text/html")) {
            // return res.redirect("/");
            return res.redirect("/?msg=Job added");
        }

        return res.status(201).json({
            message: "Job created",
            result: job.rows[0]
        });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// GET (with filtering + EJS render)
export const getJobs = async (req, res) => {
    try {
        const { status, company, msg } = req.query;

        let query = "SELECT * FROM jobs WHERE 1=1";
        let values = [];

        if (status) {
            values.push(status);
            query += ` AND status = $${values.length}`;
        }

        if (company) {
            values.push(company);
            query += ` AND company ILIKE $${values.length}`;
        }

        const jobs = await db.query(query, values);

        // If browser → render UI
        if (req.headers.accept && req.headers.accept.includes("text/html")) {
            return res.render("index", {
                jobs: jobs.rows,
                message: msg
            });
        }

        // API response
        return res.json({
            message: "Filtered jobs",
            total: jobs.rowCount,
            result: jobs.rows
        });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// UPDATE (supports both full + status-only)
export const updateJob = async (req, res) => {
    try {
        const { id } = req.params;
        const { company, role, status, applyDate, notes, jobLink } = req.body;

        const check = await db.query("SELECT * FROM jobs WHERE id = $1", [id]);
        if (check.rows.length === 0) {
            return res.status(404).send("No job found");
        }

        let result;

        // If only status is sent (EJS form)
        if (status && !company) {
            result = await db.query(
                `UPDATE jobs SET status=$1 WHERE id=$2 RETURNING *`,
                [status, id]
            );
        } else {
            // Full update (API)
            if (!company || !role || !status || !applyDate) {
                return res.status(400).send("Required fields missing");
            }

            result = await db.query(
                `UPDATE jobs 
                 SET company=$1, role=$2, status=$3, applied_date=$4, notes=$5, job_link=$6
                 WHERE id=$7 RETURNING *`,
                [company, role, status, applyDate, notes, jobLink, id]
            );
        }

        // If browser → redirect
        if (req.headers.accept && req.headers.accept.includes("text/html")) {
            return res.redirect("/?msg=Job updated");
        }

        return res.json({
            message: "Job updated",
            job: result.rows[0]
        });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// DELETE
export const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;

        const check = await db.query("SELECT * FROM jobs WHERE id = $1", [id]);
        if (check.rows.length === 0) {
            return res.status(404).send("No job found");
        }

        await db.query("DELETE FROM jobs WHERE id = $1", [id]);

        // Browser → redirect
        if (req.headers.accept && req.headers.accept.includes("text/html")) {
            return res.redirect("/?msg=Job deleted");
        }

        return res.json({ message: "Job deleted" });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// STATS
export const getStats = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                COUNT(*) AS total,
                COUNT(*) FILTER (WHERE status = 'applied') AS applied,
                COUNT(*) FILTER (WHERE status = 'interview') AS interview,
                COUNT(*) FILTER (WHERE status = 'offer') AS offer,
                COUNT(*) FILTER (WHERE status = 'rejected') AS rejected
            FROM jobs
        `);

        const stats = result.rows[0];

        return res.json({
            total: Number(stats.total),
            applied: Number(stats.applied),
            interview: Number(stats.interview),
            offer: Number(stats.offer),
            rejected: Number(stats.rejected)
        });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};