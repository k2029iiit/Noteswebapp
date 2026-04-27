let saveBtn = document.createElement("button");
saveBtn.innerText = "Save";

Object.assign(saveBtn.style, {
  position: "absolute",
  padding: "5px 10px",
  background: "black",
  color: "white",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
  zIndex: "9999",
  display: "none"
});

document.body.appendChild(saveBtn);

// Show on selection
document.addEventListener("mouseup", () => {
  let text = window.getSelection().toString().trim();

  if (!text) {
    saveBtn.style.display = "none";
    return;
  }

  let rect = window.getSelection().getRangeAt(0).getBoundingClientRect();

  saveBtn.style.top = `${rect.top + window.scrollY - 40}px`;
  saveBtn.style.left = `${rect.left + window.scrollX}px`;
  saveBtn.style.display = "block";
});

function resetBtn() {
  setTimeout(() => {
    saveBtn.style.display = "none";
    saveBtn.innerText = "Save";
  }, 400);
}

// Save click
saveBtn.addEventListener("click", () => {
  let text = window.getSelection().toString().trim();
  if (!text) return;

   let tabId="";
    chrome.runtime.sendMessage({ action: "GET_TAB" }, (response) => {
    //console.log(response)
     tabId=response.id;
    });
    chrome.runtime.sendMessage(
      { action: "GET_TAB_CONFIG", tabId },
      (res) => {
        if (!res.config) {
          saveBtn.innerText = "Open popup ⚠️";
          resetBtn();
          return;
        } 
        const cfg = res.config;
        console.log(cfg);
          chrome.runtime.sendMessage(
           {
           action: "PREVIEW_SAVE",
           fileId: cfg.file.id,
           text,
           mode: cfg.mode,
           sectionMode: cfg.sectionMode,
           section: cfg.section,
           subsection: cfg.subsection,
          customPrompt: cfg.customPrompt
          },
          (res) => {
          if (!res?.success) {
          saveBtn.innerText = "Failed ❌";
          resetBtn();
          return;
         }
         console.log(res);
         // 🔥 Send preview to popup
        chrome.runtime.sendMessage({
        action: "SHOW_PREVIEW",
        preview: res
        });

        saveBtn.innerText = "Preview 👀";
        resetBtn();
        }
       );

          }
        );
      }
    );
  


// File missing alert
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "FILE_MISSING") {
    alert("File no longer exists. Please reselect.");
  }
});
// chrome.runtime.sendMessage(
            //   {
            //     action: "DIRECT_SAVE",
            //     fileId: cfg.file.id,
            //     text,
            //     mode: cfg.mode,
            //     section: cfg.sectionMode === "manual" ? cfg.section : "",
            //     subsection: cfg.sectionMode === "manual" ? cfg.subsection : "",
            //     customPrompt: cfg.customPrompt
            //   },
            //   (response) => {
            //     saveBtn.innerText = response?.success
            //       ? "Saved ✅"
            //       : "Failed ❌";

            //     chrome.runtime.sendMessage({
            //       action: "MARK_SAVED",
            //       tabId
            //     });

            //     resetBtn();
            //   }
            // );
             // chrome.runtime.sendMessage(
        //   { action: "CHECK_FIRST_SAVE", tabId },
        //   (check) => {

        //     if (check.firstTime && !res.config) {
        //      saveBtn.innerText = "Open popup ⚠️";
        //      resetBtn();
        //       return;
        //     }
        //     const cfg = res.config;
  //    