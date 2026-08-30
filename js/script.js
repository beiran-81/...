const video = document.getElementById("camera");

const overlayContainer = document.getElementById("overlayContainer");

const overlayImage = document.getElementById("overlayImage");

const startScreen = document.getElementById("startScreen");

const controls = document.getElementById("controls");

const startCameraBtn = document.getElementById("startCameraBtn");

const imageInput = document.getElementById("imageInput");

const opacitySlider = document.getElementById("opacitySlider");

const scaleSlider = document.getElementById("scaleSlider");

const lockBtn = document.getElementById("lockBtn");

const resetBtn = document.getElementById("resetBtn");

const fullscreenBtn = document.getElementById("fullscreenBtn");

let stream = null;

let x = 0;
let y = 0;

let scale = 1;

let locked = false;

let isDragging = false;

let startX = 0;
let startY = 0;

let initialX = 0;
let initialY = 0;

/* -----------------------------
   CAMERA
----------------------------- */

async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: {
          ideal: "environment",
        },
        width: {
          ideal: 1920,
        },
        height: {
          ideal: 1080,
        },
      },

      audio: false,
    });

    video.srcObject = stream;

    startScreen.classList.add("hidden");

    controls.classList.remove("hidden");
  } catch (error) {
    console.error(error);

    alert(
      "دسترسی به دوربین داده نشد.\n\n" +
        "لطفاً اجازه دسترسی به دوربین را فعال کن.",
    );
  }
}

/* -----------------------------
   IMAGE
----------------------------- */

imageInput.addEventListener("change", function () {
  const file = this.files[0];

  if (!file) return;

  const imageURL = URL.createObjectURL(file);

  overlayImage.src = imageURL;

  overlayImage.style.display = "block";

  resetPosition();
});

/* -----------------------------
   OPACITY
----------------------------- */

opacitySlider.addEventListener("input", function () {
  overlayImage.style.opacity = this.value;
});

/* -----------------------------
   SCALE
----------------------------- */

scaleSlider.addEventListener("input", function () {
  scale = Number(this.value);

  updateTransform();
});

/* -----------------------------
   MOVE IMAGE
----------------------------- */

overlayContainer.addEventListener("pointerdown", startDrag);

window.addEventListener("pointermove", drag);

window.addEventListener("pointerup", endDrag);

function startDrag(event) {
  if (locked) return;

  isDragging = true;

  startX = event.clientX;
  startY = event.clientY;

  initialX = x;
  initialY = y;

  overlayContainer.setPointerCapture?.(event.pointerId);
}

function drag(event) {
  if (!isDragging || locked) return;

  const dx = event.clientX - startX;
  const dy = event.clientY - startY;

  x = initialX + dx;
  y = initialY + dy;

  updateTransform();
}

function endDrag() {
  isDragging = false;
}

/* -----------------------------
   TRANSFORM
----------------------------- */

function updateTransform() {
  overlayContainer.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))
         scale(${scale})`;
}

/* -----------------------------
   RESET
----------------------------- */

function resetPosition() {
  x = 0;
  y = 0;

  scale = 1;

  opacitySlider.value = 0.5;

  scaleSlider.value = 1;

  overlayImage.style.opacity = 0.5;

  updateTransform();
}

/* -----------------------------
   LOCK
----------------------------- */

lockBtn.addEventListener("click", function () {
  locked = !locked;

  if (locked) {
    lockBtn.textContent = "🔒 باز کردن";

    document.body.classList.add("locked");
  } else {
    lockBtn.textContent = "🔓 قفل";

    document.body.classList.remove("locked");
  }
});

/* -----------------------------
   RESET BUTTON
----------------------------- */

resetBtn.addEventListener("click", function () {
  resetPosition();
});

/* -----------------------------
   FULLSCREEN
----------------------------- */

fullscreenBtn.addEventListener("click", async function () {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.log(error);
  }
});

/* -----------------------------
   START
----------------------------- */

startCameraBtn.addEventListener("click", startCamera);

/* -----------------------------
   CLEANUP
----------------------------- */

window.addEventListener("beforeunload", function () {
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
  }
});
