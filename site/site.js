if (navigator.clipboard?.writeText) {
  for (const block of document.querySelectorAll("[data-copy]")) {
    const code = block.querySelector("code");
    const button = document.createElement("button");
    const status = document.createElement("span");
    let resetTimer;

    button.type = "button";
    button.textContent = "Copy";
    status.className = "visually-hidden";
    status.setAttribute("role", "status");

    button.addEventListener("click", async () => {
      clearTimeout(resetTimer);

      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        button.textContent = "Copied";
        status.textContent = "Command copied to clipboard.";
      } catch {
        button.textContent = "Copy failed";
        status.textContent = "Copy failed. Select and copy the command manually.";
      }

      resetTimer = setTimeout(() => {
        button.textContent = "Copy";
        status.textContent = "";
      }, 2400);
    });

    block.append(button, status);
  }
}
