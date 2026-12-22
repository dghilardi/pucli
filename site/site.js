if (navigator.clipboard?.writeText) {
  for (const block of document.querySelectorAll("[data-copy]")) {
    const code = block.querySelector("code");
    const button = document.createElement("button");
    const status = document.createElement("span");
    let resetTimer;

    function setButtonLabel(label, action = label) {
      button.textContent = label;
      button.setAttribute("aria-label", `${action} ${block.dataset.copy}`);
    }

    button.type = "button";
    setButtonLabel("Copy");
    status.className = "visually-hidden";
    status.setAttribute("role", "status");

    button.addEventListener("click", async () => {
      clearTimeout(resetTimer);

      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        setButtonLabel("Copied");
        status.textContent = "Command copied to clipboard.";
      } catch {
        setButtonLabel("Copy failed", "Copy failed for");
        status.textContent = "Copy failed. Select and copy the command manually.";
      }

      resetTimer = setTimeout(() => {
        setButtonLabel("Copy");
        status.textContent = "";
      }, 2400);
    });

    block.append(button, status);
  }
}
