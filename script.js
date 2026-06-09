const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const photoInput = document.getElementById("photoInput");
const frameSelect = document.getElementById("frameSelect");

canvas.width = 1080;
canvas.height = 1080;

let userPhoto = null;
let frame = new Image();

function loadFrame(src) {
  frame = new Image();

  frame.onload = () => {
    console.log("Frame loaded:", src);
    drawFinalImage();
  };

  frame.onerror = () => {
    console.error("Frame not loaded. Check path:", src);
  };

  frame.src = src;
}

// page load e first selected frame preview show korbe
loadFrame(frameSelect.value);

// dropdown change korle frame change hobe
frameSelect.addEventListener("change", () => {
  loadFrame(frameSelect.value);
});

// photo upload
photoInput.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = event => {
    userPhoto = new Image();

    userPhoto.onload = () => {
      drawFinalImage();

      if (typeof addTeamSupport === "function") {
        addTeamSupport();
      }
    };

    userPhoto.src = event.target.result;
  };

  reader.readAsDataURL(file);
});

function drawCoverImage(img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;

  let sx, sy, sw, sh;

  if (imgRatio > boxRatio) {
    sh = img.height;
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
    sy = 0;
  } else {
    sw = img.width;
    sh = img.width / boxRatio;
    sx = 0;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawFinalImage() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // white background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // user image first
  if (userPhoto) {
    drawCoverImage(userPhoto, 0, 0, canvas.width, canvas.height);
  }

  // frame always on top
  if (frame.complete) {
    ctx.drawImage(frame, 0, 0, canvas.width, canvas.height);
  }
}

function downloadImage() {
  const link = document.createElement("a");
  link.download = "final-frame.png";
  link.href = canvas.toDataURL("image/png", 1.0);
  link.click();
}
