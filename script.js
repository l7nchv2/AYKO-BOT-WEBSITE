document.getElementById("year").textContent = new Date().getFullYear();

const menuButton = document.getElementById("mobileMenu");
const nav = document.getElementById("navLinks");
menuButton.addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

const tabs = document.querySelectorAll(".tab");
const rows = document.querySelectorAll(".command-row");
tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(item => item.classList.remove("active"));
    tab.classList.add("active");
    const filter = tab.dataset.filter;
    rows.forEach(row => {
      row.style.display = filter === "all" || row.dataset.category === filter ? "grid" : "none";
    });
  });
});