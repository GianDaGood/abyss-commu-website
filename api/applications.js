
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
    const url = new URL(GAS_URL);

    if (req.method === "GET") {
      url.searchParams.set(
        "action",
        req.query?.action || "list"
      );
    }

    const options = {
      method: req.method,
      redirect: "follow",
      headers: {
        "Accept": "application/json"
      }
    };

    if (req.method === "POST") {
      options.headers["Content-Type"] =
        "text/plain;charset=utf-8";

      options.body = typeof req.body === "string"
        ? req.body
        : JSON.stringify(req.body || {});
    }

    const response = await fetch(url.toString(), options);
    const result = await response.text();

    let data;

    try {
      data = JSON.parse(result);
    } catch (error) {
      console.error("GAS INVALID RESPONSE:", result);

      return res.status(502).json({
        success: false,
        message: "Google Apps Script returned invalid JSON.",
        httpStatus: response.status,
        contentType: response.headers.get("content-type"),
        finalUrl: response.url,
        response: result.slice(0, 1500)
      });
    }

    return res.status(response.ok ? 200 : response.status).json(data);

  } catch (error) {
    console.error("VEXORA API ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Could not connect to Google Apps Script.",
      error: error.message
    });
  }
};
