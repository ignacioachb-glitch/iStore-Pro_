// Menú adaptable para pantallas pequeñas.
const menuButton = document.querySelector(".header__menu-toggle");
const navigation = document.querySelector(".header__nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("header__nav--open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
}

// Evita que los formularios de ejemplo recarguen la página.
// Más adelante conectaremos el login y registro con el backend.
document.querySelectorAll(".form__body").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    alert("Formulario de demostración. Todavía falta conectarlo al backend.");
  });
});
