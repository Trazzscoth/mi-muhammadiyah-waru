FROM python:3.13-slim
ENV PYTHONUNBUFFERED=1 UV_NO_SYNC=1 UV_CACHE_DIR=/tmp/uv-cache PATH="/app/.venv/bin:$PATH"
WORKDIR /app
RUN pip install --no-cache-dir uv
COPY pyproject.toml uv.lock ./
RUN UV_NO_SYNC=0 uv sync --frozen --no-dev && rm -rf /tmp/uv-cache
COPY . .
RUN SECRET_KEY=hanya-untuk-build python manage.py collectstatic --noinput
RUN useradd --create-home app && mkdir -p /app/media && chown -R app:app /app/media
USER app
EXPOSE 8000
CMD ["sh", "-c", "gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000}"]
