const canvas = document.getElementById("visualizer");
const ctx = canvas.getContext("2d");
const btn = document.getElementById("startBtn");
const statusText = document.getElementById("status");
const transcription = document.getElementById("transcription");

const SIZE = 320;
canvas.width = SIZE;
canvas.height = SIZE;

let analyser, dataArray;
let socket;
let started = false;

btn.onclick = async () => {
  if (started) return;
  started = true;
  btn.disabled = true;
  statusText.textContent = "Microphone active";

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const audioCtx = new AudioContext();
  const source = audioCtx.createMediaStreamSource(stream);

  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 512;
  source.connect(analyser);

  dataArray = new Uint8Array(analyser.frequencyBinCount);

  socket = new WebSocket("ws://localhost:8080/ws/audio");
  socket.onmessage = (e) => {
    transcription.textContent += "\n" + e.data;
  };

  draw();
};

function draw() {
  requestAnimationFrame(draw);
  analyser.getByteFrequencyData(dataArray);

  ctx.clearRect(0, 0, SIZE, SIZE);

  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const baseRadius = 100;

  dataArray.forEach((v, i) => {
    const angle = (i / dataArray.length) * Math.PI * 2;
    const barLength = v * 0.55;

    const x1 = cx + baseRadius * Math.cos(angle);
    const y1 = cy + baseRadius * Math.sin(angle);
    const x2 = cx + (baseRadius + barLength) * Math.cos(angle);
    const y2 = cy + (baseRadius + barLength) * Math.sin(angle);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = `hsl(${i * 1.5}, 90%, 60%)`;
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}
