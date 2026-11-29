# Buzdolabı Şefi 🍲

Buzdolabındaki malzemeleri yaz, yapay zekâ (Claude) sana Türk ev mutfağından ilham alan tarifler önersin.
Tek bir monorepo içinde **React web**, **React Native (Expo) mobil** uygulama ve küçük bir **Node.js backend** var.

```
packages/shared   Ortak tipler, zod şemaları, malzeme yardımcıları ve API istemcisi
apps/server       Express backend: POST /api/recipes → Claude API (claude-opus-5-5)
apps/web          Vite + React web arayüzü
apps/mobile       Expo + React Native mobil uygulama
```

## Kurulum

```bash
npm install
cp apps/server/.env.example apps/server/.env   # ANTHROPIC_API_KEY değerini doldur
```

## Çalıştırma

```bash
npm run dev:server   # http://localhost:8787
npm run dev:web      # http://localhost:5173 (/api istekleri backend'e yönlenir)
npm run dev:mobile   # Expo Go ile QR kodu okut
```

Mobilde gerçek telefonda test ederken `apps/mobile/.env` içine bilgisayarının yerel IP adresini yaz:
`EXPO_PUBLIC_API_URL=http://192.168.1.20:8787` (Android emülatöründe `http://10.0.2.2:8787`).

## Nasıl çalışır?

1. Kullanıcı malzemeleri ekler; beslenme tercihi (vejetaryen, vegan, glutensiz), süre, kişi sayısı ve "sadece elimdekiler" seçeneklerini belirler.
2. Web uygulaması `fetchRecipesStream` ile akışlı uç noktaya (`/api/recipes/stream`), mobil uygulama `fetchRecipes` ile `/api/recipes`'e istek atar.
3. Backend, Claude'dan **structured output** (JSON şeması) ile 3 tarif ister ve yanıtı akışla okur. Her tarif yazılıp bittiği anda doğrulanır ve web'e gönderilir; kullanıcı ilk tarifi birkaç saniyede görür, diğerleri arkasından gelir.
4. Her tarifte malzemeler (dolapta olanlar ✓), eksik malzemeler (alışveriş listesi), adımlar ve püf noktaları gösterilir.
5. Her tarifte bir YouTube butonu var. `apps/server/.env` içinde `YOUTUBE_API_KEY` (YouTube Data API v3) tanımlıysa backend yemeğin en alakalı videosunu bulup doğrudan ona bağlar; tanımlı değilse buton yemeğin adıyla YouTube araması açar. Video adresi asla yapay zekâya yazdırılmaz, böylece uydurma bağlantı oluşmaz.

**Hız:** Tarif yazmak derin akıl yürütme istemediği için düşünme eforu varsayılan olarak `low`. Daha da hızlı yanıt için `apps/server/.env` içinde `CLAUDE_MODEL=claude-sonnet-5-5` yazabilirsin; eforu `RECIPE_EFFORT` ile değiştirebilirsin.

API anahtarı yalnızca backend'de durur; web ve mobil uygulama anahtarı hiç görmez. Backend IP başına dakikada 10 istekle sınırlandırılmıştır.

Tarifler ev yemeği sitelerinin üslubundan ilham alır ama yapay zekâ tarafından özgün olarak yazılır; herhangi bir siteden içerik kopyalanmaz.

## Kontroller

```bash
npm run typecheck
npm test
```
