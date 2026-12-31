# TicketXpress

TicketXpress is an Indian railway booking demo. It includes reservation, unreserved and platform ticket flows, train searches, passenger entry, simulated payments, printable tickets and a three-minute unreserved ticket preview.

## Run the HTML and Node.js website

1. Extract the whole ZIP and open a terminal in the TicketXpress folder beside this README.
2. With Node.js 20.9 or later installed, run the command below. The server uses Node built-ins and needs no npm installation.

    node server.mjs

3. Open http://127.0.0.1:4179 in your browser. Use Ctrl+C in the terminal to stop the server.

For a quick offline preview, open **public/index.html** directly. Keep the other public files alongside it.

## Run the Next.js version

In the same project folder, run these commands.

    npm ci
    npm run dev

Open the local address printed by Next.js. For a production build, run npm run build followed by npm start. Next.js forwards train API requests to the Node.js server on port 4179.

## Train data and bookings

Search includes a saved timetable and labeled demo services. To enable the optional live route search, set the RAPIDAPI_KEY environment variable for a subscribed IRCTC1 RapidAPI account before starting server.mjs. Keep the key on the server.

Ticket issuance, fares, availability and payments are simulated. Bookings are held in the browser tab’s session storage. Use the same tab for My bookings and PNR lookup.

## Project files

| Path | Contents |
| --- | --- |
| public/index.html | Home, railway services and station search |
| public/journeys.html | Search results, checkout, account and ticket screens |
| public/*.js | Browser interactions, timetable data, sidebar and ticket rendering |
| public/*.css | Layout, responsive styling and print styles |
| public/*.jpg and public/*.webp | Ticket images and TicketXpress logo |
| server.mjs | Node.js static file server and optional train API |
| app/ | Next.js pages, layout and global styles |
| package.json and package-lock.json | npm scripts and pinned dependencies |
| next.config.mjs and postcss.config.mjs | Next.js and PostCSS configuration |
