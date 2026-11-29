// iStore Pro - JavaScript principal


// 1. Menú adaptable para celulares.
const menuButton = document.querySelector(".header__menu-toggle");
const navigation = document.querySelector(".header__nav");


if (menuButton && navigation) {
 menuButton.addEventListener("click", () => {
   const isOpen = navigation.classList.toggle("header__nav--open");
   menuButton.setAttribute("aria-expanded", String(isOpen));
 });
}


// 2. Carga del catálogo desde nuestro archivo JSON.
const API_PRODUCTOS = "api/productos.json";
const productsContainer = document.getElementById("products-container");
const catalogStatus = document.getElementById("catalog-status");


async function cargarProductos() {
 // Si la página no tiene catálogo (por ejemplo login), no hace falta cargarlo.
 if (!productsContainer) return;


 try {
   const respuesta = await fetch(API_PRODUCTOS);


   if (!respuesta.ok) {
     throw new Error("No se pudo cargar el archivo de productos.");
   }


   const productos = await respuesta.json();


   // La página principal muestra todos; cada categoría muestra solo los suyos.
   const categoria = productsContainer.dataset.category || "Todos";
   const productosFiltrados = categoria === "Todos"
     ? productos
     : productos.filter(producto => producto.category === categoria);


   mostrarProductos(productosFiltrados);


   if (catalogStatus) {
     catalogStatus.textContent = productosFiltrados.length
       ? `${productosFiltrados.length} producto(s) cargado(s).`
       : "No hay productos registrados para esta categoría.";
   }
 } catch (error) {
   console.error("Error al consumir el catálogo:", error);
   if (catalogStatus) {
     catalogStatus.textContent =
       "No se pudo cargar el catálogo. Ejecuta el proyecto con Live Server.";
   }
 }
}


// 3. Crea las tarjetas usando los datos que llegaron desde el JSON.
function mostrarProductos(productos) {
 productsContainer.innerHTML = "";


 productos.forEach(producto => {
   const tarjeta = document.createElement("article");
   tarjeta.className = "product-card";


   const imagenContenedor = document.createElement("div");
   imagenContenedor.className = "product-card__image-container";


   const imagen = document.createElement("img");
   imagen.className = "product-card__image";
   imagen.src = producto.image;
   imagen.alt = producto.name;
   imagen.loading = "lazy";
   imagenContenedor.appendChild(imagen);


   const contenido = document.createElement("div");
   contenido.className = "product-card__content";


   const etiqueta = document.createElement("span");
   etiqueta.className = "product-card__tag";
   etiqueta.textContent = producto.tag;


   const titulo = document.createElement("h3");
   titulo.className = "product-card__title";
   titulo.textContent = producto.name;


   const descripcion = document.createElement("p");
   descripcion.className = "product-card__description";
   descripcion.textContent = producto.description;


   const enlace = document.createElement("a");
   enlace.className = "text-link";
   enlace.href = producto.page;
   enlace.textContent = "Explorar →";


   contenido.append(etiqueta, titulo, descripcion, enlace);
   tarjeta.append(imagenContenedor, contenido);
   productsContainer.appendChild(tarjeta);
 });
}


cargarProductos();


// 4. Formularios de demostración: todavía no están conectados a un backend.
document.querySelectorAll(".form__body").forEach(form => {
 form.addEventListener("submit", event => {
   event.preventDefault();
   alert("Formulario de demostración. Todavía falta conectarlo al backend.");
 });
});
