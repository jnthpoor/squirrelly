# Squirrelly

🐿️ **Squirrelly** is a field guide to the squirrels of Central Park. Find a squirrel, read its field report, save your favorites, and trade notes with other sighters.

![The Squirrelly roster](docs/screenshots/home.png)

## Features
- **Browse the full census.** All 3,018 squirrels sighted in the 2018 Central Park Squirrel Census, each with a nickname that never changes.
- **Filter and search.** Narrow the roster by fur color, age, shift, and activity, or search by name, squirrel number, or hectare. Filters live in the URL, so links and the back button keep them.
- **See them on the map.** Every sighting plotted where it was recorded. Click a dot to open that squirrel.
- **Read the field report.** What the sighter wrote down: fur, activities, sounds, tail signals, and how the squirrel reacted to people.
- **Keep favorites.** Save squirrels to your sighter page. Your favorites are ringed in red on the map.
- **Leave field notes.** Comment on any squirrel for other sighters to read.

| Sightings map | Field report |
| --- | --- |
| ![Sightings map](docs/screenshots/map.png) | ![Field report](docs/screenshots/field-report.png) |

## Installation
You need Node.js 18 or later and a MongoDB database (local or hosted).

```sh
npm install
```

Copy `server/.env.EXAMPLE` to `server/.env` and set `MONGO_URI`. `NYC_APP_TOKEN` is optional: the census API works without it.

Build and start the application:

```sh
npm run build
npm start
```

## Development
To run the app in development mode:

```sh
npm run build
npm run start:dev
```

The client runs on port 3000 and proxies `/graphql` to the server on port 3001.

## Data and credits
Sightings come from the [2018 Central Park Squirrel Census](https://data.cityofnewyork.us/Environment/2018-Central-Park-Squirrel-Census-Squirrel-Data/vfnx-vebw), collected by volunteers with [The Squirrel Census](https://www.thesquirrelcensus.com) and published on NYC Open Data. The census did not name or photograph its squirrels: the nicknames are generated from each squirrel's census ID, and the photos are stock stand-ins from Unsplash.

Squirrelly is a fan project. It is not affiliated with or endorsed by The Squirrel Census.

## Contributing
We welcome contributions! If you'd like to help improve Squirrelly, please follow these steps:

1. Fork the repository 📌
2. Create a new branch (`git checkout -b feature-branch`) 🌿
3. Commit your changes (`git commit -m "Add a cool feature"`) ✅
4. Push to the branch (`git push origin feature-branch`) 🚀
5. Open a Pull Request 🔄

For major changes, please open an issue first to discuss your ideas.


## License
This project is licensed under the [MIT License](https://choosealicense.com/licenses/mit/).

---
💡 **Got ideas or feedback?** Open an issue or start a discussion!
