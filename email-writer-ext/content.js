console.log("Email Writer Extension Loaded");

// ----------------------
// Create AI Button
// ----------------------
function createAIButton() {
    const btn = document.createElement("button");
    btn.className = "ai-reply-button";
    btn.textContent = "AI Reply";
    btn.style.padding = "6px 12px";
    btn.style.marginRight = "8px";
    btn.style.borderRadius = "4px";
    btn.style.background = "#1a73e8";
    btn.style.color = "#fff";
    btn.style.border = "none";
    btn.style.cursor = "pointer";
    return btn;
}

// ----------------------
// Extract Email Content
// ----------------------
function getEmailContent() {
    const selectors = [
        '.h7',              // Gmail plain text
        '.a3s.aiL',         // Gmail HTML body
        '.gmail_quote',     // Quoted messages
        '[role="presentation"]'
    ];

    for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el) return el.innerText.trim();
    }

    return "";
}

// ----------------------
// Find Gmail Toolbar (New UI)
// ----------------------
function findComposeToolbar(root = document) {
    const toolbarSelectors = [
        '.aDh',                 // NEW Gmail send toolbar (your screenshot)
        '.btC .a8I',            // Inline reply toolbar
        '.btC .aDj',            // Alternate reply toolbar
        '.aDj',
        'div[aria-label="Formatting options"]',
        'div[role="toolbar"]'
    ];

    for (const sel of toolbarSelectors) {
        const tb = root.querySelector(sel);
        if (tb) return tb;
    }

    return null;
}

// ----------------------
// Insert AI Button
// ----------------------
function insertAIButton(toolbar) {
    if (!toolbar) return;

    if (toolbar.querySelector(".ai-reply-button")) return; // avoid duplicates

    console.log("Injecting AI Reply Button");

    const button = createAIButton();

    button.addEventListener("click", async () => {
        try {
            button.textContent = "Generating...";
            button.disabled = true;

            const emailContent = getEmailContent();

            const response = await fetch("http://localhost:8080/api/email/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone: "professional"
                })
            });

            if (!response.ok) {
                throw new Error("API Request Failed");
            }

            const generatedReply = await response.text();

            const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');
            if (composeBox) {
                composeBox.focus();
                document.execCommand("insertText", false, generatedReply);
            } else {
                console.log("Compose Box NOT found");
            }

        } catch (err) {
            console.error(err);

        } finally {
            button.textContent = "AI Reply";
            button.disabled = false;
        }
    });

    toolbar.insertBefore(button, toolbar.firstChild);
}

// ----------------------
// Mutation Observer – detects compose reply window
// ----------------------
const observer = new MutationObserver(mutations => {
    for (const m of mutations) {
        const added = Array.from(m.addedNodes);

        const replyWindow = added.some(
            n => n.nodeType === Node.ELEMENT_NODE &&
            (n.matches('.btC, .aDh') || n.querySelector?.('.btC, .aDh'))
        );

        if (replyWindow) {
            setTimeout(() => {
                const tb = findComposeToolbar();
                insertAIButton(tb);
            }, 400);
        }
    }
});

observer.observe(document.body, { childList: true, subtree: true });

// ----------------------
// Fallback Scanner – works even if Gmail loads late
// ----------------------
setInterval(() => {
    const toolbar = findComposeToolbar();
    insertAIButton(toolbar);
}, 1500);

