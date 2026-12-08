
const express = require("express");
const cors = require("cors");
const { chromium } = require("playwright");
const AxeBuilder = require("@axe-core/playwright").default;

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json({
    limit: "10kb"
}));

app.get("/", (req, res) =>
{
    res.send("AccessScan Backend is running!");
});

app.post("/api/scan", async (req, res) =>
{
    const { url } = req.body;

    if (!url)
    {
        return res.status(400).json({
            error: "Please provide a website URL"
        });
    }

    let browser;

    try
    {
        const parsedUrl = new URL(url);

        if (!["http:", "https:"].includes(parsedUrl.protocol))
        {
            return res.status(400).json({
                error: "Only HTTP and HTTPS URLs are allowed"
            });
        }

        if (
            parsedUrl.hostname === "localhost" ||
            parsedUrl.hostname.endsWith(".local") ||
            parsedUrl.hostname === "127.0.0.1"
        )
        {
            return res.status(400).json({
                error: "Local URLs cannot be scanned"
            });
        }

        browser = await chromium.launch({
            headless: true
        });

        // Create browser context
        const context = await browser.newContext();

        // Create page inside context
        const page = await context.newPage();

        // Open website
        await page.goto(url, {
            waitUntil: "domcontentloaded",
            timeout: 60000
        });

        // Run accessibility analysis
        const results = await new AxeBuilder({
            page
        }).analyze();

        // Extract violations
        const violations = results.violations.map(issue => ({
            id: issue.id,
            impact: issue.impact,
            description: issue.description,
            help: issue.help,
            helpUrl: issue.helpUrl,
            elementsAffected: issue.nodes.length
        }));

        // Send results
        res.json({
            success: true,
            url,
            totalIssues: violations.length,
            violations
        });
    }
   catch (error)
{
    console.error("Scan Error:", error);

    let errorMessage = "Unable to scan this website. Please try again.";

    if (error.name === "TimeoutError" || error.message.includes("Timeout")) {
        errorMessage = "The website took too long to load. Please try again later.";
    }
    else if (error.message.includes("net::ERR")) {
        errorMessage = "Unable to reach this website. Please check the URL or your internet connection.";
    }
    else if (error.message.includes("Navigation")) {
        errorMessage = "This website could not be opened by the scanner.";
    }

    res.status(500).json({
        success: false,
        error: errorMessage
    });
}
    finally
    {
        if (browser)
        {
            await browser.close();
        }
    }
});

app.listen(5000, () =>
{
    console.log("AccessScan Backend running on http://localhost:5000");
});
