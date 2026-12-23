# Dockerfile para desplegar el Hub web estático de Naujarás Sevilla en el VPS privado de SeviAI
# Usamos nginx:alpine por su mínimo consumo de memoria y alta velocidad sirviendo archivos estáticos (HTML, CSS, JS, imágenes y llms.txt)
FROM nginx:alpine

# Copiamos todos los archivos públicos del hub al directorio raíz de Nginx
COPY index.html guia-ia.html style.css main.js llms.txt robots.txt sitemap.xml /usr/share/nginx/html/
COPY images/ /usr/share/nginx/html/images/

# Exponemos el puerto HTTP estándar del contenedor
EXPOSE 80

# Arranque de Nginx en primer plano (requerido por Docker)
CMD ["nginx", "-g", "daemon off;"]
