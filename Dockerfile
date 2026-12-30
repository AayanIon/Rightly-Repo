# Optional: lets a hosting service run Rightly. Not needed for local use.
FROM gcc:13
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY . .
RUN g++ -std=c++17 -O2 main.cpp -o rightly -pthread
ENV RIGHTLY_HOST=0.0.0.0
# Set RIGHTLY_API_KEY as a secret in the hosting dashboard. Do not put it in this file.
CMD ["./rightly"]
