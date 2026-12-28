FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

RUN npm run build

# Serve with lightweight Node server
FROM node:20-alpine AS runner
WORKDIR /app

COPY --from=build /app/dist ./dist
COPY server.js ./

EXPOSE 3000

CMD ["node", "server.js"]
