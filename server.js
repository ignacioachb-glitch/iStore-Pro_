// Servidor local de iStore Pro y API REST de solo lectura.
const http = require("http");
const fs = require("fs");
const path = require("path");


const PORT = 3000;
const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, "api", "productos.json");


function responderJSON(res, status, data) {
 res.writeHead(status, {
   "Content-Type": "application/json; charset=utf-8",
   "Access-Control-Allow-Origin": "*"
 });
 res.end(JSON.stringify(data, null, 2));
}


function cargarProductos() {
 return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}


const tipos = {
 ".html": "text/html; charset=utf-8",
 ".css": "text/css; charset=utf-8",
 ".js": "application/javascript; charset=utf-8",
 ".json": "application/json; charset=utf-8",
 ".jpg": "image/jpeg",
 ".jpeg": "image/jpeg",
 ".png": "image/png",
 ".avif": "image/avif",
 ".svg": "image/svg+xml"
};


const server = http.createServer((req, res) => {
 const url = new URL(req.url, `http://${req.headers.host}`);
 const ruta = decodeURIComponent(url.pathname);


 // Endpoint para comprobar que la API está funcionando.
 if (ruta === "/api/estado") {
   return responderJSON(res, 200, {
     estado: "correcto",
     mensaje: "API de iStore Pro funcionando",
     endpoints: ["/api/productos", "/api/productos/:id"]
   });
 }


 // GET /api/productos?categoria=Mac&q=book
 if (ruta === "/api/productos" || ruta.startsWith("/api/productos/")) {
   if (req.method !== "GET") {
     return responderJSON(res, 405, { error: "Este endpoint solo permite GET." });
   }


   try {
     const productos = cargarProductos();
     const idTexto = ruta.split("/")[3];


     if (idTexto) {
       const producto = productos.find(p => p.id === Number(idTexto));
       return producto
         ? responderJSON(res, 200, producto)
         : responderJSON(res, 404, { error: "Producto no encontrado." });
     }


     const categoria = url.searchParams.get("categoria");
     const busqueda = (url.searchParams.get("q") || "").toLowerCase().trim();


     const resultado = productos.filter(producto => {
       const coincideCategoria =
         !categoria || categoria.toLowerCase() === "todos" ||
         producto.category.toLowerCase() === categoria.toLowerCase();


       const texto = `${producto.name} ${producto.category} ${producto.description} ${producto.tag}`.toLowerCase();
       const coincideBusqueda = !busqueda || texto.includes(busqueda);


       return coincideCategoria && coincideBusqueda;
     });


     return responderJSON(res, 200, resultado);
   } catch (error) {
     console.error(error);
     return responderJSON(res, 500, { error: "No se pudo leer el catálogo." });
   }
 }


 // Servir las páginas, estilos, scripts e imágenes del proyecto.
 const rutaSolicitada = ruta === "/" ? "/index.html" : ruta;
 const archivo = path.resolve(ROOT, `.${rutaSolicitada}`);


 if (!archivo.startsWith(ROOT + path.sep) && archivo !== ROOT) {
   res.writeHead(403);
   return res.end("Acceso denegado");
 }


 fs.readFile(archivo, (error, contenido) => {
   if (error) {
     res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
     return res.end("Archivo no encontrado");
   }


   res.writeHead(200, {
     "Content-Type": tipos[path.extname(archivo).toLowerCase()] || "application/octet-stream"
   });
   res.end(contenido);
 });
});


server.listen(PORT, () => {
 console.log(`iStore Pro disponible en http://localhost:${PORT}`);
 console.log(`API disponible en http://localhost:${PORT}/api/productos`);
});
