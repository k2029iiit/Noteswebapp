
 const getAuthToken = () => {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken({ interactive: true }, (token) => {
      if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
      else resolve(token);
    });
  });
 };
const callAI = async ({ existing, text, mode, customPrompt, section, subsection, sectionMode }) => {
  const API_KEY = "";

  let instruction = "";

  if (mode === "summarize") {
    instruction = "Summarize and integrate into notes.";
  } 
  else if (mode === "structured") {
    instruction = "Convert into structured notes and integrate properly.";
  } 
  else if (mode === "explain") {
    instruction = "Explain and integrate into notes.";
  } 
  else if (mode === "custom") {
    instruction = customPrompt;
  }
  const prompt = `
You are a smart note organizer.

Your responsibilities:
1. Take the EXISTING NOTES
2. Insert the NEW CONTENT
3. Maintain clean markdown structure (##, ###)
4. Do NOT duplicate content
5. Return FULL updated document ONLY
// ========================
// TOPIC MATCHING RULE (CRITICAL)
// ========================
// - Identify the main topic of the NEW CONTENT
// - Compare it with existing section titles

// - ONLY merge content if the topic clearly matches
//   (e.g., Christianity → Christianity)

// - If the topic is DIFFERENT:
//   (e.g., Hinduism vs Christianity)
//   → DO NOT merge
//   → CREATE a NEW section

// - If unsure about topic match:
//   → CREATE a new section (safer choice)

// - Treat related terms as same topic when obvious:
//   (e.g., Christian ≈ Christianity)

// ========================
// SECTION MERGING RULE
// ========================
// - If a matching section exists:
//   → INSERT content INSIDE that section
//   → ADD new subsections (####) if needed
//   → DO NOT create a new section

// - Extend existing sections instead of duplicating them

// ========================
// PLACEMENT RULE
// ========================
// - New sections should be placed near related sections if possible
// - Otherwise, append at the end of the document.

${sectionMode === "manual" ? `
MANDATORY INSTRUCTION (HIGHEST PRIORITY):
- You MUST place the content ONLY under:
  Section: ${section}
  Subsection: ${subsection}
- If not present, CREATE it
- DO NOT choose any other section
` : `
- Place content in the most relevant section
- Create section/subsection if needed
`}

${mode==='raw' ? `
STRICT RAW MODE:
- DO NOT modify, summarize, or rephrase
- Insert content EXACTLY as provided
- Preserve formatting and wording
` : `
// CONTENT PROCESSING MODE:
// - Process NEW CONTENT based on instruction below
`}

EXISTING NOTES:
${existing}

NEW CONTENT:
${text}

${mode!=='raw' && instruction ? `
INSTRUCTION:
${instruction}
` : ""}
`;

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant", // 🔥 fast + free
        messages: [
          { role: "system", content: "You are a precise note organizer." },
          { role: "user", content: prompt }
        ],
        temperature: 0.3
      })
    });
 
    const data = await res.json();
    //console.log(data);

    return data?.choices?.[0]?.message?.content || existing;

  } catch (error) {
    console.error("Groq Error:", error);
    return existing;
  }
};
 
// const callAI = async ({ existing, text, mode, customPrompt, section, subsection, sectionMode }) => {
//   const API_KEY = "";

//   let instruction = "";

//   if (mode === "summarize") {
//     instruction = "Summarize and integrate into notes.";
//   } 
//   else if (mode === "structured") {
//     instruction = "Convert into structured notes and integrate properly.";
//   } 
//   else if (mode === "explain") {
//     instruction = "Explain and integrate into notes.";
//   } 
//   else if (mode === "custom") {
//     instruction = customPrompt;
//   }
//   const prompt = `
// You are a smart and precise note organizer.

// Your responsibilities:
// 1. Take the EXISTING NOTES
// 2. Process and insert the NEW CONTENT
// 3. Maintain clean markdown structure (##, ###, ####)
// 4. Do NOT duplicate content or sections
// 5. Return the FULL updated document ONLY

// ========================
// SECTION MATCHING RULES (STRICT)
// ========================
// - Sections are defined using markdown headings (##, ###, ####)
// - If a section with the SAME name exists, you MUST reuse it
// - Matching should be case-insensitive (e.g., "christianity" = "Christianity")
// - NEVER create duplicate or renamed sections like:
//   "Christianity (Updated)", "Christianity New", etc.

