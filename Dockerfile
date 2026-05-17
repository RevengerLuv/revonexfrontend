FROM node:20-alpine AS build

WORKDIR /app

ARG REACT_APP_API_URL
ARG REACT_APP_REVONEX_META_PIXEL_ID
ENV REACT_APP_API_URL=$REACT_APP_API_URL
ENV REACT_APP_REVONEX_META_PIXEL_ID=$REACT_APP_REVONEX_META_PIXEL_ID

COPY package*.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

FROM nginx:1.27-alpine

COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
