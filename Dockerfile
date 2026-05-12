FROM node:18-bullseye

# Install Python and system deps for pdf processing
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 python3-pip python3-venv poppler-utils \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy node files and install
COPY package.json package-lock.json* ./
RUN npm install --production

# Copy app sources
COPY backend ./backend
COPY frontend ./frontend
COPY python ./python

# Install python deps
RUN pip3 install --no-cache-dir pdfplumber python-docx openai

ENV PORT=5000
EXPOSE 5000

CMD ["node", "backend/server.js"]