// ========================
// TOPIC MATCHING RULE (CRITICAL)
// ========================
// - Identify the main topic of the NEW CONTENT
// - Compare it with existing section titles

// - ONLY merge content if the topic clearly matches
//   (e.g., Christianity → Christianity)

// - If the topic is DIFFERENT:
//   (e.g., Hinduism vs Christianity)
//   → DO NOT merge
//   → CREATE a NEW section

// - If unsure about topic match:
//   → CREATE a new section (safer choice)

// - Treat related terms as same topic when obvious:
//   (e.g., Christian ≈ Christianity)

// ========================
// SECTION MERGING RULE
// ========================
// - If a matching section exists:
//   → INSERT content INSIDE that section
//   → ADD new subsections (####) if needed
//   → DO NOT create a new section

// - Extend existing sections instead of duplicating them

// ========================
// PLACEMENT RULE
// ========================
// - New sections should be placed near related sections if possible
// - Otherwise, append at the end of the document

// ========================
// ${sectionMode === "manual" ? `
// MANDATORY MANUAL MODE (HIGHEST PRIORITY)
// ========================
// - You MUST place content ONLY under:
//   Section: ${section}
//   Subsection: ${subsection}

// - If section/subsection does NOT exist:
//   → CREATE them

// - If they exist:
//   → INSERT into them

// - DO NOT choose any other section
// ` : `
// AUTO SECTION MODE
// ========================
// - Place content in the most relevant section
// - Follow all matching and topic rules strictly
// `}
// ========================
// ${mode === "raw" ? `
// STRICT RAW MODE
// ========================
// - DO NOT modify, summarize, or rephrase the NEW CONTENT
// - Insert content EXACTLY as provided
// - Preserve formatting and wording
// ` : `
// CONTENT PROCESSING MODE
// ========================
// - Process NEW CONTENT based on the instruction below
// - Then integrate it properly into the notes
// `}
// ========================

// EXISTING NOTES:
// ${existing}

// NEW CONTENT:
// ${text}

// ${mode !== "raw" && instruction ? `
// INSTRUCTION:
// ${instruction}
// ` : ""}
// `;
  

//   try {
//     const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
//       method: "POST",
//       headers: {
//         "Authorization": `Bearer ${API_KEY}`,
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify({
//         model: "llama-3.1-8b-instant",
//         messages: [
//           { role: "system", content: "You are a precise and strict note organizer. Follow rules exactly." },
//           { role: "user", content: prompt }
//         ],
//         temperature: isRaw ? 0 : 0.3   // 🔥 important
//       })
//     });

//     const data = await res.json();
//     return data?.choices?.[0]?.message?.content || existing;

//   } catch (error) {
//     console.error("Groq Error:", error);
//     return existing;
//   }
// };
 
const readFile = async (token, fileId, mimeType) => {
  if (mimeType === "application/vnd.google-apps.document") {
    // ✅ Google Docs → use export
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=text/plain`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return await res.text();
  } else {
    // ✅ Normal file
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return await res.text();
  }
};


const updateFile = async (token, fileId, content, mimeType) => {
  if (mimeType === "application/vnd.google-apps.document") {

    // 🔹 1. Get doc structure
    const docRes = await fetch(
      `https://docs.googleapis.com/v1/documents/${fileId}`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    const doc = await docRes.json();
    const body = doc.body.content;
    const endIndex = doc.body.content[doc.body.content.length - 1].endIndex;
     let requests = [];

    // ✅ Only delete if content exists
    if (endIndex > 2) {
      requests.push({
        deleteContentRange: {
          range: {
            startIndex: 1,
            endIndex: endIndex - 1
          }
        }
      });
    }

    // ✅ Always insert
    requests.push({
      insertText: {
        location: { index: 1 },
        text: content || " "
      }
    });

     await fetch(
      `https://docs.googleapis.com/v1/documents/${fileId}:batchUpdate`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ requests })
      }
    );

    // // 🔹 2. Replace content
    // const res=await fetch(
    //   `https://docs.googleapis.com/v1/documents/${fileId}:batchUpdate`,
    //   {
    //     method: "POST",
    //     headers: {
    //       Authorization: `Bearer ${token}`,
    //       "Content-Type": "application/json"
    //     },
    //     body: JSON.stringify({
    //       requests: [
            // {
            //   deleteContentRange: {
            //     range: {
            //       startIndex:1,
            //       endIndex:endIndex-1
            //     }
            //   }
            // },
//             {
//               insertText: {
//                 location: { index: 1 },
//                 text: content
//               }
//             }
//           ]
//         })
//       }
//     );
//     const data = await res.json();
// console.log("DOC UPDATE RESPONSE:", data);

  } else {
    // normal file (unchanged)
    await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "text/plain"
        },
        body: content
      }
    );
  }
};

