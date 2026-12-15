# Tempo

PB's heart-rate running coach for iPhone. Four modes: Zone 2, Race Pace, Speedwork and VO2 Max. It reads live heart rate from the Fitbit Air (or any Bluetooth heart rate monitor), tracks distance and pace by GPS, and talks you through the run while the phone is in your pocket.

## Get it on your iPhone (free, Windows only)

### 1. Put the code on GitHub (once)
1. Make a free account at github.com.
2. Click **New repository**, name it `tempo`, set it to **Public** (public repos get unlimited free Mac build time), and create it.
3. On the empty repo page click **uploading an existing file**. Unzip this project and drag **everything inside the folder** (including the `.github` folder) into the page. Click **Commit changes**.

### 2. Build the app (about 15 to 25 minutes)
1. Open the **Actions** tab of your repo. If GitHub asks, click to enable workflows.
2. Click **Build iPhone app**, then **Run workflow**.
3. When it turns green, open the run and download **Tempo-ipa** at the bottom. Unzip it: you get `Tempo.ipa`.
4. If it turns red, open the failed step, copy the last 50 lines of the log, and send them to Claude.

### 3. Install it (once, then every 7 days)
1. On your laptop install **iTunes** and **iCloud** from apple.com (the website versions, not the Microsoft Store ones), then install **Sideloadly** from sideloadly.io.
2. Plug the iPhone in with a cable and tap **Trust** on the phone.
3. Open Sideloadly, drag in `Tempo.ipa`, type your Apple ID, click **Start**.
4. On the iPhone: Settings > Privacy & Security > **Developer Mode** > on (the phone restarts).
5. Settings > General > **VPN & Device Management** > tap your Apple ID > **Trust**.
6. A free Apple ID signature lasts 7 days. When Tempo stops opening, repeat step 3. Your runs are kept.

### 4. First run
1. On the Fitbit Air, turn on heart rate sharing. **Close RunBeat** so it isn't holding the connection.
2. Open Tempo > tap **No HR** (top right) > **Find heart rate monitor** > **Connect**.
3. Allow Bluetooth and Location. Later, in iPhone Settings > Tempo > Location, choose **Always** so GPS never drops when the screen is locked.
4. Check your resting and max heart rate on the HR Monitor screen. Your zones are worked out from them.
5. Pick a mode, hit **Start training**, lock the phone, run.

## Changing the app
Edit files in `src/`, upload them to the repo again, and the build runs on its own. Every change means a new build and a new install with Sideloadly.

## What's in v1
- Zone 2: cues when you drift out of your target zone, plus a status call every km or mile.
- Race Pace: checks your pace every N meters and tells you to speed up, ease off or hold.
- Speedwork: distance reps by GPS with timed rests, with rep times read out.
- VO2 Max: timed rounds (Norwegian 4x4 by default), pushes you if you aren't in zone 4 after 90 seconds.
- Activity history with time in zone and km splits.
- Voice cues lower your music instead of stopping it.

Not in v1: Apple Health sync and a playlist picker. Play your music in Spotify or Apple Music as usual.
