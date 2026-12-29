# Runtime node-22 de Dakinis Studio: toolchain + git + servidor LSP de TypeScript/JavaScript.
FROM node:22-bookworm
# TypeScript 5.9: typescript-language-server necesita tsserver, que TypeScript 7 ya no trae.
RUN npm install -g --no-audit --no-fund typescript@5.9.3 typescript-language-server@6.1.0 \
  && corepack enable \
  && mkdir -p /workspace /home/studio \
  && chown -R 1000:1000 /workspace /home/studio
ENV HOME=/home/studio
WORKDIR /workspace
USER 1000:1000
CMD ["sleep", "infinity"]