// 🔹 Save config
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "SET_TAB_CONFIG") {
    chrome.storage.session.set({
      [`config_${msg.tabId}`]: msg.config
    });
  }
});

// 🔹 Get config
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "GET_TAB_CONFIG") {
    const tabId = msg.tabId || sender.tab?.id;

    chrome.storage.session.get([`config_${tabId}`], (res) => {
      sendResponse({ config: res[`config_${tabId}`] || null });
    });

    return true;
  }
});

// // 🔹 First save check
// chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
//   if (msg.action === "CHECK_FIRST_SAVE") {
//     const tabId = msg.tabId || sender.tab?.id;

//     chrome.storage.session.get([`saved_${tabId}`], (res) => {
//       sendResponse({ firstTime: !res[`saved_${tabId}`] });
//     });

//     return true;
//   }
// });

// // 🔹 Mark saved
// chrome.runtime.onMessage.addListener((msg) => {
//   if (msg.action === "MARK_SAVED") {
//     chrome.storage.session.set({
//       [`saved_${msg.tabId}`]: true
//     });
//   }
// });

// 🔹 Get Drive files
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "GET_DRIVE_FILES") {
    //console.log("hey");
    getDriveFiles()
      .then((files) =>{ sendResponse({ files })
                       })
      .catch(
        () =>{ sendResponse({ files: [] })
               //console.log("h");
                });
      
    return true;
  }
});

// const getDriveFiles = async () => {
//   const token = await getAuthToken();
//    //console.log(token);
//   const res = await fetch(
//     "https://www.googleapis.com/drive/v3/files?q=trashed=false&fields=files(id,name)",
//     { headers: { Authorization: `Bearer ${token}` } }
//   );
  
//   const data = await res.json();
  
//   return data.files;
// };
const getDriveFiles = async () => {
  const token = await getAuthToken();

  const query = `
    trashed = false and (
      mimeType = 'text/plain' or
      mimeType = 'application/vnd.google-apps.document'
    )
  `;

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,mimeType)`,
    {
      headers: { Authorization: `Bearer ${token}` }
    }
  );

  const data = await res.json();
  return data.files;
};


chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "PREVIEW_SAVE") {
    previewSave(msg, sender)
      .then((res) => sendResponse(res))
      .catch(() => sendResponse({ success: false }));

    return true;
  }
});

const previewSave = async (msg, sender) => {
  try {
    const token = await getAuthToken();
    // 🔹 Check file exists
    const check = await fetch(
      `https://www.googleapis.com/drive/v3/files/${msg.fileId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (check.status !== 200) {
      chrome.tabs.sendMessage(sender.tab.id, { action: "FILE_MISSING" });
      return { success: false };
    }
    // 🔹 Get mimeType HERE (correct place)
    const fileMeta = await fetch(
      `https://www.googleapis.com/drive/v3/files/${msg.fileId}?fields=mimeType`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const meta = await fileMeta.json();
    const mimeType = meta.mimeType;
    
    //let existing = await readFile(token, msg.fileId);
    let existing = await readFile(token, msg.fileId, mimeType);
    let updated = await callAI({
      existing,
      text: msg.text,
      mode: msg.mode,
      customPrompt: msg.customPrompt,
      section: msg.section,
      subsection: msg.subsection,
      sectionMode:msg.sectionMode
    });

    // // 🛡️ Safety
    // if (!updated || updated.length < existing.length * 0.5) {
    //   updated = existing + "\n\n" + msg.text;
    // }
    
    
    
    return {
  success: true,
  existing,
  updated,
  fileId: msg.fileId,
  mimeType
};

  } catch (err) {
    console.error(err);
    return { success: false };
  }
};
let latestPreview = null;

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "SHOW_PREVIEW") {
    latestPreview = msg.preview;
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "GET_PREVIEW") {
    sendResponse({ preview: latestPreview });
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "CONFIRM_SAVE") {
    confirmSave().then(() =>{
       sendResponse({ success: true })
       //console.log("c");
      })
    
    .catch(()=>{console.log('g');});
    return true;
  }
});

