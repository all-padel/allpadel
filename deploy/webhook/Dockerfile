# Webhook de déploiement : client Docker (avec docker compose) + adnanh/webhook
FROM docker:27-cli
RUN apk add --no-cache webhook
COPY hooks.json deploy.sh /etc/webhook/
RUN chmod +x /etc/webhook/deploy.sh
EXPOSE 9000
# -template : le jeton attendu est lu dans DEPLOY_WEBHOOK_TOKEN.
# Pas de -verbose : il journalise l'URL complète, donc le jeton.
CMD ["webhook", "-hooks", "/etc/webhook/hooks.json", "-template", "-port", "9000"]
