FROM node:26-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN HUSKY=0 npm ci

COPY . .
RUN npm run build:prod

FROM nginx:1.29-alpine AS runtime

RUN --mount=type=secret,id=corporate-ca,required=false \
    set -eu; \
    if [ -s /run/secrets/corporate-ca ]; then \
        cp /etc/ssl/cert.pem /tmp/system-ca.pem; \
        cat /run/secrets/corporate-ca >> /etc/ssl/cert.pem; \
        apk upgrade --no-cache; \
        if [ -f /etc/ssl/certs/ca-certificates.crt.apk-new ]; then \
            mv /etc/ssl/certs/ca-certificates.crt.apk-new /etc/ssl/certs/ca-certificates.crt; \
        else \
            cp /tmp/system-ca.pem /etc/ssl/cert.pem; \
        fi; \
        rm -f /tmp/system-ca.pem; \
    else \
        apk upgrade --no-cache; \
    fi

COPY --from=build --chown=101:101 /app/dist/angular-template-v22/browser/ /usr/share/nginx/html/
COPY --chown=101:101 docker/nginx.conf /etc/nginx/nginx.conf
COPY docker/entrypoint.sh /usr/local/bin/container-entrypoint

RUN chmod 0555 /usr/local/bin/container-entrypoint \
    && mkdir -p /tmp/client_temp /tmp/proxy_temp /tmp/fastcgi_temp /tmp/uwsgi_temp /tmp/scgi_temp \
    && chown -R 101:101 /tmp /usr/share/nginx/html/config \
    && chmod 0755 /usr/share/nginx/html/config

USER 101:101

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1

ENTRYPOINT ["/usr/local/bin/container-entrypoint"]
CMD ["nginx", "-g", "daemon off;"]