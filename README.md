# Suryansh Divyansh Kirana Store

A static, bilingual catalog for the store in Gurwalia. Cart calculations and search run locally in the browser. No backend, login, AI call, or payment service.

## Local preview

From the repository root, run `python -m http.server 4175 --bind 127.0.0.1` and open http://127.0.0.1:4175/.

The catalog starts in Hindi. English changes the full interface; Hindi, Roman Hindi, and English product aliases work in either language. The cart and note stay in the current page after WhatsApp opens, but are not saved if the page is reloaded. Opening WhatsApp does not send a message or place an order.

## Before publishing

- Verify catalog prices, pack sizes and stock. Current values are preview estimates.
- Verify the Call and WhatsApp contact roles, the Directions pin, and store hours.
- Confirm pickup/delivery terms with the store. Do not publish advance UPI, delivery promises, or charges before confirmation.
- Open WhatsApp only with fictional information for QA. Don't send it. Don't test with a payment.

## Website attribution

Website developed by [Suryansh Mishra (@notrealsuryansh)](https://about-suryansh.netlify.app/). [GitHub profile](https://github.com/notrealsuryansh). The personal SM signature is a developer credit; the website retains its own organisation/store identity.
