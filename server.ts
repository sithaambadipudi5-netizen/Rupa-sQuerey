import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Server-Side Gemini AI initialization
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } catch (err) {
      console.warn("Failed to initialize Gemini AI Client:", err);
    }
  }
  return aiClient;
}

// Serve sql-wasm.wasm locally with proper MIME type
app.get(["/sql-wasm.wasm", "/assets/sql-wasm.wasm"], (_req, res) => {
  const localPublicWasm = path.join(process.cwd(), "public", "sql-wasm.wasm");
  const nodeModulesWasm = path.join(process.cwd(), "node_modules", "sql.js", "dist", "sql-wasm.wasm");
  
  res.type("application/wasm");
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  
  res.sendFile(localPublicWasm, (err) => {
    if (err) {
      res.sendFile(nodeModulesWasm, (err2) => {
        if (err2) {
          console.warn("Could not find local sql-wasm.wasm:", err2);
          res.status(404).send("WASM file not found");
        }
      });
    }
  });
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    app: "RUPA's Query",
    author: "Ambadipudi Rupavani",
    timestamp: new Date().toISOString(),
    aiAvailable: !!process.env.GEMINI_API_KEY,
  });
});

// AI SQL Tutor Endpoints
app.post("/api/ai/tutor", async (req, res) => {
  try {
    const { prompt, mode = "general", context = {} } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getAiClient();
    if (!ai) {
      // Return smart structured fallback when API key is not configured
      return res.json({
        text: generateFallbackAiResponse(prompt, mode, context),
        source: "fallback",
        note: "Educational SQL Engine active.",
      });
    }

    let systemInstruction = `You are RUPA's Query AI SQL Tutor, an expert database and SQL instructor created for Ambadipudi Rupavani's SQL platform.
Your mission is to provide clear, practical, pedagogically sound, and friendly explanations.
Follow these rules:
1. Always format SQL queries in clean markdown \`\`\`sql blocks.
2. Highlight standard SQL best practices, performance implications, and readable styling.
3. Be encouraging, concise, and structured. Use bullet points or step-by-step breakdowns when explaining queries.
4. If reviewing a student's query, point out syntactic errors, logic issues, edge-case behavior (like NULL handling or duplicates), and offer an optimized version.
5. If giving a hint, DO NOT give away the complete solution query immediately; guide the student towards formulating it.`;

    if (mode === "explain") {
      systemInstruction += "\nMode: EXPLAIN CONCEPT. Break down the concept with intuitive analogies, syntax rules, and a simple real-world example.";
    } else if (mode === "hint") {
      systemInstruction += "\nMode: HINT GENERATOR. Give a progressive, Socratic hint. Don't provide the complete query solution.";
    } else if (mode === "review") {
      systemInstruction += "\nMode: QUERY REVIEW. Review the user's SQL for syntax, logic, performance, and style.";
    } else if (mode === "debug") {
      systemInstruction += "\nMode: ERROR DEBUGGER. Explain why the SQL query produced the given error message and how to fix it.";
    } else if (mode === "interview") {
      systemInstruction += "\nMode: SQL MOCK INTERVIEWER. Evaluate the answer like a senior database engineer conducting a technical interview.";
    }

    let userContent = `Mode: ${mode}\n`;
    if (context.problemTitle) userContent += `Problem: ${context.problemTitle}\n`;
    if (context.schema) userContent += `Schema: ${JSON.stringify(context.schema)}\n`;
    if (context.userQuery) userContent += `User SQL Query:\n\`\`\`sql\n${context.userQuery}\n\`\`\`\n`;
    if (context.errorMessage) userContent += `Error: ${context.errorMessage}\n`;
    userContent += `\nUser Question/Prompt: ${prompt}`;

    // Resilient multi-model fallback chain to avoid 503 high-demand errors
    const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
    let responseText = "";
    let lastError = null;

    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: userContent,
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        });
        if (response && response.text) {
          responseText = response.text;
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${modelName} encountered error or high demand (503/429), trying next model...`);
      }
    }

    if (responseText) {
      return res.json({
        text: responseText,
        source: "gemini",
      });
    }

    // If all models encountered spikes or errors, fallback to offline pedagogical engine
    return res.json({
      text: generateFallbackAiResponse(prompt, mode, context),
      source: "fallback_on_demand",
      note: lastError?.message || "High demand on live AI models. Switched smoothly to educational fallback.",
    });
  } catch (error: any) {
    console.warn("AI Tutor endpoint caught error:", error.message);
    return res.json({
      text: generateFallbackAiResponse(req.body?.prompt || "", req.body?.mode || "general", req.body?.context || {}),
      source: "fallback_on_error",
      note: "Offline guidance engine provided response.",
    });
  }
});

// Helper for offline / fallback guidance
function generateFallbackAiResponse(prompt: string, mode: string, context: any): string {
  const p = prompt.toLowerCase();
  
  if (mode === "review" && context.userQuery) {
    const q = context.userQuery.trim().toUpperCase();
    let tips = [];
    if (!q.includes("SELECT")) tips.push("Ensure your query begins with a valid `SELECT` clause.");
    if (!q.includes("FROM") && !q.startsWith("SELECT 1")) tips.push("Specify the target table using `FROM <table>`.");
    if (q.includes("SELECT *") && !q.includes("COUNT(*)")) tips.push("In production, prefer selecting explicit column names instead of `SELECT *` for better network and memory efficiency.");
    if (q.includes("WHERE") && q.includes("NULL")) {
      if (q.includes("= NULL") || q.includes("!= NULL")) {
        tips.push("⚠️ Use `IS NULL` or `IS NOT NULL` instead of `= NULL` or `!= NULL` because comparison operators evaluate to UNKNOWN with NULL in standard three-valued SQL logic.");
      }
    }
    if (q.includes("JOIN") && !q.includes(" ON ")) {
      tips.push("⚠️ Ensure your `JOIN` specifies an explicit join condition with `ON <table1.col> = <table2.col>` to avoid accidental Cartesian products.");
    }
    
    return `### 🔍 SQL Query Analysis
**Query evaluated:**
\`\`\`sql
${context.userQuery}
\`\`\`

**Assessment:**
${tips.length > 0 ? tips.map(t => `- ${t}`).join("\n") : "✓ Syntax structure looks clean and properly formatted according to ANSI SQL standards."}

**Key Best Practice:**
- Test with edge-case rows (empty tables, duplicate values, and NULL attributes).
- Use clear table aliases (e.g., \`e\` for \`employees\`, \`d\` for \`departments\`) when joining multiple relations.`;
  }

  if (mode === "hint") {
    return `### 💡 SQL Tutor Hint
- **Step 1:** Identify the primary tables involved and look at their primary/foreign key connections.
- **Step 2:** Decide what filtering condition belongs in \`WHERE\` (row level) versus \`HAVING\` (aggregated group level).
- **Step 3:** Break the query down: write the simple \`SELECT ... FROM ... WHERE ...\` first, then add sorting (\`ORDER BY\`) or groupings (\`GROUP BY\`) step-by-step.`;
  }

  if (mode === "debug") {
    return `### 🛠️ SQL Debugging Guide
**Error noticed:** ${context.errorMessage || "Syntax/Execution issue"}

**Common causes in SQL:**
1. **Misspelled Column/Table Name:** Check the Schema explorer to confirm exact column spelling.
2. **Missing Quotes on Strings:** Ensure text values are wrapped in single quotes: \`'Finance'\`, not \`"Finance"\` or \`Finance\`.
3. **GROUP BY Mismatch:** In SQL, any column in your \`SELECT\` that is NOT inside an aggregate function (like \`SUM()\` or \`COUNT()\`) MUST be present in your \`GROUP BY\` clause.
4. **Ambiguous Column Name:** If querying multiple joined tables with identical column names (e.g. \`id\` or \`dept_id\`), prefix the column with the table name: \`employees.dept_id\`.`;
  }

  if (p.includes("join")) {
    return `### 🔗 SQL JOINs Explained

In relational databases, JOINs combine columns from one or more tables based on a related column:

- **INNER JOIN**: Returns only matching rows from both tables.
- **LEFT JOIN**: Returns all rows from the left table, and matching rows from the right table (unmatched columns will be \`NULL\`).
- **RIGHT JOIN**: Returns all rows from the right table, and matching rows from the left table.
- **FULL OUTER JOIN**: Returns all rows when there is a match in either left or right table.
- **CROSS JOIN**: Produces the Cartesian product of both tables.

\`\`\`sql
-- Example: Get all employees with their department names
SELECT 
    e.employee_id,
    e.first_name,
    e.salary,
    d.department_name
FROM employees e
INNER JOIN departments d ON e.department_id = d.department_id;
\`\`\``;
  }

  return `### 🎓 SQL Tutor Response
SQL (Structured Query Language) is the standard declarative language for interacting with relational database management systems (RDBMS).

**Key SQL Clauses Order of Execution:**
1. \`FROM\` & \`JOIN\` (Gathers the tables and joins them)
2. \`WHERE\` (Filters individual rows)
3. \`GROUP BY\` (Groups rows into buckets)
4. \`HAVING\` (Filters aggregated groups)
5. \`SELECT\` (Picks columns and expressions)
6. \`DISTINCT\` (Removes duplicate result rows)
7. \`ORDER BY\` (Sorts the resulting dataset)
8. \`LIMIT\` / \`OFFSET\` (Restricts the number of output rows)

Feel free to write any query in the **SQL Playground** or ask me to explain specific concepts like Window Functions, CTEs, Transactions, or Normalization!`;
}

// Start Express Server with Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=========================================`);
    console.log(`🚀 RUPA's Query Platform is running!`);
    console.log(`🔗 Port: ${PORT} (0.0.0.0:${PORT})`);
    console.log(`👤 Author: Ambadipudi Rupavani`);
    console.log(`=========================================`);
  });
}

startServer();
