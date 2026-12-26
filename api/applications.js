
const GAS_URL = "https://script.google.com/macros/s/AKfycbw_p-4UQLs6y9bH-CvPr8E4PR7aZq3bazH7aQQYU11j2SkyByg2yjenm-eZE1HSAeao-w/exec";

module.exports = async (req, res) => {
  try {
    if (req.method !== "GET" && req.method !== "POST") {
      return res.status(405).json({
        success: false,
        message: "Method not allowed"
      });
    }

    let response;

    if (req.method === "GET") {
      const url = new URL(GAS_URL);
      url.searchParams.set(
        "action",
        req.query.action || "list"
      );

      response = await fetch(url.toString(), {
        method: "GET",
        redirect: "follow"
      });
    } else {
      const body = typeof req.body === "string"
        ? req.body
        : JSON.stringify(req.body || {});

      response = await fetch(GAS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body,
        redirect: "follow"
      });
    }

    const result = await response.text();

    res.setHeader("Cache-Control", "no-store");

    try {
      return res.status(response.ok ? 200 : response.status)
        .json(JSON.parse(result));
    } catch {
      return res.status(response.ok ? 200 : response.status)
        .send(result);
    }

  } catch (error) {
    console.error("Google Apps Script proxy error:", error);

    return res.status(500).json({
      success: false,
      message: "Vercel could not connect to Google Apps Script.",
      error: error.message
    });
  }
};
