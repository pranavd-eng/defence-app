# Defence System PWA — Deployment Guide

## What's in this package

```
defence-pwa/
├── index.html        ← The full app UI
├── manifest.json     ← Makes it installable as an app
├── sw.js             ← Service worker (offline + push notifications)
├── icons/
│   ├── icon-192.png  ← App icon (home screen)
│   └── icon-512.png  ← App icon (splash screen)
└── README.md
```

---

## Option 1 — Host on your phone (local network, fastest)

**Requirements:** Python 3 (already on most systems)

1. Copy this folder to your Raspberry Pi or any PC on your home network
2. Open terminal in the folder and run:
   ```
   python3 -m http.server 8080
   ```
3. Find your machine's local IP:
   - Windows: `ipconfig` → look for IPv4 Address (e.g. 192.168.1.42)
   - Mac/Linux: `ifconfig` or `ip addr`
4. On your phone, open browser and go to:
   ```
   http://192.168.1.42:8080
   ```
5. Tap "Add to Home Screen" when prompted → installed!

**On your smartwatch browser:** Go to the same URL and add to home screen.

---

## Option 2 — Host free on GitHub Pages (accessible anywhere)

1. Create a free account at github.com
2. Create a new repository called `defence-app`
3. Upload all files from this folder
4. Go to Settings → Pages → Source: main branch → Save
5. Your app is live at: `https://yourusername.github.io/defence-app`
6. This URL works on your phone AND watch browser anywhere in the world

---

## Option 3 — Host on Raspberry Pi (recommended for final system)

The Pi will run your rover and also host this app permanently:

```bash
# Install nginx web server
sudo apt install nginx -y

# Copy files to web root
sudo cp -r defence-pwa/* /var/www/html/

# Start nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

Access at your Pi's local IP: `http://192.168.x.x`

---

## Enabling Push Notifications from ESP32

When components arrive, the ESP32 will send breach alerts directly to your watch/phone:

1. Sign up for free at https://ntfy.sh
2. Install ntfy app on your phone
3. Subscribe to topic: `defence-system-alerts` (change to something unique)
4. In ESP32 code, on breach:
   ```cpp
   HTTPClient http;
   http.begin("https://ntfy.sh/defence-system-alerts");
   http.addHeader("Title", "BREACH DETECTED");
   http.addHeader("Priority", "urgent");
   http.addHeader("Tags", "warning");
   http.POST("Level 1 laser breached");
   ```
5. Alert arrives on your phone AND vibrates your watch instantly

---

## Connecting to ESP32 via MQTT (when hardware arrives)

1. In the app, enter broker: `broker.hivemq.com` and tap CONNECT
2. Topic format: `defence/rover`, `defence/level1`, `defence/spray1` etc.
3. In ESP32 code:
   ```cpp
   #include <PubSubClient.h>
   client.subscribe("defence/rover");
   // When message arrives:
   if(String(payload) == "attack") { startRover(); }
   ```

---

## HTTPS requirement for PWA features

Push notifications require HTTPS. GitHub Pages gives you this for free.
For local network, the app still works — just without push notifications.
All other features (install, offline, controls) work on HTTP locally.
