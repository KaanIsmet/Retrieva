#!/bin/bash

source /opt/venv/bin/activate

cd /code
RUN_PORT=${PORT:-7860}
RUN_HOST=${HOST:-0.0.0.0}

exec uvicorn main:app --host "$RUN_HOST" --port "$RUN_PORT"