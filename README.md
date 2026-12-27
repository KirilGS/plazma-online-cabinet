# Кабинет покупателя

Учебный прототип страницы заявки №853933. Покупатель видит статус обработки, подобранные позиции, предварительный итог и может скачать учебный счёт. Все реквизиты и документы вымышленные, счёт не предназначен для оплаты.

Репозиторий: https://github.com/KirilGS/plazma-online-cabinet

## Локальный запуск

Нужен Node.js 22.12 или новее. Проверено на Node.js 24.19.

```bash
npm install
npm run dev
```

Приложение откроется на http://localhost:5173/. Сценарий по умолчанию — подбор 9 из 10 позиций. Остальные состояния: `?scenario=received`, `?scenario=offer_ready`, `?scenario=paid`, `?scenario=ready_to_ship`.

```bash
npm test
npm run typecheck
npm run build
npm run preview
```
