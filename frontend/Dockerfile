# Build the bundle, then serve the static files with nginx.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --no-audit --no-fund
COPY . .
ARG MFE_BACKEND_URL=__BACKEND_URL__
ARG MFE_FRONTEND_URL=__FRONTEND_URL__
RUN MFE_BACKEND_URL=$MFE_BACKEND_URL MFE_FRONTEND_URL=$MFE_FRONTEND_URL npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