const confirmSave = async () => {
  if (!latestPreview){
     
     
     return;

  }
   
  
  
  const token = await getAuthToken();
  // 🔹 Check file exists
    const check = await fetch(
      `https://www.googleapis.com/drive/v3/files/${latestPreview.fileId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (check.status !== 200) {
      chrome.tabs.sendMessage( { action: "FILE_MISSING" });
      return;
    }
   //console.log("u");
   //console.log(latestPreview);
  // ⚠️ You must store fileId also in preview
 // await updateFile(token, latestPreview.fileId, latestPreview.updated);
 await updateFile(token, latestPreview.fileId, latestPreview.updated, latestPreview.mimeType);
  latestPreview = null;
};
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "GET_TAB") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      sendResponse(tabs[0]);
    });
    return true; // important
  }
});
// // 💾 Direct Save
// chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
//   if (msg.action === "DIRECT_SAVE") {
//     directSave(msg, sender)
//       .then((res) => sendResponse(res))
//       .catch(() => sendResponse({ success: false }));

//     return true;
//   }
// });
// const directSave = async (msg, sender) => {
//   try {
//     const token = await getAuthToken();

//     // 🔹 Check file exists
//     const check = await fetch(
//       `https://www.googleapis.com/drive/v3/files/${msg.fileId}`,
//       { headers: { Authorization: `Bearer ${token}` } }
//     );

//     if (check.status !== 200) {
//       chrome.tabs.sendMessage(sender.tab.id, { action: "FILE_MISSING" });
//       return { success: false };
//     }

//     // 🔹 Read existing content
//     let existing = await readFile(token, msg.fileId);

//     // 🔥 AI RETURNS FULL DOCUMENT
//     let updatedDocument = await callAI({
//       existing,
//       text: msg.text,
//       mode: msg.mode,
//       customPrompt: msg.customPrompt
//     });

//     // 🔹 Replace entire file
//     await updateFile(token, msg.fileId, updatedDocument);

//     return { success: true };

//   } catch (err) {
//     console.error(err);
//     return { success: false };
//   }
// };
// const callAI = async ({ existing, text, mode, customPrompt,section,subsection,sectionMode }) => {
//   const API_KEY = "";

//   let instruction = "";

//   if (mode === "summarize") {
//     instruction = "Summarize and integrate into notes.";
//   } 
//   else if (mode === "structured") {
//     instruction = "Convert into structured notes and integrate properly.";
//   } 
//   else if (mode === "explain") {
//     instruction = "Explain and integrate into notes.";
//   } 
//   else if (mode === "custom") {
//     instruction = customPrompt;
//   }
//   if (sectionMode === "manual") {
//   instruction += `\nPlace content under:\nSection: ${section}\nSubsection: ${subsection}`;
// }

//   const prompt = `
// You are a smart note organizer.

// Your job:
// 1. Take the EXISTING NOTES
// 2. Insert the NEW CONTENT in the correct section
// 3. Create section/subsection if needed
// 4. Do NOT duplicate content
// 5. Maintain clean markdown structure (##, ###)
// 6. Return FULL updated document ONLY

// EXISTING NOTES:
// ${existing}

// NEW CONTENT:
// ${text}

// INSTRUCTION:
// ${instruction}
// `;

//   const res = await fetch("https://api.openai.com/v1/chat/completions", {
//     method: "POST",
//     headers: {
//       "Authorization": `Bearer ${API_KEY}`,
//       "Content-Type": "application/json"
//     },
//     body: JSON.stringify({
//       model: "gpt-4o-mini",
//       messages: [
//         { role: "system", content: "You are a precise note organizer." },
//         { role: "user", content: prompt }
//       ],
//       temperature: 0.3
//     })
//   });

//   const data = await res.json();
//   console.log(data);
//   return data.choices?.[0]?.message?.content || existing;
// }; 
//  const callAI = async ({ existing, text, mode, customPrompt, section, subsection, sectionMode }) => {
//   const API_KEY = " AIzaSyCh4Ds9Eodd3ldKkSKoCchFpXFNWxsnyIQ";

//   let instruction = "";

//   if (mode === "summarize") {
//     instruction = "Summarize and integrate into notes.";
//   } 
//   else if (mode === "structured") {
//     instruction = "Convert into structured notes and integrate properly.";
//   } 
//   else if (mode === "explain") {
//     instruction = "Explain and integrate into notes.";
//   } 
//   else if (mode === "custom") {
//     instruction = customPrompt;
//   }

//   if (sectionMode === "manual") {
//     instruction += `\nPlace content under:\nSection: ${section}\nSubsection: ${subsection}`;
//   }

//   const prompt = `
// You are a smart note organizer.

// Your job:
// 1. Take the EXISTING NOTES
// 2. Insert the NEW CONTENT in the correct section
// 3. Create section/subsection if needed
// 4. Do NOT duplicate content
// 5. Maintain clean markdown structure (##, ###)
// 6. Return FULL updated document ONLY

// EXISTING NOTES:
// ${existing}

// NEW CONTENT:
// ${text}

// INSTRUCTION:
// ${instruction}
// `;

//   try {
//     const res = await fetch(
//       `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json"
//         },
//         body: JSON.stringify({
//           contents: [
//             {
//               parts: [{ text: prompt }]
//             }
//           ],
//           generationConfig: {
//             temperature: 0.3
//           }
//         })
//       }
//     );

//     const data = await res.json();
//     console.log(data);

//     return data?.candidates?.[0]?.content?.parts?.[0]?.text || existing;

//   } catch (error) {
//     console.error("Gemini Error:", error);
//     return existing;
//   }
// };
//  else if (mode === "raw") {
//     instruction = `
// STRICT RAW MODE:

// - DO NOT modify, summarize, rephrase, or explain the NEW CONTENT
// - Insert the NEW CONTENT EXACTLY as provided
// - Place it under the most relevant section/subsection
// - If section does not exist, create it
// - Maintain markdown structure
// - Do NOT duplicate existing content
// - Return FULL updated document
// `;
//   }



//   if (sectionMode === "manual") {
//     instruction += `\nPlace content under:\nSection: ${section}\nSubsection: ${subsection}`;
//   }

//   const prompt = `
// You are a smart note organizer.

// Your job:
// 1. Take the EXISTING NOTES
// 2. Insert the NEW CONTENT in the correct section
// 3. Create section/subsection if needed
// 4. Do NOT duplicate content
// 5. Maintain clean markdown structure (##, ###)
// 6. If similar content exists, UPDATE instead of duplicating
// 7. Return FULL updated document ONLY
// ${mode === "raw" ? `
// IMPORTANT:
// - Preserve NEW CONTENT exactly (character-by-character)
// - Do NOT change formatting, wording, or structure
// ` : ""}


// EXISTING NOTES:
// ${existing}

// NEW CONTENT:
// ${text}

// INSTRUCTION:
// ${instruction}
// `;
//previous call ai function
// 
//part of a upadted prompt
// const isRaw = mode === "raw";

//   const prompt = `
// You are a smart note organizer.

// Your responsibilities:
// 1. Take the EXISTING NOTES
// 2. Insert the NEW CONTENT
// 3. Maintain clean markdown structure (##, ###)
// 4. Do NOT duplicate content
// 5. Return FULL updated document ONLY

// SECTION MATCHING RULES (STRICT):
// - If a section with the SAME name already exists, you MUST reuse it
// - Match headings exactly (case-insensitive), e.g., "### Christianity"
// - NEVER create duplicate sections with the same name
// - Only create a new section if no matching section exists
// - Always prefer updating existing sections over creating new ones

// ${sectionMode === "manual" ? `
// MANDATORY INSTRUCTION (HIGHEST PRIORITY):
// - You MUST place the content ONLY under:
//   Section: ${section}
//   Subsection: ${subsection}
// - If the section/subsection does NOT exist, CREATE it
// - If it exists, INSERT into it (DO NOT create duplicate)
// - DO NOT choose any other section
// ` : `
// AUTO SECTION MODE:
// - Place content in the most relevant section
// - If a matching section exists, reuse it
// - Only create a new section if absolutely necessary
// `}

// ${isRaw ? `
// STRICT RAW MODE:
// - DO NOT modify, summarize, or rephrase
// - Insert content EXACTLY as provided
// - Preserve formatting and wording
// ` : `
// CONTENT PROCESSING MODE:
// - Process NEW CONTENT based on instruction below
// - Then integrate it properly into the notes
// `}

// EXISTING NOTES:
// ${existing}

// NEW CONTENT:
// ${text}

// ${!isRaw && instruction ? `
// INSTRUCTION:
// ${instruction}
// ` : ""}
// `;