const AWS_BASE = "https://sxj2mb9b91.execute-api.ap-south-1.amazonaws.com/prod";

// Generate or get session ID
let SESSION_ID = localStorage.getItem("session_id");
if (!SESSION_ID) {
  SESSION_ID = Math.random().toString(36).substring(2, 10);
  localStorage.setItem("session_id", SESSION_ID);
}

// Show session ID on screen
document.getElementById("session-display").textContent = "Session ID: " + SESSION_ID;

// Start camera with back camera
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { exact: "environment" } }
    });
    document.getElementById("video").srcObject = stream;
    document.getElementById("status").textContent = "Camera ready. Polling for trigger...";
    pollForTrigger();
  } catch (err) {
    // fallback to any camera
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    document.getElementById("video").srcObject = stream;
    pollForTrigger();
  }
}

// Poll check-trigger every 2 seconds
async function pollForTrigger() {
  while (true) {
    try {
      const res = await fetch(AWS_BASE + "/check-trigger");
      const data = await res.json();
      if (data.trigger === "pending") {
        await captureAndSend();
      } else {
        document.getElementById("status").textContent = "Polling... waiting for trigger";
      }
    } catch (err) {
      document.getElementById("status").textContent = "Poll error: " + err.message;
    }
    await new Promise(r => setTimeout(r, 2000));
  }
}

// Capture frame and send to AWS
async function captureAndSend() {
  document.getElementById("status").textContent = "Trigger received! Capturing in 1s...";
  await new Promise(r => setTimeout(r, 1000));
  
  const video = document.getElementById("video");
  const canvas = document.getElementById("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0);
  const base64 = canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
  
  document.getElementById("status").textContent = "Sending to AWS...";
  
  try {
    // First clear the trigger
    await fetch(AWS_BASE + "/clear-trigger");
    
    // Then send image
    const res = await fetch(AWS_BASE + "/capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: base64, session_id: SESSION_ID })
    });
    const data = await res.json();
    document.getElementById("status").textContent = "Done! Check answers page";
    console.log("Capture response:", data);
  } catch (err) {
    document.getElementById("status").textContent = "Error: " + err.message;
  }
}

startCamera();