FROM nginx:stable-alpine
COPY index.html app-180.png app-192.png app-512.png icon.png logo.png crown.png day.png night.png detective.png explorer.png manifest.webmanifest ui.css data.js database.js ep171.js library.js install.js loot.js app.js research.js points.js scan.js cloud-config.js cloud.js sw.js /usr/share/nginx/html/
COPY ocr/ /usr/share/nginx/html/ocr/
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
ENV PORT=8080
EXPOSE 8080
