# Yatra V2 Enhancement Plan: Moving Beyond CRUD

This document outlines a technical implementation plan for integrating advanced features into the Yatra FYP platform. This plan is specifically written so that any downstream AI assistant (like Codex or Antigravity) can read it and immediately start implementing these features across the existing Next.js frontend and Node.js/Express backend.

## The Goal
To upgrade Yatra from a standard CRUD application into an FYP-worthy complex system by integrating AI generation, route optimization algorithms, and real-time WebSocket capabilities.

---

## Feature 1: AI-Powered Itinerary Generator (AI/ML)

**Concept:** Users input their constraints (days, budget, interests, destination) and an LLM returns a structured JSON itinerary. The system then automatically converts this JSON into standard `Trip` and `MapPin` database records.

**Backend Implementation (`backend/src/`):**
1.  **Dependencies:** Install `openai` SDK or use `axios` to call a free/open-source LLM endpoint if budget is tight.
2.  **Controller (`controllers/aiController.js`):** Create a new `generateItinerary` function.
    *   Construct a prompt injecting user constraints.
    *   Enforce a strict JSON output schema.
    *   Parse the LLM response.
    *   Programmatically create a new `Trip` document and multiple associated `Destinations`/`MapPins`.
3.  **Routes (`routes/aiRoutes.js`):** Add `POST /api/ai/generate-itinerary`.

**Frontend Implementation (`frontend/app/`):**
1.  **UI Component:** Build a modal/form in `app/user/trips/page.tsx` called `<AiItineraryForm />`. Inputs: Days, Budget, Theme (Culture, Adventure, Nature).
2.  **Action:** Call the new backend endpoint, show a skeleton loader, then redirect the user to the newly generated Trip page.

---

## Feature 2: Smart Route Optimization (Algorithmic Depth)

**Concept:** When viewing a trip with multiple `MapPins`, the user can click "Optimize Route". The system uses an algorithm to reorder the pins to minimize travel distance/time.

**Backend Implementation:**
1.  **Algorithm (Dijkstra's or TSP Greedy Solver):** In `utils/routeOptimizer.js`, write an algorithm that calculates the optimal path between all pins using straight-line distance, OR
2.  **API Integration:** Call an external routing API (like OpenStreetMap OSRM or Mapbox Directions API) to get realistic driving distances between all the longitudinal/latitudinal coordinates.
3.  **Controller Integration:** Add an endpoint `POST /api/trips/:id/optimize` that re-orders the `MapPins` array on the `Trip` object.

**Frontend Implementation:**
1.  **Leaflet Integration:** The project already has `leaflet` and `leaflet-routing-machine` installed. Use these to visually draw the path on the map.
2.  **UI Action:** Add an `Optimize Route` button in the Trip detail page. Show the newly ordered route with `react-leaflet` `Polyline` components.

---

## Feature 3: Real-time SOS & Live Location Tracking (Engineering Complexity)

**Concept:** When a tourist is with a guide, they can "Start Trip". Their phone browser will continuously stream their location to the backend via WebSockets. The Guide and the Admin can view this Live on a map. If the tourist hits "SOS", a high-priority alert is broadcast.

**Backend Implementation:**
1.  **Socket setup (`server.js`):** Ensure the `socket.io` server is bound to the Express app.
2.  **Events (`sockets/locationHandler.js`):**
    *   `joinTripRoom`: Add user to a specific socket room for their active trip.
    *   `updateLocation`: Receive `[lat, lng]` and broadcast to the room.
    *   `triggerSOS`: Broadcast `SOS_ALERT` to all connected Admins and the specific Guide.
3.  **State Management:** Temporarily store the latest `[lat, lng]` in memory (or Redis, though an in-memory map or simple DB update is sufficient for an FYP).

**Frontend Implementation:**
1.  **Socket Context (`context/SocketContext.tsx`):** You already have this file! Enhance it to manage the connection.
2.  **Geolocation API:** Use `navigator.geolocation.watchPosition` to grab continuous location updates in a Next.js client component (`app/user/active-trip/page.tsx`).
3.  **Admin/Guide Dashboard:** Subscribe to `SOS_ALERT` and show a Radix UI Toast or an alert modal immediately if triggered. Red-tinted glowing markers on the `react-leaflet` map for the live user location.

---

## Suggested Execution Order for Codex

If having another AI assistant execute this, prompt it with the following sequence:
1.  **Phase 1:** Implement the Real-time WebSockets setup (`server.js` socket initialization + `context/SocketContext.tsx` connection) and basic location pinging. This utilizes existing packages.
2.  **Phase 2:** Implement the Smart Route Optimization. Use `leaflet-routing-machine` on the frontend and write a simple Greedy TSP logic on the backend for `MapPins`.
3.  **Phase 3:** Create the AI Itinerary form, assuming an API key will be provided for OpenAI/Gemini.
