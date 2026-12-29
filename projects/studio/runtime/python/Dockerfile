# Runtime python-3.13 de Dakinis Studio: toolchain + git + pyright (LSP).
FROM python:3.13-bookworm
COPY --from=node:22-bookworm /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-bookworm /usr/local/lib/node_modules/npm /opt/npm
RUN pip install --no-cache-dir uv poetry build \
  && node /opt/npm/bin/npm-cli.js install -g --prefix /usr/local --no-audit --no-fund pyright@1.1.414 \
  && rm -rf /opt/npm \
  && useradd --uid 1000 --home-dir /home/studio --shell /bin/bash studio \
  && mkdir -p /workspace /home/studio \
  && chown -R 1000:1000 /workspace /home/studio
ENV HOME=/home/studio
WORKDIR /workspace
USER 1000:1000
CMD ["sleep", "infinity"]
