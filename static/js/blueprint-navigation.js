const craftModal = document.getElementById("craft-modal");
const pages = Array.from(craftModal.querySelectorAll("[data-blueprint-page]"));
const pageLabel = document.getElementById("blueprint-page-label");
const previousButton = document.getElementById("blueprint-prev");
const nextButton = document.getElementById("blueprint-next");
let currentPage = 0;

function showBlueprintPage(page) {
    if (pages.length === 0) return;

    currentPage = ((page % pages.length) + pages.length) % pages.length;
    pages.forEach((element, index) => {
        const isCurrent = index === currentPage;
        element.hidden = !isCurrent;
        element.style.display = isCurrent ? "flex" : "none";
        element.setAttribute("aria-hidden", String(!isCurrent));
    });
    pageLabel.textContent = `${currentPage + 1} / ${pages.length}`;
}

previousButton.addEventListener("click", () => showBlueprintPage(currentPage - 1));
nextButton.addEventListener("click", () => showBlueprintPage(currentPage + 1));
showBlueprintPage(currentPage);
