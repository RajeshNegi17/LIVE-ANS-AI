export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") return res.status(200).end();
  
  try {
    const response = await fetch(
      "https://sxj2mb9b91.execute-api.ap-south-1.amazonaws.com/prod/trigger",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: req.body?.session_id || "default" }),
      }
    );
    const data = await response.json();
    return res.status(200).json(data);
  } catch (err) {
    console.error("Trigger error:", err.message);
    return res.status(500).json({ error: err.message });
  }
}