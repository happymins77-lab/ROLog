FROM nginx:stable-alpine
COPY index.html *.png quest-library.webp manifest.webmanifest ui.css data.js database.js ep171.js library.js install.js loot.js app.js research.js points.js scan.js cloud-config.js cloud.js sw.js /usr/share/nginx/html/
COPY ocr/ /usr/share/nginx/html/ocr/
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
ENV PORT=8080
EXPOSE 8080
