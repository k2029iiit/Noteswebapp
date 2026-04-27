const status = document.getElementById("status");
const fileList = document.getElementById("fileList");

let selectedFile = null;

// Show current config
document.addEventListener("DOMContentLoaded", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tabId = tabs[0].id;

    chrome.runtime.sendMessage(
      { action: "GET_TAB_CONFIG", tabId },
      (res) => {
        if (!res.config) {
          status.innerText = "No file selected";
          return;
        }
        
        selectedFile = res.config.file;
        status.innerText = `Saving to: ${selectedFile.name}`;
         document.getElementById("mode").value = res.config.mode || "structured";
         document.getElementById("section").value = res.config.section || "";
         document.getElementById("subsection").value = res.config.subsection || "";
         document.getElementById("customPrompt").value = res.config.customPrompt || "";
         chrome.runtime.sendMessage({ action: "GET_PREVIEW" }, (res) => {
          if (!res?.preview) return;

          const { existing, updated } = res.preview;

          const html = highlightDiff(existing, updated);
          document.getElementById("previewBox").innerHTML = html;
        });
         
      }
    );
  });
});

// Load Drive files
document.getElementById("loadFiles").addEventListener("click", () => {
  status.innerText = "Loading...";
  
  chrome.runtime.sendMessage({ action: "GET_DRIVE_FILES" }, (res) => {
    //console.log("hi");
    fileList.innerHTML = "";
   //console.log(res);
    res.files.forEach((file) => {
      const div = document.createElement("div");
      div.className = "file";
      div.innerText = file.name;

      div.onclick = () => selectFile(file);

      fileList.appendChild(div);
      console.log("hii");
    });
  });
});

// Select file
function selectFile(file) {
  selectedFile = file;
  status.innerText = `Selected: ${file.name}`;

  saveConfig();
}

// Save config
function saveConfig() {
  if (!selectedFile) return;

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tabId = tabs[0].id;

    const config = {
      file: selectedFile,
      mode: document.getElementById("mode").value,
      section: document.getElementById("section").value,
      sectionMode: document.getElementById("sectionMode").value,
      subsection: document.getElementById("subsection").value,
      customPrompt: document.getElementById("customPrompt").value
    };

    chrome.runtime.sendMessage({
      action: "SET_TAB_CONFIG",
      tabId,
      config
    });

    status.innerText = `Saving to: ${selectedFile.name}`;
  });
}

// Update config on change
["mode", "section", "subsection", "customPrompt"].forEach(id => {
  document.getElementById(id).addEventListener("change", saveConfig);
});
function highlightDiff(oldText, newText) {
  let result = "";

  let oldLines = oldText.split("\n");
  let newLines = newText.split("\n");

  newLines.forEach(line => {
    if (!oldLines.includes(line)) {
      result += `<div style="background:#d4fcbc;">+ ${line}</div>`;
    } else {
      result += `<div style="color:#888;">${line}</div>`;
    }
  });

  return result;
}
document.addEventListener("DOMContentLoaded", () => {
  
});
document.getElementById("confirm").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "CONFIRM_SAVE" }, (res) => {
    //console.log(res);
    alert("Saved ✅");
  });
})
//   chrome.runtime.sendMessage({
//                   action: "MARK_SAVED",
//                   tabId
//                 });
// });
document.getElementById("cancel").addEventListener("click", () => {
  document.getElementById("previewBox").innerHTML = "";
});