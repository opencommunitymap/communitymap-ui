# Open Community Map

Open Community Map is a platform intended to gather various local community and location-based services on one map.

It can be used from:

- https://communitymap.online
- Partner 3rd party website with the map embedded with `<iframe>` or with [React SDK](#React-SDK)
- Self-hosted solution

More details about project ideas and structure can be found in the [Wiki](https://github.com/opencommunitymap/communitymap-ui/wiki)

## Slack workspace

Feel free to [join our Slack space](https://join.slack.com/t/opencommunitymap/shared_invite/zt-e7hqo2zo-rbeP~IoF0pPkAEsa0B7lcw) and ask questions or share your ideas with us!

## Embedding into 3rd party site

It's possible to embed the map into 3rd party site. You need to use the `appId` we'll provide you.

```
https://communitymap.online/embed/?appId=<your-app-id>
```

Example:

```
<iframe
  src="https://communitymap.online/embed?appId=Test42"
  allow="geolocation"
  style="border-width: 0;"
  width="100%"
  height="850"
></iframe>
```

### Options

Currently you can filter to show only your objects on the map using optional `filterOrigin` query parameter. If it's missing, all types of objects are shown.

Optional `centerLat` and `centerLng` parameters define the default coordinates to the map.

To bookmark or share a view, copy the map URL after panning or zooming.
The fragment includes the zoom level and centre in that order, for example
`#map=12/42.69/23.32` (zoom/latitude/longitude). A saved view takes
precedence over `centerLat`, `centerLng` and `autolocate`. Check the location
before sharing a link, especially after using geolocation.

Optional `theme` selects the map style: `standard`, `silver` or `dark`. The default
is `standard`.

Optional `autolocate` parameter allows to detect client's location automatically. User's permission will be requested the first time. Default value: `false`.

Optional `canAdd` allows to hide UI elements for adding objects from this view. If you need to add them your own way, hide them and use the [API](#API).

NOTE that you may use them in non-embed URLs as well - they work in the same manner.

See also this [example](/examples/embed)

```
<iframe
  src="https://communitymap.online/embed?appId=Test42&filterOrigin=Test42&centerLat=43.123&centerLng=24.122&canAdd=false&autolocate=true"
  allow="geolocation"
  style="border-width: 0;"
  width="100%"
  height="850"
></iframe>
```

### React SDK

This is the most flexible and powerful way for integration. It allows different customizations and interactions with the map and its objects.

Read more in its [Documentation](react-sdk/README.md)

It's in early alpha and could be subject for many changes.

## API

Check out the [API documentation](https://github.com/opencommunitymap/communitymap-cloud-functions/blob/master/docs/API.md)

## Documentation

- [Development guide](docs/development.md) — setup, environment variables, running, deploying, troubleshooting
- [Architecture](docs/high-level-structure.md) — how the SDK and the webapp fit together
- [React SDK API reference](docs/react-sdk.md) — components, hooks, types
- [Database structure](docs/DB.md) — Firestore collections, security rules, indexes
- [AGENTS.md](AGENTS.md) — conventions and pitfalls, for AI coding agents and new contributors alike

## Collaborators needed!

Fork the project and then clone your fork. [Read more about Fork & PR strategy](https://help.github.com/en/github/collaborating-with-issues-and-pull-requests/working-with-forks)

```
git clone git@github.com:<YOUR_GITHUB_USER>/communitymap-ui.git

cd communitymap-ui/

corepack enable
pnpm install
```

Build the _react-sdk_ library, that is part of the repo.

```
cd react-sdk/

pnpm build
```

Use `pnpm watch` to make the build process monitor continuosly file changes.

Now you can run the web app in another console:

```
cd webapp/

pnpm start
```

It runs the app in the development mode.

Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.

Vite reports compilation errors in the console as you edit.

You will use pre-configured _Community Map Dev_ firebase project.

Read also about [the DB structure](docs/DB.md) and the fuller
[development guide](docs/development.md), which covers environment variables,
verifying changes and the SDK build order in more detail.

### Map tiles

The default basemap uses OpenFreeMap with OpenStreetMap data and needs no API key.
SDK consumers can select another MapLibre-compatible provider through `mapStyle`.

### Uploading images

[Cloudinary](https://cloudinary.com/) is currently used as image storage with [their upload widget](https://cloudinary.com/documentation/upload_widget) - in order to be able to upload images you need to create cloudinary account and set your _cloud name_ as _REACT_APP_CLOUDINARY_CLOUD_NAME_.

It's also recommended to create presets for image uploads. Currently Place logo can be uploaded, the preset can be defined by _REACT_APP_CLOUDINARY_UPLOAD_PRESET_LOGO_ env variable.

Fill them in your _.env_ for development and github secrets if using them for build and deploy.

## Self-hosted with different Firebase project

For self-hosted installation you need to configure different Firebase project.

```
cp .env.sample .env
```

Init firebase and choose your firebase project

```
firebase init
```

Copy the web app config from **Firebase Project Settings -> General -> Your Apps ->
Web apps -> (\*) Config** into
`react-sdk/src/utils/.fb-conf-dev.js` and
`react-sdk/src/utils/.fb-conf-prod.js`:

```js
export default {
  ...
};
```

Alternatively, a host application can pass its config directly to
`initFirebase({ ... })`. `webapp/src/firebaseConfig.ts` is legacy and is not used.
See the [development guide](docs/development.md#self-hosting-with-a-different-firebase-project)
for details.

And here's the description of [the DB structure](docs/DB.md)

---

The hosted webapp is built with [Vite](https://vite.dev/).
