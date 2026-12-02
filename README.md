# Car Infotainment System

A touchscreen-style car dashboard: a Spring Boot backend serving vehicle data to a JavaScript front end.

## What's inside

| Path | Contents |
| :-- | :-- |
| `car/` | Spring Boot (Java, Maven) backend exposing vehicle data over REST |
| `Frontend/` | Dashboard UI — login, live dashboard, navigation, media player, driving simulator, trip history |

The trip history screen exports a PDF summary of past drives.

## Running it

1. Start the backend from `car/` using the included Maven wrapper.
2. Open a page from `Frontend/` (start at `login.html`) with any static file server.
