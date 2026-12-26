
const GAS_URL = "https://script.google.com/macros/s/AKfycbzs6Lk9XKlSUWFDKyU3nb-SACX6Qgeiv-BLt8iKZNuL9dUthyYzJiVx5lz7PaOKL9VE2w/exec";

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
      url.searchParams.set("action", req.query?.action || "list");
    }

    const options = {
      method: req.method,
      redirect: "follow",
      headers: {
        Accept: "applications/json"
      }
    };

    if (req.method === "POST") {
      options.headers["Content-Type"] = "text/plain;charset=utf-8";
      options.body = typeof req.body === "string"
        ? req.body
        : JSON.stringify(req.body || {});
    }

    const response = await fetch(url.toString(), options);

    if (response.status >= 300 && response.status < 400) {
      return res.status(502).json({
        success: false,
        message: "Google Apps Script redirected the Vercel request.",
        redirectStatus: response.status,
        redirectLocation: response.headers.get("location")
      });
    }

    const result = await response.text();

    let data;

    try {
      data = JSON.parse(result);
    } catch {
      return res.status(502).json({
        success: false,
        message: "Google Apps Script returned invalid JSON.",
        httpStatus: response.status,
        contentType: response.headers.get("content-type"),
        response: result.slice(0, 1000)
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Vercel connection error.",
      error: error.message
    });
  }
};
