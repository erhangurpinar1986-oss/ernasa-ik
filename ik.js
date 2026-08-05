const cvFileInput = document.getElementById("cvFile");
const uploadArea = document.querySelector(".upload-area");
const fileStatus = document.getElementById("fileStatus");
const analyzeButton = document.getElementById("analyzeButton");
const analysisBox = document.getElementById("analysisBox");
const createLinkButton = document.getElementById("createLinkButton");

let selectedFile = null;

const allowedExtensions = ["pdf", "doc", "docx"];
const maximumFileSize = 10 * 1024 * 1024;

function getFileExtension(fileName) {
    return fileName.split(".").pop().toLowerCase();
}

function formatFileSize(bytes) {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function resetFileSelection(message) {
    selectedFile = null;
    cvFileInput.value = "";
    analyzeButton.disabled = true;
    createLinkButton.disabled = true;

    fileStatus.textContent = message;
    fileStatus.classList.remove("file-success");
    fileStatus.classList.add("file-error");
}

function handleFile(file) {
    if (!file) {
        return;
    }

    const extension = getFileExtension(file.name);

    if (!allowedExtensions.includes(extension)) {
        resetFileSelection(
            "Geçersiz dosya türü. Lütfen PDF, DOC veya DOCX yükleyiniz."
        );
        return;
    }

    if (file.size > maximumFileSize) {
        resetFileSelection(
            "Dosya boyutu çok büyük. En fazla 10 MB yükleyebilirsiniz."
        );
        return;
    }

    selectedFile = file;

    fileStatus.innerHTML = `
        <strong>✓ CV başarıyla seçildi</strong><br>
        ${file.name} — ${formatFileSize(file.size)}
    `;

    fileStatus.classList.remove("file-error");
    fileStatus.classList.add("file-success");

    analyzeButton.disabled = false;

    analysisBox.innerHTML = `
        <div class="analysis-empty">
            CV hazır. Analizi başlatmak için
            <strong>CV'Yİ ANALİZ ET</strong> butonuna basınız.
        </div>
    `;
}

cvFileInput.addEventListener("change", event => {
    const file = event.target.files[0];
    handleFile(file);
});

["dragenter", "dragover"].forEach(eventName => {
    uploadArea.addEventListener(eventName, event => {
        event.preventDefault();
        event.stopPropagation();
        uploadArea.classList.add("drag-active");
    });
});

["dragleave", "drop"].forEach(eventName => {
    uploadArea.addEventListener(eventName, event => {
        event.preventDefault();
        event.stopPropagation();
        uploadArea.classList.remove("drag-active");
    });
});

uploadArea.addEventListener("drop", event => {
    const file = event.dataTransfer.files[0];
    handleFile(file);
});

window.addEventListener("dragover", event => {
    event.preventDefault();
});

window.addEventListener("drop", event => {
    event.preventDefault();
});

analyzeButton.addEventListener("click", async () => {
    if (!selectedFile) {
        return;
    }

    const formData = new FormData();
formData.append("cv", selectedFile);

const uploadResponse = await fetch(
    "http://127.0.0.1:8000/api/cv/upload",
    {
        method: "POST",
        body: formData
    }
);

const uploadResult = await uploadResponse.json();

if (!uploadResponse.ok) {
    throw new Error(
        uploadResult.detail || "CV backend'e yüklenemedi."
    );
}

    analysisBox.innerHTML = `
        <div class="analysis-progress">
            <strong>CV analiz ediliyor...</strong>

            <div class="progress-track">
                <div class="progress-bar" id="progressBar"></div>
            </div>

            <div id="analysisStatus">
                Dosya hazırlanıyor...
            </div>
        </div>
    `;

    analyzeButton.disabled = true;

    const progressBar = document.getElementById("progressBar");
    const analysisStatus = document.getElementById("analysisStatus");

    const steps = [
        { progress: 15, text: "CV metni okunuyor..." },
        { progress: 35, text: "İletişim bilgileri aranıyor..." },
        { progress: 55, text: "Eğitim bilgileri inceleniyor..." },
        { progress: 75, text: "İş deneyimleri inceleniyor..." },
        { progress: 90, text: "Yetkinlikler belirleniyor..." },
        { progress: 100, text: "Analiz tamamlandı." }
    ];

    let index = 0;

    const interval = setInterval(() => {
        const step = steps[index];

        progressBar.style.width = `${step.progress}%`;
        analysisStatus.textContent = step.text;

        index += 1;

        if (index === steps.length) {
            clearInterval(interval);

            setTimeout(() => {
                analysisBox.innerHTML = `
                    <div class="analysis-results">
                        <p>✓ CV dosyası okundu.</p>
                        <p>✓ İletişim bilgileri tarandı.</p>
                        <p>✓ Eğitim bilgileri tarandı.</p>
                        <p>✓ İş deneyimleri tarandı.</p>
                        <p>✓ Yetkinlikler tarandı.</p>

                        <small>
                            Gerçek bilgi çıkarma özelliği sunucu bağlantısı
                            eklendiğinde aktif olacaktır.
                        </small>
                    </div>
                `;

                createLinkButton.disabled = false;
                analyzeButton.disabled = false;
            }, 400);
        }
    }, 650);
});