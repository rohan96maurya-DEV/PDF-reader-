const pdfjsLib = window['pdfjs-dist/build/pdf'];
pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';

let pdfList = [];
let pdfDoc = null;
let currentPage = 1;
let totalPages = 0;
let scale = 1.5;
let currentPdfIndex = -1;

const canvas = document.getElementById("pdfCanvas");
const ctx = canvas.getContext("2d");

const fileInput = document.getElementById("fileInput");
const pdfTable = document.getElementById("pdfTable");
const pageInfo = document.getElementById("pageInfo");
const pdfInfo = document.getElementById("pdfInfo");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const zoomInBtn = document.getElementById("zoomInBtn");
const zoomOutBtn = document.getElementById("zoomOutBtn");

const pageInput = document.getElementById("pageInput");
const goPageBtn = document.getElementById("goPageBtn");

prevBtn.onclick = prevPage;
nextBtn.onclick = nextPage;
zoomInBtn.onclick = () => zoom(0.2);
zoomOutBtn.onclick = () => zoom(-0.2);
goPageBtn.onclick = goToPage;

fileInput.addEventListener("change", uploadPDF);

function uploadPDF() {
  const file = fileInput.files[0];
  if (!file || file.type !== "application/pdf") return;

  if (pdfList.length >= 5) {
    alert("Maximum 5 PDFs allowed");
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  fetch("http://127.0.0.1:8000/upload", {
    method: "POST",
    body: formData
  })
    .then(res => res.json())
    .then(data => {
      pdfList.push({ name: data.file, url: data.url });
      updateTable();
      openPDF(pdfList.length - 1);
    });
}

function updateTable() {
  pdfTable.innerHTML = "";
  pdfList.forEach((pdf, i) => {
    pdfTable.innerHTML += `
      <tr>
        <td>${i + 1}</td>
        <td>${pdf.name}</td>
        <td>
          <button onclick="openPDF(${i})">Open</button>
          <button onclick="deletePDF(${i})" style="background:red">Delete</button>
        </td>
      </tr>`;
  });
}

function openPDF(index) {
  currentPdfIndex = index;
  pdfjsLib.getDocument(pdfList[index].url).promise.then(pdf => {
    pdfDoc = pdf;
    totalPages = pdf.numPages;
    currentPage = 1;
    scale = 1.5;
    renderPage();
  });
}

function renderPage() {
  pdfDoc.getPage(currentPage).then(page => {
    const viewport = page.getViewport({ scale });
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    page.render({ canvasContext: ctx, viewport });
    pageInfo.innerText = `Page ${currentPage} / ${totalPages}`;
    pdfInfo.innerText = pdfList[currentPdfIndex].name;
  });
}

function nextPage() {
  if (currentPage < totalPages) {
    currentPage++;
    renderPage();
  }
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    renderPage();
  }
}

function zoom(val) {
  scale += val;
  renderPage();
}

function goToPage() {
  const p = parseInt(pageInput.value);
  if (p < 1 || p > totalPages) {
    alert("Page not available in this PDF");
    return;
  }
  currentPage = p;
  renderPage();
}

function deletePDF(index) {
  if (!confirm("Delete this PDF?")) return;
  pdfList.splice(index, 1);
  updateTable();

  if (pdfList.length > 0) {
    openPDF(0);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pageInfo.innerText = "Page 0 / 0";
    pdfInfo.innerText = "No PDF loaded";
  }
}
pageInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();   
        goToPage();
    }
});
