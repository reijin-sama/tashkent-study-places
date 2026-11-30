# StudySpot Tashkent

An interactive website that helps university students compare 11 places to study, work and read in Tashkent. It compares budget, noise, Wi-Fi, power outlets, opening hours, crowd levels and discounts, and shows each place on Google Maps.

Plain HTML, CSS and JavaScript. No backend, no build step and no paid API.

---

## Project structure

```
index.html          Page layout and icons
style.css           All styling (desktop + mobile)
script.js           Search, filters, sorting, detail panel, gallery, map logic
places.js           ← ALL LOCATION DATA. Edit this file to change information
images/<place>/     Photos: 1.jpg is the main photo, plus small *-thumb.jpg versions
favicon.svg         Logo / browser tab icon
mymaps-import.csv   File to import into Google My Maps (for the 11 numbered markers)
.nojekyll           Tells GitHub Pages to serve files as they are
```

---

## Step 1: Publish on GitHub Pages (free)

1. Sign in at **github.com** and click **New repository**.
   - Name it, for example, `tashkent-study-places`.
   - Set it to **Public**. GitHub Pages on a free account needs a public repository.
   - Click **Create repository**.
2. On the new repository page, click **uploading an existing file**.
3. Unzip the project on your computer. Open the unzipped folder and drag **everything inside it** into the GitHub upload area, including the `images` folder.
   `index.html` must sit at the top level of the repository, not inside another folder.
4. Click **Commit changes**.
5. Go to **Settings → Pages**.
   - **Source:** *Deploy from a branch*
   - **Branch:** `main`, folder `/ (root)`, then click **Save**.
6. Wait 1–2 minutes and refresh the page. GitHub shows your link:
   `https://<your-username>.github.io/tashkent-study-places/`

To update the site later, upload the changed files again (for example `places.js`) and commit. The site refreshes within a minute or two.

> Tip: the dot in `.nojekyll` makes it a hidden file on some computers. If it doesn't upload, the site still works without it.

---

## Step 2: Show all 11 numbered markers (Google My Maps, free)

When a visitor selects a place, the map already shows it. For the **All locations** overview to show all 11 numbered markers at once, create a free Google My Maps map and connect it:

1. Go to **https://www.google.com/mymaps** and sign in, then click **+ Create a new map**.
2. Name the map "StudySpot Tashkent".
3. In the untitled layer, click **Import** and upload `mymaps-import.csv`.
4. When asked *"Choose columns to position your placemarks"*, tick **Location** and continue.
5. When asked *"Choose a column to title your markers"*, pick **Label**, then click **Finish**.
   Google places all 11 markers. Zoom in and check each one. If one is in the wrong place, drag it to the right spot.
6. Optional, to show the numbers on the map: click the layer's **Uniform style** link, then under **Set labels** choose **Label**.
7. Click **Share**, turn on **Anyone with the link can view**, and close.
8. Copy the map ID from the browser address bar. It's the part after `mid=`:
   `https://www.google.com/maps/d/edit?mid=`**`1AbCdEfGhIjK`**`&usp=sharing`
9. Open `places.js` and paste the ID:
   ```js
   myMapsId: "1AbCdEfGhIjK",
   ```
10. Upload the updated `places.js` to GitHub.

---

## How the map works, and what's limited

This prototype uses only **free, keyless Google Maps embeds**:

| Feature | Works? |
|---|---|
| Map centred on Tashkent, zoom & pan | ✅ |
| Selecting a place in the list moves the map to that place and shows its pin | ✅ |
| Selected place shown in a card on the map, with Directions | ✅ |
| All 11 numbered markers in one view | ✅ after Step 2 (My Maps) |
| "Directions" / "Open in Google Maps" buttons | ✅ |
| **Clicking a marker on the map selects that place in the list** | ❌ Not possible without the paid API |
| Custom-coloured or highlighted markers drawn by the website | ❌ Not possible without the paid API |

An embedded Google map runs inside an `<iframe>` from Google. For security reasons, browsers don't let the page see clicks inside it. A two-way link between map markers and the list needs the **Google Maps JavaScript API**, which requires an API key and a billing account. Google gives a monthly free allowance, but billing must still be set up. If you add that later, only `script.js` needs to change. The data in `places.js` stays the same.

---

## Editing location information

Open `places.js` in any text editor (Notepad, VS Code, etc.). Each place looks like this:

```js
wifi:  { status: "available", text: "Available." },
power: { status: "limited",   text: "Limited availability." },
noise: { level: "quiet",      text: "Generally quiet." },
```

- `status` values: `"available"`, `"limited"`, `"not-available"`, `"needs-confirmation"`
- `level` (noise): `"quiet"`, `"moderate"`, `"busy"`, `"needs-confirmation"`
- Any field set to `null` shows **Needs confirmation** on the website.
- `additional: []` (an empty list) hides the "Additional information" section, for when there is nothing to add.
- For places without offers, use the standard wording: "No special discounts, loyalty programmes, or promotions currently known."
- `budget.minPrice` is the lowest starting price in UZS. Price sorting and the budget filter use it.
- If Google pins a place in the wrong spot, add exact coordinates, e.g.
  `coords: [41.3127, 69.2496],`. To get them, right-click the spot in Google Maps and click the numbers.

**Filters use these rules:**
- *Free*: `budget.free` is `true`
- *Wi-Fi confirmed*: `wifi.status` is `"available"`. Places marked "needs confirmation" are not included.
- *Power outlets*: `power.status` is `"available"` or `"limited"`
- *Quiet*: `noise.level` is `"quiet"`

## Adding or changing photos

Put photos in `images/<slug>/` named `1.jpg`, `2.jpg`, … plus a smaller copy named `1-thumb.jpg`, `2-thumb.jpg`, … (about 480 px wide). Then update `photos:` in `places.js` to the new count. `1.jpg` is the main photo.

## Previewing on your computer

Double-click `index.html`. Everything works, including the map, as long as you're online.

## Sharing a specific place

Each place has its own link, for example `.../tashkent-study-places/#bb-coffee` opens B&B Coffee directly.
