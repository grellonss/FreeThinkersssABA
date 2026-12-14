# Cultural Guide: Camerino

A web app for international students who arrive in **Camerino (Italy)** to study at **UNICAM, the University of Camerino**. It puts the first steps in the right order, explains local transport, shows university announcements and suggests places to visit and eat.

The app is available in Italian, English and German. It has a **.NET** backend with SQLite and a **React** frontend.

---

## Features

- **Arrival checklist**: tax code, courses, visa, housing, enrolment, residence permit, bus pass and canteen, in order. A step that depends on another one says so, and students tick what they have done.
- **Transport guide**: how to reach Camerino, how to activate the free UNICAMMOBILITÀ bus pass, and links to the official timetables.
- **University announcements**: the university referee publishes and deletes news from inside the app, and students see it on their home screen.
- **Things to do**: places chosen from the student's interests, as cards and on a map. Each place shows its source and, where available, photos with credits, opening hours, contacts and directions.
- **Assistant**: a chat that answers questions about Camerino using the same verified places. It works without an API key, with predefined answers, and can use Google Gemini.
- **Light and dark theme**, usable on phone and desktop.

---

## Where the data comes from

The 80 places in Camerino are stored in `CulturalGuideBACKEND/Data/places.json`. Each one has texts in three languages and a link to its source. They were last checked on 14 December 2026.

| Source | Used for |
| --- | --- |
| OpenStreetMap | Restaurants, shops, places to stay, map and positions |
| Municipality of Camerino (tourism website) | Monuments, museums, routes and events |
| Wikipedia and Wikimedia Commons | Descriptions and photos, with author and licence |
| UNICAM, museums and local organisations | Their own venues |

The checklist and the transport guide are in `cultural-guide-frontend/src/data/`. They are based on interviews with students and on official pages, which are linked in the app. Rules and opening hours can change, so always check the official source.

---

## Project structure

```text
├─ CulturalGuideBACKEND/             # .NET Web API
│  ├─ Controllers/                  # Login, announcements, places, assistant
│  ├─ Services/                     # Places, assistant, email
│  ├─ Models/  DTO/                 # Database entities and API objects
│  ├─ Data/                         # Database context and places.json
│  ├─ CulturalGuideBACKEND.Tests/   # Backend tests
│  └─ Program.cs                    # Configuration and startup
├─ cultural-guide-frontend/          # React app
│  └─ src/
│     ├─ components/                # Screens and interface elements
│     ├─ data/                      # Checklist, transport and university data
│     ├─ services/                  # Calls to the backend
│     ├─ locales/                   # Translations (it, en, de)
│     └─ App.js                     # Navigation between screens
└─ README.md
```

---

## Getting started

You need the [.NET 10 SDK](https://dotnet.microsoft.com/download) and [Node.js](https://nodejs.org) with npm. Run the backend and the frontend in two separate terminals, both starting from the project folder.

### 1. Start the backend

```bash
cd CulturalGuideBACKEND
dotnet run
```

The API runs on `http://localhost:5203`. The first start creates the SQLite database and the demo accounts. The list of endpoints is at `http://localhost:5203/swagger`.

### 2. Start the frontend

```bash
cd cultural-guide-frontend
npm install
npm start
```

The app opens on `http://localhost:3000`. The development server forwards every `/api` call to the backend (`src/setupProxy.js`), so the frontend contains no backend address.

### 3. Demo accounts (development only)

| Account | Email | Password | What it can do |
| --- | --- | --- | --- |
| Student | `test@example.com` | `Password123` | Use the app |
| University referee | `referee@example.com` | `Password123` | Publish and delete announcements |

Referees are listed by destination in the `Referees` section of `appsettings.json`. The demo referee is in `appsettings.Development.json`.

Use these accounts to try the app: email sending is not configured in this repository, so sign-up and password recovery do not work out of the box.

### 4. Try it on your phone

1. Connect the phone and the computer to the same Wi-Fi network.
2. Start the backend and the frontend as above.
3. `npm start` prints a line like `On Your Network: http://192.168.x.x:3000`. Open that address on the phone.

The backend listens only on the computer: the development server forwards the requests to it.

### 5. Gemini key for the assistant (optional)

Set the key **only on your own computer**, never in `appsettings.json`:

```bash
dotnet user-secrets set "Gemini:ApiKey" "YOUR-KEY" --project CulturalGuideBACKEND
```

Or use an environment variable, with a double underscore:

```bash
export Gemini__ApiKey="YOUR-KEY"
```

Restart the backend after setting it. To go back to the predefined answers:

```bash
dotnet user-secrets remove "Gemini:ApiKey" --project CulturalGuideBACKEND
```

---

## Tests

From the project folder, backend:

```bash
dotnet test CulturalGuideBACKEND/CulturalGuideBACKEND.Tests
```

Frontend:

```bash
cd cultural-guide-frontend
npm test
```
