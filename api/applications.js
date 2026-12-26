
const GAS_URL = "https://script.google.com/macros/s/AKfycbyN3uNLMVa0h8TMQwjMNlmgF1hgwJ4-Wg7MWsV47pxDFJkkbTn6AynwzSLU9O5N2PFu0A/exec";

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    let url = GAS_URL;
    const options = {
      method: req.method,
      redirect: "follow"
    };

    if (req.method === "GET") {
      const endpoint = new URL(GAS_URL);
      endpoint.searchParams.set("action", req.query.action || "list");
      url = endpoint.toString();
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string"
        ? req.body
        : JSON.stringify(req.body || {});

      options.headers = {
        "Content-Type": "text/plain;charset=utf-8"
      };
      options.body = body;
    }

    const response = await fetch(url, options);
    const result = await response.text();

    let data;

    try {
      data = JSON.parse(result);
    } catch {
      return res.status(502).json({
        success: false,
        message: "Google Apps Script returned an invalid response.",
        response: result
      });
    }

    return res.status(response.ok ? 200 : response.status).json(data);

  } catch (error) {
    console.error("VEXORA API ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Vercel could not connect to Google Apps Script.",
      error: error.message
    });
  }
};
